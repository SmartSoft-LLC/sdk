package smartlombard

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"io"
	"math"
	"net/http"
	"strconv"
	"strings"
	"testing"
)

func TestPaginationSafetyLimit(t *testing.T) {
	for _, usesPage := range []bool{true, false} {
		for _, stopAtLimit := range []bool{true, false} {
			calls, yielded := 0, 0
			err := iteratePages(context.Background(), Query{"limit": 1}, usesPage, "items",
				func(_ context.Context, q Query) (*Response, error) {
					calls++
					header := make(http.Header)
					if !stopAtLimit || calls < 10_000 {
						header.Set(PaginationNextPageHeader, strconv.Itoa(calls+1))
					}
					result := `{"items":[{"id":` + strconv.Itoa(calls) + `}]}`
					if !usesPage && stopAtLimit && calls == 10_000 {
						result = `{"items":[]}`
					}
					return &Response{Result: json.RawMessage(result), HTTP: &http.Response{Header: header}}, nil
				}, func(*Response) error {
					yielded++
					return nil
				})
			if calls != 10_000 {
				t.Fatalf("page=%v stop=%v: %d requests", usesPage, stopAtLimit, calls)
			}
			if stopAtLimit && err != nil || !stopAtLimit && (err == nil || !strings.Contains(err.Error(), "10,000-page")) {
				t.Fatalf("page=%v stop=%v: %v", usesPage, stopAtLimit, err)
			}
			wantYielded := 10_000
			if stopAtLimit && !usesPage {
				wantYielded--
			}
			if yielded != wantYielded {
				t.Fatalf("got %d callbacks, want %d", yielded, wantYielded)
			}
		}
	}
}

func TestUploadRejectsTypedNilReader(t *testing.T) {
	var reader *bytes.Reader
	_, err := NewClient("fixture").Images.UploadFile(context.Background(), "file.png", reader, nil)
	if err == nil || err.Error() != "file reader is required" {
		t.Fatalf("typed nil reader: %v", err)
	}
}

type failingReader struct{}

func (failingReader) Read([]byte) (int, error) { return 0, errors.New("read failed") }

type cancellingUploadReader struct {
	reads  int
	cancel context.CancelFunc
}

func (r *cancellingUploadReader) Read(data []byte) (int, error) {
	r.reads++
	if r.cancel != nil {
		r.cancel()
	}
	data[0] = 'a'
	return 1, nil
}

func TestUploadStopsReadingWhenContextIsCancelled(t *testing.T) {
	for _, cancelBeforeRead := range []bool{true, false} {
		ctx, cancel := context.WithCancel(context.Background())
		reader := &cancellingUploadReader{cancel: cancel}
		if cancelBeforeRead {
			cancel()
		}
		_, err := NewClient("fixture").Images.UploadFile(ctx, "file.png", reader, Query{"type": "pawn_good", "object_id": 1})
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("cancelled upload returned %v", err)
		}
		wantReads := 1
		if cancelBeforeRead {
			wantReads = 0
		}
		if reader.reads != wantReads {
			t.Fatalf("got %d reads, want %d", reader.reads, wantReads)
		}
		cancel()
	}
}

