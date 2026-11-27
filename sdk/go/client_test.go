package smartlombard

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"io"
	"math"
	"math/big"
	"mime"
	"mime/multipart"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

type roundTripFunc func(*http.Request) (*http.Response, error)

func (f roundTripFunc) RoundTrip(request *http.Request) (*http.Response, error) { return f(request) }

func TestSharedContractFixtures(t *testing.T) {
	fixturePath := filepath.Join("testdata", "contract.json")
	content, err := os.ReadFile(fixturePath)
	if err != nil {
		t.Fatal(err)
	}
	var fixtures []map[string]any
	decoder := json.NewDecoder(bytes.NewReader(content))
	decoder.UseNumber()
	if err := decoder.Decode(&fixtures); err != nil {
		t.Fatal(err)
	}
	for _, fixture := range fixtures {
		t.Run(fixture["name"].(string), func(t *testing.T) {
			requestData := fixture["request"].(map[string]any)
			responseData := fixture["response"].(map[string]any)
			expected := fixture["expected"].(map[string]any)
			expectedRequest := expected["request"].(map[string]any)
			var captured *http.Request
			calls := 0
			client := NewClient("fixture-access-token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
				calls++
				captured = request.Clone(request.Context())
				if request.Body != nil {
					body, _ := io.ReadAll(request.Body)
					captured.Body = io.NopCloser(strings.NewReader(string(body)))
				}
				headers := make(http.Header)
				for key, value := range responseData["headers"].(map[string]any) {
					headers.Set(key, value.(string))
				}
				return &http.Response{StatusCode: fixtureInteger(t, responseData["status"]), Header: headers, Body: io.NopCloser(strings.NewReader(responseData["body"].(string))), Request: request}, nil
			})}))
			method, _ := requestData["method"].(string)
			if method == "" {
				method = "POST"
			}
			apiPath := requestData["path"].(string)
			query, _ := requestData["query"].(map[string]any)
			queryValues := Query(query)
			var args []any
			body, hasBody := requestData["body"]
			if hasBody {
				args = append(args, body)
			}
			if query != nil {
				args = append(args, queryValues)
			}
			var resp *Response
			var callErr error
			if requestData["operation"] == "authenticate" {
				resp, callErr = client.Auth.Authenticate(context.Background(), body, queryValues)
				wantToken := "fixture-access-token"
				if issued, ok := expected["token"].(string); ok {
					wantToken = issued
				}
				if client.accessToken() != wantToken {
					t.Fatalf("incorrect stored token after authentication")
				}
			} else {
				resp, callErr = client.do(context.Background(), method, apiPath, hasBody, ExchangeServer, expectedRequest["authorization"] != "", args...)
			}
			if captured == nil {
				t.Fatal("transport was not called")
			}
			if calls != 1 {
				t.Fatalf("sent %d requests, expected one", calls)
			}
			if captured.Method != expectedRequest["method"] {
				t.Errorf("method=%s", captured.Method)
			}
			wantURL, _ := url.Parse(expectedRequest["uri"].(string))
			if captured.URL.Scheme != wantURL.Scheme || captured.URL.Host != wantURL.Host || captured.URL.EscapedPath() != wantURL.EscapedPath() || !jsonEqual(captured.URL.Query(), wantURL.Query()) {
				t.Errorf("uri=%s want %s", captured.URL, expectedRequest["uri"])
			}
			if captured.Header.Get("Authorization") != expectedRequest["authorization"] {
				t.Errorf("authorization=%q", captured.Header.Get("Authorization"))
			}
			if want, ok := expectedRequest["content_type_prefix"].(string); ok && !strings.HasPrefix(captured.Header.Get("Content-Type"), want) {
				t.Errorf("content type=%q", captured.Header.Get("Content-Type"))
			}
			if fields, ok := expectedRequest["multipart_fields"].(map[string]any); ok {
				mediaType, params, err := mime.ParseMediaType(captured.Header.Get("Content-Type"))
				if err != nil || mediaType != "multipart/form-data" {
					t.Fatalf("invalid multipart content type: %v", err)
				}
				reader := multipart.NewReader(captured.Body, params["boundary"])
				gotFields := make(map[string]string)
				for {
					part, err := reader.NextPart()
					if err == io.EOF {
						break
					}
					if err != nil {
						t.Fatal(err)
					}
					value, err := io.ReadAll(part)
					if err != nil {
						t.Fatal(err)
					}
					gotFields[part.FormName()] = string(value)
				}
				for key, want := range fields {
					if gotFields[key] != want.(string) {
						t.Errorf("multipart %s=%q", key, gotFields[key])
					}
				}
			}
			if expected["outcome"] == "success" && callErr != nil {
				t.Fatalf("unexpected error: %v", callErr)
			}
			if expected["outcome"] == "api_error" {
				if _, ok := callErr.(*APIError); !ok {
					t.Fatalf("error=%T %v", callErr, callErr)
				}
			}
			if expected["outcome"] == "unexpected_response" {
				if _, ok := callErr.(*UnexpectedResponseError); !ok {
					t.Fatalf("error=%T %v", callErr, callErr)
				}
			}
			if resp != nil && int(resp.HTTP.StatusCode) != fixtureInteger(t, expected["response_status"]) {
				t.Errorf("HTTP status=%d", resp.HTTP.StatusCode)
			}
			if resp != nil {
				if header, ok := expected["response_header"].(map[string]any); ok && resp.HTTP.Header.Get(header["name"].(string)) != header["value"] {
					t.Errorf("response header %s did not match", header["name"])
				}
				for _, field := range []struct {
					name string
					raw  json.RawMessage
				}{
					{"result", resp.Result}, {"metadata", resp.Metadata}, {"response_data", resp.Data},
				} {
					want, exists := expected[field.name]
					if !exists {
						continue
					}
					if want == nil && len(field.raw) == 0 {
						continue
					}
					var got any
					decoder := json.NewDecoder(bytes.NewReader(field.raw))
					decoder.UseNumber()
					if err := decoder.Decode(&got); err != nil {
						t.Errorf("decode %s: %v", field.name, err)
						continue
					}
					// PHP fixtures encode an empty associative map as an empty array.
					if array, ok := want.([]any); ok && len(array) == 0 && field.name != "result" {
						if object, ok := got.(map[string]any); ok && len(object) == 0 {
							continue
						}
					}
					if !jsonEqual(got, want) {
						t.Errorf("%s=%s want %v", field.name, field.raw, want)
					}
				}
				if want, ok := expected["result_decimal_id"].(string); ok {
					var result struct {
						ID json.Number `json:"id"`
					}
					if err := json.Unmarshal(resp.Result, &result); err != nil {
						t.Fatalf("decode large identifier: %v", err)
					}
					exact, ok := new(big.Rat).SetString(result.ID.String())
					if !ok || !exact.IsInt() || exact.Num().String() != want {
						t.Errorf("large identifier: got %s, want %s", result.ID, want)
					}
				}
				if token, ok := expected["token"].(string); ok {
					var result struct {
						AccessToken struct {
							Token          string `json:"token"`
							ExpirationTime string `json:"expiration_time"`
						} `json:"access_token"`
					}
					if err := json.Unmarshal(resp.Result, &result); err != nil || result.AccessToken.Token != token || result.AccessToken.ExpirationTime != expected["expiration_time"] {
						t.Errorf("token result: %s, %v", resp.Result, err)
					}
				}
			}
			if rawCode, ok := expected["exception_code"]; ok {
				code := fixtureInteger(t, rawCode)
				switch apiErr := callErr.(type) {
				case *APIError:
					if apiErr.Code != code {
						t.Errorf("API code=%d want %v", apiErr.Code, code)
					}
				case *UnexpectedResponseError:
					if apiErr.Status != code {
						t.Errorf("response status=%d want %v", apiErr.Status, code)
					}
				default:
					t.Errorf("missing expected error code %v", code)
				}
			}
			if body, ok := expectedRequest["json_body"]; ok {
				capturedBody, _ := io.ReadAll(captured.Body)
				var got, want any
				gotDecoder := json.NewDecoder(bytes.NewReader(capturedBody))
				gotDecoder.UseNumber()
				if err := gotDecoder.Decode(&got); err != nil {
					t.Fatalf("decode request: %v", err)
				}
				want = body
				if !jsonEqual(got, want) {
					t.Errorf("body=%s", capturedBody)
				}
			}
		})
	}
}

