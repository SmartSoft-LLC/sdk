package smartlombard

import (
	"context"
	"encoding/json"
	"io"
	"math"
	"math/big"
	"net/http"
	"strings"
	"testing"
)

type customFloat float32

func TestQueryRejectsNonfiniteValuesBeforeTransport(t *testing.T) {
	nan := math.NaN()
	cases := []struct {
		name  string
		query Query
	}{
		{"nan", Query{"limit": math.NaN()}},
		{"pointer to nan", Query{"limit": &nan}},
		{"positive infinity", Query{"filter": map[string]any{"price": math.Inf(1)}}},
		{"negative infinity", Query{"nested": []float64{1, math.Inf(-1)}}},
		{"typed map", Query{"filter": map[string]customFloat{"amount": customFloat(math.Inf(1))}}},
		{"named map", Query{"filter": Query{"amount": math.NaN()}}},
	}
	for _, test := range cases {
		t.Run(test.name, func(t *testing.T) {
			called := false
			client := NewClient("fixture", WithHTTPClient(&http.Client{
				Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
					called = true
					return nil, nil
				}),
			}))
			_, err := client.PawnTickets.List(context.Background(), test.query)
			if err == nil || !strings.Contains(err.Error(), "must be a finite number") || called {
				t.Fatalf("error=%v, called=%v", err, called)
			}
		})
	}
}

func TestQueryAcceptsFiniteNumbers(t *testing.T) {
	var captured *http.Request
	client := NewClient("fixture", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
			captured = request
			return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader("{}")), Request: request}, nil
		}),
	}))
	_, err := client.PawnTickets.List(context.Background(), Query{
		"filter": map[string]float64{"price": 1.25},
		"items":  []float32{0, -2.5},
		"text":   "NaN",
	})
	if err != nil {
		t.Fatal(err)
	}
	query := captured.URL.Query()
	if query.Get("filter[price]") != "1.25" || query.Get("items[0]") != "0" ||
		query.Get("items[1]") != "-2.5" || query.Get("text") != "NaN" {
		t.Fatalf("query=%s", captured.URL.RawQuery)
	}
}

func TestInvalidUploadQueryDoesNotConsumeFile(t *testing.T) {
	client := NewClient("fixture")
	file := strings.NewReader("fixture contents")
	_, err := client.Images.UploadFile(context.Background(), "fixture.png", file, Query{"object_id": math.NaN()})
	if err == nil || file.Len() != len("fixture contents") {
		t.Fatalf("error=%v, remaining=%d", err, file.Len())
	}
}