func TestPaginationFailuresAndOffsets(t *testing.T) {
	page := func(string) *Response {
		return &Response{Result: json.RawMessage(`{"items":[{}]}`), HTTP: &http.Response{Header: make(http.Header)}}
	}
	fetch := func(_ context.Context, q Query) (*Response, error) {
		if q["fail"] != nil {
			return nil, errors.New("fetch failed")
		}
		if q["bad"] != nil {
			return &Response{Result: json.RawMessage(`{`)}, nil
		}
		if q["empty"] != nil {
			return &Response{Result: json.RawMessage(`{"items":[]}`)}, nil
		}
		return page("items"), nil
	}
	callback := func(*Response) error { return nil }
	cancelled, cancel := context.WithCancel(context.Background())
	cancel()
	cases := []struct {
		name      string
		ctx       context.Context
		query     Query
		usesPage  bool
		yield     func(*Response) error
		wantError bool
	}{
		{"nil callback", context.Background(), nil, true, nil, true},
		{"bad limit", context.Background(), Query{"limit": "x"}, true, callback, true},
		{"bad page", context.Background(), Query{"page": 0}, true, callback, true},
		{"bad offset", context.Background(), Query{"offset": -1}, false, callback, true},
		{"cancelled", cancelled, nil, true, callback, true},
		{"fetch", context.Background(), Query{"fail": true}, true, callback, true},
		{"bad collection", context.Background(), Query{"bad": true}, true, callback, true},
		{"empty", context.Background(), Query{"empty": true}, true, callback, false},
		{"callback", context.Background(), nil, true, func(*Response) error { return errors.New("callback failed") }, true},
		{"short offset", context.Background(), Query{"offset": 0, "limit": 2}, false, callback, false},
		{"overflow", context.Background(), Query{"offset": math.MaxInt, "limit": 1}, false, callback, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			err := iteratePages(tc.ctx, tc.query, tc.usesPage, "items", fetch, tc.yield)
			if (err != nil) != tc.wantError {
				t.Fatalf("error %v", err)
			}
		})
	}
	calls := 0
	err := iteratePages(context.Background(), Query{"offset": 0, "limit": 1}, false, "items", func(_ context.Context, q Query) (*Response, error) {
		calls++
		if calls == 2 && q["offset"] != 1 {
			t.Fatalf("offset %v", q["offset"])
		}
		if calls == 2 {
			return &Response{Result: json.RawMessage(`{"items":[]}`)}, nil
		}
		return page("items"), nil
	}, callback)
	if err != nil || calls != 2 {
		t.Fatalf("offset traversal %d, %v", calls, err)
	}
	for _, value := range []string{"", "1x", "0", "99999999999999999999999999"} {
		if _, err := parseDecimalPage(value); err == nil {
			t.Errorf("accepted %q", value)
		}
	}
	for _, raw := range []string{`{`, `{"items":null}`, `{"items":42}`, `{"items":[null]}`, `{"items":[1]}`} {
		if _, err := collectionItems(json.RawMessage(raw), "items"); err == nil {
			t.Errorf("accepted %s", raw)
		}
	}
}

func TestEntitiesIteratorReadsServerCollection(t *testing.T) {
	calls := 0
	client := NewClient("fixture", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		calls++
		header := make(http.Header)
		page := request.URL.Query().Get("page")
		if page == "1" {
			header.Set("Pagination-NextPage", "2")
		}
		body := `{"status":true,"result":{"entities":[{"id":` + page + `}]}}`
		return &http.Response{StatusCode: 200, Header: header, Body: io.NopCloser(strings.NewReader(body)), Request: request}, nil
	})}))
	var ids []json.Number
	err := client.Entities.IterateList(context.Background(), Query{"limit": 1}, func(response *Response) error {
		result, err := DecodeResult[struct {
			Entities []struct {
				ID json.Number `json:"id"`
			} `json:"entities"`
		}](response)
		if err != nil {
			return err
		}
		ids = append(ids, result.Entities[0].ID)
		return nil
	})
	if err != nil || calls != 2 || len(ids) != 2 || ids[0] != "1" || ids[1] != "2" {
		t.Fatalf("entities %v, calls %d, error %v", ids, calls, err)
	}
}

func TestMetalsIteratorReadsServerCollection(t *testing.T) {
	client := NewClient("fixture", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		body := `{"status":true,"result":{"metals":[{"id":1}]}}`
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(body)), Request: request}, nil
	})}))
	called := false
	err := client.Metals.IterateList(context.Background(), nil, func(response *Response) error {
		called = true
		return nil
	})
	if err != nil || !called {
		t.Fatalf("metals callback %t, error %v", called, err)
	}
}