func fixtureInteger(t *testing.T, value any) int {
	t.Helper()
	n, err := value.(json.Number).Int64()
	if err != nil {
		t.Fatalf("invalid fixture integer %v: %v", value, err)
	}
	return int(n)
}

func jsonEqual(a, b any) bool {
	switch left := a.(type) {
	case json.Number:
		right, ok := b.(json.Number)
		if !ok {
			return false
		}
		leftNumber, leftOK := new(big.Rat).SetString(string(left))
		rightNumber, rightOK := new(big.Rat).SetString(string(right))
		return leftOK && rightOK && leftNumber.Cmp(rightNumber) == 0
	case []any:
		right, ok := b.([]any)
		if !ok || len(left) != len(right) {
			return false
		}
		for index := range left {
			if !jsonEqual(left[index], right[index]) {
				return false
			}
		}
		return true
	case map[string]any:
		right, ok := b.(map[string]any)
		if !ok || len(left) != len(right) {
			return false
		}
		for key, value := range left {
			other, exists := right[key]
			if !exists || !jsonEqual(value, other) {
				return false
			}
		}
		return true
	default:
		return reflect.DeepEqual(a, b)
	}
}

func TestJSONEqualPreservesExactNumbers(t *testing.T) {
	decode := func(source string) any {
		decoder := json.NewDecoder(strings.NewReader(source))
		decoder.UseNumber()
		var value any
		if err := decoder.Decode(&value); err != nil {
			t.Fatal(err)
		}
		return value
	}
	if jsonEqual(decode(`{"id":9007199254740993}`), decode(`{"id":9007199254740992}`)) {
		t.Fatal("adjacent large identifiers must not compare equal")
	}
	if !jsonEqual(decode(`{"items":[412.0,9.007199254740993e15]}`), decode(`{"items":[4.12e2,9007199254740993]}`)) {
		t.Fatal("numerically equal JSON numbers must compare equal")
	}
}

