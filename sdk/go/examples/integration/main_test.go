package main

import (
	"context"
	"io"
	"net/http"
	"strings"
	"testing"

	smartlombard "github.com/distemi/smartlombard-sdk-go"
)

type mockTransport func(*http.Request) (*http.Response, error)

func (transport mockTransport) RoundTrip(request *http.Request) (*http.Response, error) {
	return transport(request)
}

func TestCheckReadValidation(t *testing.T) {
	cases := []struct {
		name    string
		status  int
		body    string
		success bool
	}{
		{"validation error", 412, "{\"error\":\"invalid date\"}", true},
		{"unauthorized", 401, "{\"status\":false,\"http_code\":412,\"error\":\"invalid token\"}", false},
		{"server failure", 503, "{\"error\":\"unavailable\"}", false},
		{"application error with HTTP success", 200, "{\"status\":false,\"http_code\":412,\"error\":\"invalid date\"}", false},
		{"missing validation details", 412, "{\"status\":false}", false},
		{"null validation details", 412, "{\"error\":null}", false},
		{"unexpected success", 200, "{\"status\":true}", false},
	}
	for _, test := range cases {
		t.Run(test.name, func(t *testing.T) {
			client := smartlombard.NewClient("fixture-token", smartlombard.WithHTTPClient(&http.Client{
				Transport: mockTransport(func(request *http.Request) (*http.Response, error) {
					if request.URL.Query().Get("open_date_begin") != "not-a-date" {
						t.Fatalf("unexpected validation query: %s", request.URL.RawQuery)
					}
					return &http.Response{
						StatusCode: test.status, Header: make(http.Header),
						Body: io.NopCloser(strings.NewReader(test.body)),
					}, nil
				}),
			}))
			err := checkReadValidation(context.Background(), client)
			if (err == nil) != test.success {
				t.Fatalf("success=%v, error=%v", test.success, err)
			}
		})
	}
}

func TestSearchPeopleHandlesEmptyResponsesAndStopsAfterFirstPage(t *testing.T) {
	cases := []struct {
		name    string
		status  int
		body    string
		success bool
	}{
		{"no content", 204, "", true},
		{"empty list", 200, `{"status":false,"http_code":204}`, true},
		{"empty page", 412, `{"status":false,"http_code":412,"error":[{"field":"page","message":"Значение поля превышает максимальное количество страниц: 0"}]}`, true},
		{"first page", 200, `{"status":true,"result":{"clients_natural_persons":[{"id":1}]}}`, true},
		{"invalid filter", 412, `{"status":false,"http_code":412,"error":[{"field":"full_name","message":"invalid"}]}`, false},
	}
	for _, test := range cases {
		t.Run(test.name, func(t *testing.T) {
			calls := 0
			client := smartlombard.NewClient("fixture-token", smartlombard.WithHTTPClient(&http.Client{
				Transport: mockTransport(func(request *http.Request) (*http.Response, error) {
					calls++
					if request.URL.Query().Get("full_name") != "test" {
						t.Fatalf("unexpected query: %s", request.URL.RawQuery)
					}
					header := make(http.Header)
					header.Set("Pagination-NextPage", "2")
					return &http.Response{StatusCode: test.status, Header: header, Body: io.NopCloser(strings.NewReader(test.body))}, nil
				}),
			}))
			err := searchPeople(context.Background(), client, "test")
			if (err == nil) != test.success || calls != 1 {
				t.Fatalf("error=%v, calls=%d", err, calls)
			}
		})
	}
}
