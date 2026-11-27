package smartlombard

import (
	"context"
	"errors"
	"io"
	"math"
	"net/http"
	"strconv"
	"strings"
	"testing"
)

func TestHTTPCodeNumericFormats(t *testing.T) {
	exactHTTPCodeLimit := math.MaxInt
	if strconv.IntSize == 64 {
		const decimal = "9007199254740993"
		exactHTTPCodeLimit, _ = strconv.Atoi(decimal)
	}
	tests := []struct {
		name      string
		code      string
		wantError bool
		wantCode  int
	}{
		{"integer", "412", true, 412},
		{"decimal", "412.0", true, 412},
		{"exponent", "4.12e2", true, 412},
		{"quoted decimal", `" 412.9 "`, true, 412},
		{"quoted signed exponent", `"+4.12e2"`, true, 412},
		{"below threshold", "399.9", false, 0},
		{"quoted fractional value", `".5"`, false, 0},
		{"null", "null", false, 0},
		{"boolean", "true", false, 0},
		{"empty", `""`, false, 0},
		{"invalid string", `"412x"`, false, 0},
		{"infinite string", `"Infinity"`, false, 0},
		{"hex string", `"0x19c"`, false, 0},
		{"overflow exponent", `"1e999"`, false, 0},
		{"large positive", `"1e20"`, true, math.MaxInt},
		{"large exact integer", "9007199254740993", true, exactHTTPCodeLimit},
		{"large negative", `"-1e20"`, false, 0},
	}
	for _, test := range tests {
		t.Run(test.name, func(t *testing.T) {
			client := NewClient("fixture-token", WithHTTPClient(&http.Client{
				Transport: roundTripFunc(func(request *http.Request) (*http.Response, error) {
					body := `{"status":true,"http_code":` + test.code + `,"error":"fixture"}`
					return &http.Response{
						StatusCode: http.StatusOK,
						Header:     make(http.Header),
						Body:       io.NopCloser(strings.NewReader(body)),
						Request:    request,
					}, nil
				}),
			}))
			_, err := client.PawnTickets.List(context.Background(), nil)
			if !test.wantError {
				if err != nil {
					t.Fatalf("unexpected error: %v", err)
				}
				return
			}
			var apiError *APIError
			if !errors.As(err, &apiError) || apiError.Code != test.wantCode {
				t.Fatalf("error=%v, expected API error with code %d", err, test.wantCode)
			}
		})
	}
}