func TestResourceMethodsBuildSafePathsAndQuery(t *testing.T) {
	var got *http.Request
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		got = request
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true,"result":{"id":1}}`)), Request: request}, nil
	})}))
	_, err := client.PawnTickets.Get(context.Background(), "a/b+c", Query{"filter[active]": true, "name": "a b+c"})
	if err != nil {
		t.Fatal(err)
	}
	if got.URL.Path != "/api/exchange/v1/pawn_tickets/a/b+c" || !strings.Contains(got.URL.EscapedPath(), "%2F") {
		t.Fatalf("escaped path=%s", got.URL.EscapedPath())
	}
	if got.URL.Query().Get("filter[active]") != "1" || got.URL.Query().Get("name") != "a b+c" {
		t.Fatalf("query=%s", got.URL.RawQuery)
	}
}

func TestTypedNestedQueryMaps(t *testing.T) {
	type filterKey string
	type nestedFilters map[filterKey]map[string]int
	var got *http.Request
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		got = request
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true}`)), Request: request}, nil
	})}))
	query := Query{
		"filter": nestedFilters{"state": {"active": 1}},
		"items":  []map[string]int{{"id": 12}},
		"plain":  map[int]string{1: "unchanged"},
	}
	if _, err := client.PawnTickets.List(context.Background(), query); err != nil {
		t.Fatal(err)
	}
	values := got.URL.Query()
	if values.Get("filter[state][active]") != "1" || values.Get("items[0][id]") != "12" || values.Get("plain") != "map[1:unchanged]" {
		t.Fatalf("unexpected query: %s", got.URL.RawQuery)
	}
}

