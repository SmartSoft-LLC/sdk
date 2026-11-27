package smartlombard

import (
	"context"
	"errors"
	"io"
	"math"
	"net/http"
	"strings"
	"testing"
)

func TestAuthenticateRejectsInvalidCredentialsBeforeTransport(t *testing.T) {
	calls := 0
	client := NewClient("previous", WithHTTPClient(&http.Client{Transport: roundTripFunc(func(*http.Request) (*http.Response, error) {
		calls++
		return nil, errors.New("unexpected request")
	})}))
	for _, body := range []any{
		map[string]any{},
		map[string]any{"account_id": 0, "secret_key": "secret"},
		map[string]any{"account_id": true, "secret_key": "secret"},
		map[string]any{"account_id": math.NaN(), "secret_key": "secret"},
		map[string]any{"account_id": 1, "secret_key": ""},
		map[string]any{"account_id": 1, "secret_key": nil},
		map[string]any{"account_id": 1, "secret_key": 123},
	} {
		if _, err := client.Auth.Authenticate(context.Background(), body, nil); err == nil {
			t.Fatalf("accepted invalid credentials: %v", body)
		}
	}
	if calls != 0 || client.accessToken() != "previous" {
		t.Fatalf("calls=%d, stored token=%q", calls, client.accessToken())
	}
}

func TestAuthenticateKeepsPreviousTokenAfterMalformedResponses(t *testing.T) {
	responses := []struct {
		status int
		body   string
	}{
		{http.StatusServiceUnavailable, `{"status":false}`},
		{http.StatusOK, `{"result":[]}`},
		{http.StatusOK, `{"result":{}}`},
		{http.StatusOK, `{"result":{"access_token":{"token":"invalid token"}}}`},
		{http.StatusOK, `{"result":{"access_token":{"token":"issued","token_type":null}}}`},
		{http.StatusOK, `{"result":{"access_token":{"token":"issued","token_type":23}}}`},
		{http.StatusOK, `{"result":{"access_token":{"token":"issued","token_type":"Basic"}}}`},
	}
	for _, response := range responses {
		client := NewClient("old-token", WithHTTPClient(&http.Client{
			Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
				return &http.Response{StatusCode: response.status, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(response.body)), Request: request}, nil
			}),
		}))
		_, err := client.Auth.Authenticate(context.Background(), map[string]any{"account_id": 1, "secret_key": "fixture-secret"}, nil)
		if response.status == http.StatusOK {
			var unexpected *UnexpectedResponseError
			if !errors.As(err, &unexpected) {
				t.Fatalf("got %v, expected unexpected response error", err)
			}
		} else {
			var apiError *APIError
			if !errors.As(err, &apiError) {
				t.Fatalf("got %v, expected API error", err)
			}
		}
		if client.accessToken() != "old-token" {
			t.Fatal("authentication failure changed the stored token")
		}
	}
}

func TestAuthenticateReusesIssuedToken(t *testing.T) {
	client := NewClient("", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
			body := `{"status":true,"result":{}}`
			if strings.HasSuffix(request.URL.Path, "/auth/access_token") {
				if request.Header.Get("Authorization") != "" {
					t.Fatal("token issuance must be unauthenticated")
				}
				body = `{"status":true,"result":{"access_token":{"token":"issued-token","token_type":"bearer"}}}`
			} else if request.Header.Get("Authorization") != "Bearer issued-token" {
				t.Fatal("request did not use the issued token")
			}
			return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(body)), Request: request}, nil
		}),
	}))
	ctx := context.Background()
	if _, err := client.Auth.Authenticate(ctx, map[string]any{"account_id": 1, "secret_key": "fixture-secret"}, nil); err != nil {
		t.Fatal(err)
	}
	if _, err := client.PawnTickets.Get(ctx, "123", nil); err != nil {
		t.Fatal(err)
	}
}