func TestPaginationEmptyServerResponses(t *testing.T) {
	pageError := `{"field":"page","message":"Значение поля превышает максимальное количество страниц: 0"}`
	cases := []struct {
		name      string
		status    int
		body      string
		page      bool
		wantError bool
	}{
		{"no content", 204, ``, true, false},
		{"no content offset", 204, ``, false, false},
		{"empty list", 200, `{"status":false,"http_code":204,"error":{}}`, true, false},
		{"empty list string code", 200, `{"status":false,"http_code":"204","error":{}}`, false, false},
		{"empty list decimal code", 200, `{"status":false,"http_code":204.0}`, true, false},
		{"empty page", 412, `{"status":false,"http_code":412,"error":[` + pageError + `]}`, true, false},
		{"empty page string code", 412, `{"status":false,"http_code":"412","error":[` + pageError + `]}`, true, false},
		{"empty page decimal code", 412, `{"status":false,"http_code":412.0,"error":[` + pageError + `]}`, true, false},
		{"other success status", 201, `{"status":false,"http_code":204}`, true, true},
		{"fractional no content code", 200, `{"status":false,"http_code":204.9}`, true, true},
		{"noncanonical no content code", 200, `{"status":false,"http_code":"204.0"}`, true, true},
		{"fractional page code", 412, `{"status":false,"http_code":412.9,"error":[` + pageError + `]}`, true, true},
		{"object error", 412, `{"status":false,"http_code":412,"error":{"0":` + pageError + `}}`, true, true},
		{"offset validation", 412, `{"status":false,"http_code":412,"error":[` + pageError + `]}`, false, true},
		{"mixed validation", 412, `{"status":false,"http_code":412,"error":[` + pageError + `,{"field":"limit","message":"invalid"}]}`, true, true},
		{"other page validation", 412, `{"status":false,"http_code":412,"error":[{"field":"page","message":"invalid"}]}`, true, true},
		{"other error", 500, `{"status":false,"http_code":500}`, true, true},
		{"bad envelope", 200, `{"status":true}`, true, true},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
				return &http.Response{StatusCode: tc.status, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(tc.body)), Request: req}, nil
			})}))
			yielded := false
			yield := func(*Response) error { yielded = true; return nil }
			var err error
			if tc.page {
				err = client.PawnTickets.IterateList(context.Background(), nil, yield)
			} else {
				err = client.Goods.IterateList(context.Background(), nil, yield)
			}
			if (err != nil) != tc.wantError || yielded {
				t.Fatalf("got error %v, yielded %v", err, yielded)
			}
		})
	}
	response := &Response{HTTP: &http.Response{StatusCode: http.StatusOK}, Data: json.RawMessage(`{`)}
	if paginationFinished(response, errors.New("transport failure"), true) {
		t.Fatal("accepted a non-API error as an empty result")
	}
	if paginationFinished(response, &APIError{Response: response}, true) {
		t.Fatal("accepted an invalid envelope as an empty result")
	}
}