func TestBodyOperationUsesResourceRouteAndJSON(t *testing.T) {
	var got *http.Request
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		got = request
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true}`)), Request: request}, nil
	})}))
	_, err := client.Operations.CreateProlongation(context.Background(), "ticket 1", map[string]any{"amount": 20}, Query{"source": "sdk"})
	if err != nil {
		t.Fatal(err)
	}
	if got.Method != http.MethodPost || got.URL.EscapedPath() != "/api/exchange/v1/pawn_tickets/ticket%201/operations/prolongations" {
		t.Fatalf("unexpected request: %s %s", got.Method, got.URL)
	}
	if got.URL.Query().Get("source") != "sdk" || got.Header.Get("Authorization") != "Bearer token" {
		t.Fatalf("query/auth mismatch: %s %q", got.URL.RawQuery, got.Header.Get("Authorization"))
	}
	body, _ := io.ReadAll(got.Body)
	var decoded map[string]any
	if err := json.Unmarshal(body, &decoded); err != nil || decoded["amount"] != float64(20) {
		t.Fatalf("invalid JSON body %s: %v", body, err)
	}
}

func TestCustomServersMustUseHTTPS(t *testing.T) {
	client := NewClient("token", WithBaseURL(ExchangeServer, "http://example.test"))
	_, err := client.do(context.Background(), http.MethodGet, "/items", false, ExchangeServer, true, url.Values{})
	if err == nil {
		t.Fatal("expected invalid base URL error")
	}
}

func TestIterateListUsesNextPageAndStopsOnEmptyPage(t *testing.T) {
	requests := 0
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		requests++
		page := request.URL.Query().Get("page")
		header := make(http.Header)
		body := `{"status":true,"result":{"pawn_tickets":[{"id":9007199254740993,"document_number":"A"}]}}`
		if page == "1" {
			header.Set(PaginationNextPageHeader, "2")
		} else {
			body = `{"status":true,"result":{"pawn_tickets":[]}}`
			header.Set(PaginationNextPageHeader, "3")
		}
		return &http.Response{StatusCode: 200, Header: header, Body: io.NopCloser(strings.NewReader(body)), Request: request}, nil
	})}))
	seen := 0
	err := client.PawnTickets.IterateList(context.Background(), Query{"limit": 10}, func(response *Response) error {
		seen++
		return nil
	})
	if err != nil || requests != 2 || seen != 1 {
		t.Fatalf("err=%v requests=%d seen=%d", err, requests, seen)
	}
}

func TestIterateListRejectsInvalidNextPage(t *testing.T) {
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		header := make(http.Header)
		header.Set(PaginationNextPageHeader, "1")
		return &http.Response{StatusCode: 200, Header: header, Body: io.NopCloser(strings.NewReader(`{"result":{"pawn_tickets":[{}]}}`)), Request: request}, nil
	})}))
	err := client.PawnTickets.IterateList(context.Background(), nil, func(*Response) error { return nil })
	if err == nil || !strings.Contains(err.Error(), PaginationNextPageHeader) {
		t.Fatalf("expected invalid next-page error, got %v", err)
	}
}

func TestIterateListCanStopEarly(t *testing.T) {
	requests := 0
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		requests++
		header := make(http.Header)
		header.Set(PaginationNextPageHeader, "2")
		return &http.Response{StatusCode: 200, Header: header, Body: io.NopCloser(strings.NewReader(`{"result":{"pawn_tickets":[{}]}}`)), Request: request}, nil
	})}))
	err := client.PawnTickets.IterateList(context.Background(), nil, func(*Response) error { return ErrStopIteration })
	if err != nil || requests != 1 {
		t.Fatalf("err=%v requests=%d", err, requests)
	}
}

func TestIterateListRejectsMissingCollectionAndOversizedLimit(t *testing.T) {
	requests := 0
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		requests++
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"result":{"other":[]}}`)), Request: request}, nil
	})}))
	if err := client.PawnTickets.IterateList(context.Background(), Query{"limit": 101}, func(*Response) error { return nil }); err == nil {
		t.Fatal("expected limit validation error")
	}
	if requests != 0 {
		t.Fatalf("made %d request(s) for invalid limit", requests)
	}
	err := client.PawnTickets.IterateList(context.Background(), nil, func(*Response) error { return nil })
	if err == nil || !strings.Contains(err.Error(), "pawn_tickets") {
		t.Fatalf("expected missing collection error, got %v", err)
	}
}