func TestUploadFileValidatesMetadataBeforeReading(t *testing.T) {
	requests := 0
	var nilID *int
	client := NewClient("fixture", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		requests++
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true}`)), Request: request}, nil
	})}))
	for _, query := range []Query{
		{}, {"type": "unknown", "object_id": 1}, {"type": "pawn_good"},
		{"type": "pawn_good", "object_id": true}, {"type": "pawn_good", "object_id": 1.5},
		{"type": "pawn_good", "object_id": "0"}, {"type": "pawn_good", "object_id": "-1"},
		{"type": "pawn_good", "object_id": ""}, {"type": "pawn_good", "object_id": nil}, {"type": "pawn_good", "object_id": nilID},
		{"type": "pawn_good", "object_id": []int{1}}, {"type": "pawn_good", "object_id": 1, "workplace_id": 0},
		{"type": "client_file", "object_id": 1}, {"type": "client_avatar", "object_id": 1, "workplace_id": nil},
	} {
		file := strings.NewReader("fixture contents")
		if _, err := client.Images.UploadFile(context.Background(), "fixture.png", file, query); err == nil || file.Len() != len("fixture contents") || requests != 0 {
			t.Fatalf("query=%v err=%v remaining=%d requests=%d", query, err, file.Len(), requests)
		}
	}
	identifier := int64(7)
	for _, query := range []Query{
		{"type": "pawn_good", "object_id": &identifier},
		{"type": "pawn_good", "object_id": json.Number("9007199254740993")},
		{"type": "client_file", "object_id": "001", "workplace_id": uint64(3)},
		{"type": "client_avatar", "object_id": 1.0, "workplace_id": 2},
	} {
		if _, err := client.Images.UploadFile(context.Background(), "fixture.png", strings.NewReader("fixture"), query); err != nil {
			t.Fatalf("query=%v: %v", query, err)
		}
	}
	if requests != 4 {
		t.Fatalf("sent %d requests", requests)
	}
}

func TestQueryDereferencesPointersAndOmitsNil(t *testing.T) {
	limit, enabled := 20, true
	var filter any = &enabled
	limitPointer := &limit
	var omitted *int
	var absent any
	values, err := encodeQuery(Query{
		"limit":  &limitPointer,
		"filter": map[string]any{"active": &filter, "omitted": omitted},
		"absent": &absent,
	})
	if err != nil {
		t.Fatal(err)
	}
	if got := values.Encode(); got != "filter%5Bactive%5D=1&limit=20" {
		t.Fatalf("query=%s", got)
	}
}

func TestQueryRejectsCyclesBeforeTransport(t *testing.T) {
	var pointer any
	pointer = &pointer
	filter := map[string]any{}
	filter["again"] = &filter
	list := make([]any, 1)
	list[0] = list
	numbered := map[int]any{}
	numbered[1] = numbered
	nested := map[int]any{}
	nested[1] = struct{ Items [1][]any }{Items: [1][]any{{&nested}}}
	for name, value := range map[string]any{
		"pointer": pointer, "map": &filter, "slice": list,
		"numbered map": numbered, "nested numbered map": nested,
	} {
		t.Run(name, func(t *testing.T) {
			client := NewClient("fixture", WithHTTPClient(&http.Client{
				Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
					t.Fatal("invalid query reached the transport")
					return nil, nil
				}),
			}))
			_, err := client.PawnTickets.List(context.Background(), Query{"filter": value})
			if err == nil || !strings.Contains(err.Error(), "contains a cycle") {
				t.Fatalf("expected a query cycle error, got %v", err)
			}
		})
	}
}

func TestQueryPreservesPointerStringersAndSharedValues(t *testing.T) {
	id := big.NewInt(9007199254740993)
	common := &map[string]any{"id": id}
	var nilMap map[string]any
	values, err := encodeQuery(Query{"first": common, "second": common, "omitted": nilMap})
	if err != nil {
		t.Fatal(err)
	}
	if got := values.Encode(); got != "first%5Bid%5D=9007199254740993&second%5Bid%5D=9007199254740993" {
		t.Fatalf("query=%s", got)
	}
}

func TestQueryRejectsDuplicateEncodedKeysBeforeTransport(t *testing.T) {
	client := NewClient("fixture", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
			t.Fatal("duplicate query key reached the transport")
			return nil, nil
		}),
	}))
	_, err := client.PawnTickets.List(context.Background(), Query{
		"filter":         map[string]bool{"active": false},
		"filter[active]": true,
	})
	if err == nil || !strings.Contains(err.Error(), "duplicate query parameter") ||
		!strings.Contains(err.Error(), "filter[active]") {
		t.Fatalf("expected a duplicate key error, got %v", err)
	}
}

func TestQueryPreservesAcyclicNumberedMapFormat(t *testing.T) {
	values, err := encodeQuery(Query{"plain": map[int]any{1: []int(nil)}})
	if err != nil || values.Get("plain") != "map[1:[]]" {
		t.Fatalf("values=%v, error=%v", values, err)
	}
}

func TestQueryPreservesAcyclicPointersToTheFirstField(t *testing.T) {
	type group struct {
		First int
		Alias *int
	}
	entry := &group{First: 42}
	entry.Alias = &entry.First
	values, err := encodeQuery(Query{"plain": map[int]any{1: entry}})
	if err != nil || values.Get("plain") == "" {
		t.Fatalf("values=%v, error=%v", values, err)
	}
}
