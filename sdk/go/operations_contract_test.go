package smartlombard

import (
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime"
	"mime/multipart"
	"net/http"
	"net/url"
	"os"
	"reflect"
	"regexp"
	"strings"
	"testing"
)

type contractOperation struct {
	Method        string `json:"method"`
	Path          string `json:"path"`
	Category      string `json:"category"`
	Action        string `json:"action"`
	QueryArgument string `json:"query_argument"`
	Server        string `json:"server"`
	Authenticated bool   `json:"authenticated"`
	HasBody       bool   `json:"has_body"`
}

func exportedName(name string) string {
	var result strings.Builder
	for _, word := range strings.Split(name, "_") {
		if word != "" {
			result.WriteString(strings.ToUpper(word[:1]) + word[1:])
		}
	}
	return result.String()
}

func TestAllContractOperations(t *testing.T) {
	data, err := os.ReadFile("testdata/operations.json")
	if err != nil {
		t.Fatal(err)
	}
	var operations []contractOperation
	if err := json.Unmarshal(data, &operations); err != nil {
		t.Fatal(err)
	}
	if len(operations) != 85 {
		t.Fatalf("got %d operations, want 85", len(operations))
	}
	var captured *http.Request
	var capturedBody []byte
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
		captured = req
		capturedBody = nil
		if req.Body != nil {
			var err error
			capturedBody, err = io.ReadAll(req.Body)
			if err != nil {
				return nil, err
			}
		}
		body := `{"status":true,"result":{}}`
		if strings.HasSuffix(req.URL.Path, "/auth/access_token") {
			body = `{"status":true,"result":{"access_token":{"token":"token"}}}`
		}
		return &http.Response{StatusCode: 200, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(body)), Request: req}, nil
	})}))
	placeholder := regexp.MustCompile(`\{[^}]+\}`)
	for _, operation := range operations {
		t.Run(operation.Category+"/"+operation.Action, func(t *testing.T) {
			captured = nil
			resource := reflect.ValueOf(client.Resources).FieldByName(exportedName(operation.Category))
			if !resource.IsValid() {
				t.Fatalf("missing category %s", operation.Category)
			}
			method := resource.MethodByName(exportedName(operation.Action))
			if !method.IsValid() {
				t.Fatalf("missing action %s", operation.Action)
			}
			args := []reflect.Value{reflect.ValueOf(context.Background())}
			query := Query{"probe": "value"}
			if operation.QueryArgument != "" {
				query[operation.QueryArgument] = "original"
			}
			for i := 1; i < method.Type().NumIn(); i++ {
				param := method.Type().In(i)
				switch {
				case param.Kind() == reflect.String:
					args = append(args, reflect.ValueOf("a/b"))
				case param == reflect.TypeOf(Query{}):
					args = append(args, reflect.ValueOf(query))
				case param.Kind() == reflect.Interface:
					args = append(args, reflect.ValueOf(map[string]any{"account_id": 1, "secret_key": "test", "sample": "value"}))
				default:
					t.Fatalf("unsupported parameter %s", param)
				}
			}
			result := method.Call(args)
			if !result[1].IsNil() {
				t.Fatal(result[1].Interface())
			}
			if captured == nil {
				t.Fatal("operation did not send a request")
			}
			baseURL, err := url.Parse(operation.Server)
			if err != nil {
				t.Fatal(err)
			}
			expectedPath := strings.TrimRight(baseURL.EscapedPath(), "/") + placeholder.ReplaceAllString(operation.Path, "a%2Fb")
			if captured.Method != operation.Method || captured.URL.Scheme != baseURL.Scheme ||
				captured.URL.Host != baseURL.Host || captured.URL.EscapedPath() != expectedPath {
				t.Fatalf("got %s %s, want %s %s://%s%s", captured.Method, captured.URL, operation.Method, baseURL.Scheme, baseURL.Host, expectedPath)
			}
			if captured.URL.Query().Get("probe") != "value" {
				t.Fatal("query not forwarded")
			}
			if operation.QueryArgument != "" {
				if got := captured.URL.Query().Get(operation.QueryArgument); got != "a/b" {
					t.Fatalf("query argument %s = %q", operation.QueryArgument, got)
				}
				if query[operation.QueryArgument] != "original" {
					t.Fatal("query argument mutated the caller's query")
				}
			}
			expectedToken := ""
			if operation.Authenticated {
				expectedToken = "Bearer token"
			}
			if got := captured.Header.Get("Authorization"); got != expectedToken {
				t.Fatalf("authorization %q", got)
			}
			if !operation.HasBody {
				if len(capturedBody) != 0 {
					t.Fatalf("unexpected body: %s", capturedBody)
				}
			} else if operation.Category == "auth" {
				mediaType, params, err := mime.ParseMediaType(captured.Header.Get("Content-Type"))
				if err != nil || mediaType != "multipart/form-data" {
					t.Fatalf("invalid auth content type: %s (%v)", mediaType, err)
				}
				fields, err := multipart.NewReader(strings.NewReader(string(capturedBody)), params["boundary"]).ReadForm(4096)
				if err != nil || fields.Value["account_id"][0] != "1" || fields.Value["secret_key"][0] != "test" {
					t.Fatalf("invalid auth fields: %v (%v)", fields, err)
				}
			} else {
				if captured.Header.Get("Content-Type") != "application/json" {
					t.Fatal("expected application/json request")
				}
				var body map[string]any
				if err := json.Unmarshal(capturedBody, &body); err != nil || body["sample"] != "value" {
					t.Fatalf("unexpected body %s: %v", capturedBody, err)
				}
			}
		})
	}
	// Exercise each generated iterator through its public entry point. The server
	// returns an empty collection envelope, so each iterator reports its missing key.
	resources := reflect.ValueOf(client.Resources)
	for i := 0; i < resources.NumField(); i++ {
		resource := resources.Field(i)
		for j := 0; j < resource.NumMethod(); j++ {
			name := resource.Type().Method(j).Name
			if !strings.HasPrefix(name, "Iterate") {
				continue
			}
			t.Run(fmt.Sprintf("iterator/%s/%s", resource.Type().Elem().Name(), name), func(t *testing.T) {
				method := resource.Method(j)
				args := []reflect.Value{reflect.ValueOf(context.Background())}
				for k := 1; k < method.Type().NumIn(); k++ {
					param := method.Type().In(k)
					switch {
					case param.Kind() == reflect.String:
						args = append(args, reflect.ValueOf("id"))
					case param == reflect.TypeOf(Query{}):
						args = append(args, reflect.ValueOf(Query{}))
					case param.Kind() == reflect.Func:
						args = append(args, reflect.ValueOf(func(*Response) error { return nil }))
					default:
						t.Fatalf("unsupported parameter %s", param)
					}
				}
				result := method.Call(args)
				if result[0].IsNil() || !strings.Contains(result[0].Interface().(error).Error(), "missing collection") {
					t.Fatalf("unexpected iterator result %v", result[0])
				}
			})
		}
	}
}

func TestStoragesListWithNilQuery(t *testing.T) {
	client := NewClient("token", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(req *http.Request) (*http.Response, error) {
		if req.URL.Path != "/api/exchange/v1/storage_places" || req.URL.Query().Get("workplace_id") != "123" {
			t.Fatalf("unexpected request %s", req.URL)
		}
		return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"status":true,"result":{}}`)), Request: req}, nil
	})}))
	if _, err := client.Storages.List(context.Background(), "123", nil); err != nil {
		t.Fatal(err)
	}
}