func TestClientErrorPaths(t *testing.T) {
	client := NewClient("token")
	client.SetAccessToken("new")
	if client.Token != "new" {
		t.Fatal("token unchanged")
	}
	for _, test := range []struct {
		name, method, route string
		server              ApiServer
		authenticated, body bool
		args                []any
	}{
		{"unknown server", "GET", "/items", "unknown", true, false, nil},
		{"relative path", "GET", "items", ExchangeServer, true, false, nil},
		{"traversal path", "GET", "/../items", ExchangeServer, true, false, nil},
		{"invalid escape", "GET", "/%xx", ExchangeServer, true, false, nil},
		{"missing body", "POST", "/items", ExchangeServer, true, true, nil},
		{"auth body", "POST", "/auth/access_token", ExchangeServer, false, true, []any{"bad"}},
		{"invalid JSON", "POST", "/items", ExchangeServer, true, true, []any{make(chan int)}},
		{"invalid method", "bad method", "/items", ExchangeServer, true, false, nil},
	} {
		t.Run(test.name, func(t *testing.T) {
			if _, err := client.do(context.Background(), test.method, test.route, test.body, test.server, test.authenticated, test.args...); err == nil {
				t.Fatal("expected error")
			}
		})
	}
	client.SetAccessToken("")
	if _, err := client.do(context.Background(), "GET", "/items", false, ExchangeServer, true); err == nil {
		t.Fatal("missing token accepted")
	}
	client.SetAccessToken("token")
	if _, err := client.Images.UploadFile(context.Background(), "", strings.NewReader("x"), nil); err == nil {
		t.Fatal("missing filename")
	}
	if _, err := client.Images.UploadFile(context.Background(), "x", nil, nil); err == nil {
		t.Fatal("missing reader")
	}
	if _, err := client.Images.UploadFile(context.Background(), "x", failingReader{}, Query{"type": "pawn_good", "object_id": 1}); err == nil {
		t.Fatal("read error")
	}
	if _, err := client.Images.UploadFile(context.Background(), "x", strings.NewReader(strings.Repeat("x", maxImageUploadBytes+1)), Query{"type": "pawn_good", "object_id": 1}); err == nil {
		t.Fatal("oversized upload")
	}
	if (multipartFile{filename: "/"}).fileName() != "upload" {
		t.Fatal("unsafe filename")
	}
	values, err := encodeQuery(Query{
		"nil": nil, "bool": false, "map": map[string]any{"n": 1},
		"other": map[string]string{"n": "value"}, "list": []string{"a", "b"},
	})
	if err != nil {
		t.Fatal(err)
	}
	if values.Get("bool") != "0" || values.Get("map[n]") != "1" || values.Get("other[n]") != "value" || values.Get("list[0]") != "a" || values.Get("list[1]") != "b" {
		t.Fatal(values)
	}
	original := errors.New("original")
	if !strings.Contains((&APIError{Code: 412, Message: "bad"}).Error(), "bad") || !strings.Contains((&APIError{Code: 412}).Error(), "412") {
		t.Fatal("APIError message")
	}
	unexpected := &UnexpectedResponseError{Status: 500, Previous: original}
	if !errors.Is(unexpected, original) || !strings.Contains(unexpected.Error(), "original") || !strings.Contains((&UnexpectedResponseError{Status: 500}).Error(), "500") {
		t.Fatal("unexpected response message")
	}
	client.HTTPClient = &http.Client{Transport: roundTripFunc(func(*http.Request) (*http.Response, error) { return nil, original })}
	if _, err := client.do(context.Background(), "GET", "/items", false, ExchangeServer, true); !errors.Is(err, original) {
		t.Fatal(err)
	}
	client.HTTPClient = &http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(failingReader{}), Request: request}, nil
	})}
	if _, err := client.do(context.Background(), "GET", "/items", false, ExchangeServer, true); err == nil {
		t.Fatal("response read error")
	}
}

type failOnWrite struct{ calls, failAt int }

func (w *failOnWrite) Write(p []byte) (int, error) {
	w.calls++
	if w.calls == w.failAt {
		return 0, errors.New("writer failed")
	}
	return len(p), nil
}

func TestMultipartWriterErrors(t *testing.T) {
	for failAt := 1; failAt <= 5; failAt++ {
		writer := &failOnWrite{failAt: failAt}
		_, err := writeAuthMultipart(writer, map[string]any{"account_id": 1, "secret_key": "secret"})
		if writer.calls >= failAt && err == nil {
			t.Fatalf("auth write %d succeeded", failAt)
		}
		writer = &failOnWrite{failAt: failAt}
		_, err = writeFileMultipart(writer, "x.png", []byte("data"))
		if writer.calls >= failAt && err == nil {
			t.Fatalf("file write %d succeeded", failAt)
		}
	}
	if _, err := writeAuthMultipart(io.Discard, map[string]any{}); err == nil {
		t.Fatal("empty credentials accepted")
	}
}