func TestAuthenticateAcceptsTypedBodies(t *testing.T) {
	type credentials struct {
		AccountID int    `json:"account_id"`
		SecretKey string `json:"secret_key"`
	}
	bodies := []any{
		map[string]string{"account_id": "1", "secret_key": "secret"},
		credentials{AccountID: 1, SecretKey: "secret"},
	}
	for _, body := range bodies {
		client := NewClient("", WithHTTPClient(&http.Client{
			Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
				if err := request.ParseMultipartForm(1024); err != nil {
					t.Fatal(err)
				}
				if request.FormValue("account_id") != "1" || request.FormValue("secret_key") != "secret" {
					t.Fatal("incorrect authentication fields")
				}
				return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"result":{"access_token":{"token":"issued"}}}`)), Request: request}, nil
			}),
		}))
		if _, err := client.Auth.Authenticate(context.Background(), body, nil); err != nil {
			t.Fatal(err)
		}
	}
	if _, err := writeAuthMultipart(io.Discard, make(chan int)); err == nil {
		t.Fatal("unsupported authentication body was accepted")
	}
}

func TestAuthenticateSecretContainingOldBoundary(t *testing.T) {
	secret := "first\r\n--smartlombard-sdk-go\r\nlast"
	var boundaries []string
	client := NewClient("", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
			boundaries = append(boundaries, request.Header.Get("Content-Type"))
			if err := request.ParseMultipartForm(4096); err != nil {
				t.Fatal(err)
			}
			if got := request.FormValue("secret_key"); got != secret {
				t.Fatalf("secret changed: %q", got)
			}
			return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"result":{"access_token":{"token":"issued"}}}`)), Request: request}, nil
		}),
	}))
	for i := 0; i < 2; i++ {
		if _, err := client.Auth.Authenticate(context.Background(), map[string]any{"account_id": 1, "secret_key": secret}, nil); err != nil {
			t.Fatal(err)
		}
	}
	if boundaries[0] == boundaries[1] {
		t.Fatal("authentication requests reused a multipart boundary")
	}
}

func TestGoodsRequiresExplicitEnvironment(t *testing.T) {
	calls := 0
	transport := &http.Client{Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
		calls++
		return &http.Response{StatusCode: http.StatusOK, Header: make(http.Header), Body: io.NopCloser(strings.NewReader(`{"result":{}}`)), Request: request}, nil
	})}
	customExchange := WithBaseURL(ExchangeServer, "https://test.example/api/exchange/v1")
	client := NewClient("token", WithHTTPClient(transport), customExchange)
	if _, err := client.Goods.List(context.Background(), nil); err == nil || calls != 0 {
		t.Fatalf("expected Goods URL error before request, got %v and %d calls", err, calls)
	}
	client = NewClient("token", WithHTTPClient(transport), customExchange, WithBaseURL(GoodsServer, defaultServers[GoodsServer]))
	if _, err := client.Goods.List(context.Background(), nil); err != nil || calls != 1 {
		t.Fatalf("explicit Goods URL failed: %v", err)
	}
	client = NewClient("token", WithHTTPClient(transport), WithBaseURL(ExchangeServer, defaultServers[ExchangeServer]+"/"))
	if _, err := client.Goods.List(context.Background(), nil); err != nil || calls != 2 {
		t.Fatalf("default Exchange URL failed: %v", err)
	}
}

func TestEntitiesPagination(t *testing.T) {
	client := NewClient("token", WithHTTPClient(&http.Client{
		Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
			page := request.URL.Query().Get("page")
			headers := make(http.Header)
			if page == "1" {
				headers.Set("Pagination-NextPage", "2")
			}
			body := `{"result":{"entities":[{"id":` + page + `}]}}`
			return &http.Response{StatusCode: http.StatusOK, Header: headers, Body: io.NopCloser(strings.NewReader(body)), Request: request}, nil
		}),
	}))
	pages := 0
	err := client.Entities.IterateList(context.Background(), nil, func(*Response) error {
		pages++
		return nil
	})
	if err != nil || pages != 2 {
		t.Fatalf("pages=%d error=%v", pages, err)
	}
	for _, body := range []string{`{"result":42}`, `{"entities":[{}],"result":{}}`} {
		if _, err := collectionItems([]byte(body), "result.entities"); err == nil {
			t.Fatalf("accepted invalid nested collection: %s", body)
		}
	}
}