func TestUploadFileSendsMultipartFileAndQueryValues(t *testing.T) {
	var got *http.Request
	var body []byte
	pngData, decodeErr := base64.StdEncoding.DecodeString("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADUlEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC")
	if decodeErr != nil {
		t.Fatal(decodeErr)
	}
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		got = request
		body, _ = io.ReadAll(request.Body)
		return &http.Response{StatusCode: 201, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true,"result":{"message":"ok"}}`)), Request: request}, nil
	})}))
	_, err := client.Images.UploadFile(context.Background(), `C:\\images\\photo.png`, bytes.NewReader(pngData), Query{"object_id": 42, "type": "pawn_good"})
	if err != nil {
		t.Fatal(err)
	}
	mediaType, params, err := mime.ParseMediaType(got.Header.Get("Content-Type"))
	if err != nil || mediaType != "multipart/form-data" {
		t.Fatalf("content type=%q err=%v", got.Header.Get("Content-Type"), err)
	}
	reader := multipart.NewReader(strings.NewReader(string(body)), params["boundary"])
	part, err := reader.NextPart()
	if err != nil || part.FormName() != "file" || part.FileName() != "photo.png" {
		t.Fatalf("file part=%v err=%v", part, err)
	}
	if gotType := part.Header.Get("Content-Type"); gotType != "image/png" {
		t.Fatalf("file content type=%q", gotType)
	}
	fileData, _ := io.ReadAll(part)
	if !bytes.Equal(fileData, pngData) {
		t.Fatalf("file data changed: got %d bytes, want %d", len(fileData), len(pngData))
	}
	if got.URL.Query().Get("object_id") != "42" || got.URL.Query().Get("type") != "pawn_good" {
		t.Fatalf("query=%s", got.URL.RawQuery)
	}
}

func TestDecodeResultPreservesLargeIDs(t *testing.T) {
	response := &Response{Result: json.RawMessage(`{"pawn_tickets":[{"id":9007199254740993,"document_number":"A"}]}`)}
	result, err := DecodeResult[struct {
		PawnTickets []PawnTicket `json:"pawn_tickets"`
	}](response)
	if err != nil {
		t.Fatal(err)
	}
	if got := result.PawnTickets[0].Id.String(); got != "9007199254740993" {
		t.Fatalf("ID=%s", got)
	}
}

func TestNaturalPersonEditBodyPreservesExplicitEmptyAndZeroValues(t *testing.T) {
	empty := ""
	zero := json.Number("0")
	one := json.Number("1")
	documents := []DocumentEdit{{DocumentType: &one, SeriesNumber: &empty}}
	body := (NaturalPersonEdit{
		Name:             &empty,
		Resident:         &zero,
		Documents:        &documents,
		AdditionalFields: map[string]any{"future_field": "kept"},
	}).ToBody()
	encoded, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	var decoded map[string]json.RawMessage
	if err := json.Unmarshal(encoded, &decoded); err != nil {
		t.Fatal(err)
	}
	for field, want := range map[string]string{"name": `""`, "resident": `0`, "future_field": `"kept"`} {
		if string(decoded[field]) != want {
			t.Errorf("%s=%s want %s", field, decoded[field], want)
		}
	}
	if _, exists := decoded["birth_date"]; exists {
		t.Error("unset optional field birth_date should be omitted")
	}
	var nested []map[string]json.RawMessage
	if err := json.Unmarshal(decoded["documents"], &nested); err != nil {
		t.Fatal(err)
	}
	if string(nested[0]["document_type"]) != "1" || string(nested[0]["series_number"]) != `""` {
		t.Fatalf("document fields were lost: %s", decoded["documents"])
	}
}

func TestDocumentEditPreservesExplicitNullExpiration(t *testing.T) {
	documents := []DocumentEdit{{AdditionalFields: map[string]any{"expiration_date": nil}}}
	body := (NaturalPersonEdit{Documents: &documents}).ToBody()
	encoded, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	var decoded struct {
		Documents []struct {
			ExpirationDate json.RawMessage `json:"expiration_date"`
		} `json:"documents"`
	}
	if err := json.Unmarshal(encoded, &decoded); err != nil {
		t.Fatal(err)
	}
	if len(decoded.Documents) != 1 || string(decoded.Documents[0].ExpirationDate) != "null" {
		t.Fatalf("unexpected encoded document: %s", encoded)
	}
}

func TestUploadLimitCanBeConfigured(t *testing.T) {
	requestCount := 0
	client := NewClient("token", WithMaxUploadBytes(3*1024*1024), WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		requestCount++
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true}`)), Request: request}, nil
	})}))
	file := strings.Repeat("a", maxImageUploadBytes+1)
	query := Query{"type": "pawn_good", "object_id": 1}
	if _, err := client.Images.UploadFile(context.Background(), "upload.txt", strings.NewReader(file), query); err != nil {
		t.Fatal(err)
	}
	if requestCount != 1 {
		t.Fatalf("requests sent: %d", requestCount)
	}
	client = NewClient("token", WithMaxUploadBytes(1))
	if _, err := client.Images.UploadFile(context.Background(), "upload.txt", strings.NewReader("ab"), query); err == nil {
		t.Fatal("upload exceeds configured limit")
	}
	for _, limit := range []int64{0, -1, math.MaxInt64} {
		client = NewClient("token", WithMaxUploadBytes(limit))
		if _, err := client.Images.UploadFile(context.Background(), "upload.txt", strings.NewReader("a"), query); err == nil {
			t.Fatalf("invalid limit %d accepted", limit)
		}
	}
}