func TestEmptyAndDefaultTransportResponses(t *testing.T) {
	previous := http.DefaultClient
	defer func() { http.DefaultClient = previous }()
	status := 503
	http.DefaultClient = &http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		return &http.Response{StatusCode: status, Header: make(http.Header), Body: io.NopCloser(strings.NewReader("")), Request: request}, nil
	})}
	client := NewClient("token")
	client.HTTPClient = nil
	_, err := client.do(context.Background(), "GET", "/items", false, ExchangeServer, true)
	if apiErr, ok := err.(*UnexpectedResponseError); !ok || apiErr.Status != 503 {
		t.Fatalf("error %v", err)
	}
	status = http.StatusNoContent
	result, err := client.do(context.Background(), "GET", "/items", false, ExchangeServer, true)
	if err != nil || string(result.Data) != "{}" {
		t.Fatalf("result %v, error %v", result, err)
	}
	http.DefaultClient = &http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		return &http.Response{StatusCode: 400, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":false}`)), Request: request}, nil
	})}
	_, err = client.do(context.Background(), "GET", "/items", false, ExchangeServer, true)
	if apiErr, ok := err.(*APIError); !ok || apiErr.Code != 400 {
		t.Fatalf("error %v", err)
	}
	err = iteratePages(context.Background(), nil, true, "items", func(context.Context, Query) (*Response, error) {
		return &Response{Result: json.RawMessage(`{"items":[{}]}`)}, nil
	}, func(*Response) error { return nil })
	if err != nil {
		t.Fatal(err)
	}
}

func TestOffsetUsesReturnedCountAndRejectsRepeatedPages(t *testing.T) {
	var offsets []int
	err := iteratePages(context.Background(), Query{"limit": 1}, false, "items", func(_ context.Context, q Query) (*Response, error) {
		offsets = append(offsets, q["offset"].(int))
		if len(offsets) == 1 {
			return &Response{Result: json.RawMessage(`{"items":[{"id":9007199254740993},{"id":2}]}`)}, nil
		}
		return &Response{Result: json.RawMessage(`{"items":[]}`)}, nil
	}, func(*Response) error { return nil })
	if err != nil || len(offsets) != 2 || offsets[1] != 2 {
		t.Fatalf("offsets %v err %v", offsets, err)
	}
	calls := 0
	err = iteratePages(context.Background(), Query{"limit": 1}, false, "items", func(context.Context, Query) (*Response, error) {
		calls++
		if calls == 1 {
			return &Response{Result: json.RawMessage(`{"items":[{"a":1,"b":2}]}`)}, nil
		}
		return &Response{Result: json.RawMessage(`{"items":[{"b":2,"a":1}]}`)}, nil
	}, func(*Response) error { return nil })
	if err == nil || !strings.Contains(err.Error(), "repeated") || calls != 2 {
		t.Fatalf("error %v calls %d", err, calls)
	}
}

func TestPaginationSupportsPointerQueryValues(t *testing.T) {
	limit, page := 20, 2
	var requested Query
	client := NewClient("fixture", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
			requested = Query{"limit": request.URL.Query().Get("limit"), "page": request.URL.Query().Get("page")}
			return &http.Response{
				StatusCode: 200, Header: make(http.Header),
				Body: io.NopCloser(strings.NewReader(`{"result":{"pawn_tickets":[{}]}}`)),
			}, nil
		}),
	}))
	err := client.PawnTickets.IterateList(context.Background(), Query{"limit": &limit, "page": &page}, func(*Response) error { return nil })
	if err != nil || requested["limit"] != "20" || requested["page"] != "2" {
		t.Fatalf("requested=%v, err=%v", requested, err)
	}
	var invalid any
	invalid = &invalid
	if err := client.PawnTickets.IterateList(context.Background(), Query{"limit": invalid}, func(*Response) error { return nil }); err == nil {
		t.Fatal("cyclic limit must be rejected")
	}
}
