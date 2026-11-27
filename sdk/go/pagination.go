package smartlombard

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"reflect"
	"strconv"
	"strings"
)

type pageFetcher func(context.Context, Query) (*Response, error)

// ErrStopIteration ends a paginated traversal without an error.
var ErrStopIteration = errors.New("stop iteration")

func iteratePages(ctx context.Context, initial Query, usesPage bool, collection string, fetch pageFetcher, yield func(*Response) error) error {
	if yield == nil {
		return fmt.Errorf("pagination callback is required")
	}
	query := make(Query, len(initial)+2)
	for key, value := range initial {
		query[key] = value
	}
	limit := 20
	if raw, ok := query["limit"]; ok {
		parsed, err := paginationInteger("limit", raw)
		if err != nil || parsed < 1 || parsed > 100 {
			return fmt.Errorf("invalid pagination limit")
		}
		limit = parsed
	} else {
		query["limit"] = limit
	}
	current := 1
	key := "page"
	if !usesPage {
		key = "offset"
		current = 0
	}
	if raw, ok := query[key]; ok {
		parsed, err := paginationInteger(key, raw)
		if err != nil || parsed < 0 || (usesPage && parsed < 1) {
			return fmt.Errorf("invalid pagination %s", key)
		}
		current = parsed
	} else {
		query[key] = current
	}
	var previousPage []map[string]any
	requests := 0
	for {
		if err := ctx.Err(); err != nil {
			return err
		}
		if requests >= 10_000 {
			return fmt.Errorf("pagination exceeded the 10,000-page safety limit")
		}
		requests++
		query[key] = current
		response, err := fetch(ctx, query)
		if paginationFinished(response, err, usesPage) {
			return nil
		}
		if err != nil {
			return err
		}
		items, err := collectionItems(response.Result, collection)
		if err != nil {
			return err
		}
		count := len(items)
		if count == 0 {
			return nil
		}
		if !usesPage && previousPage != nil && reflect.DeepEqual(previousPage, items) {
			return fmt.Errorf("API repeated an offset page")
		}
		previousPage = items
		if err := yield(response); errors.Is(err, ErrStopIteration) {
			return nil
		} else if err != nil {
			return err
		}
		if usesPage {
			next := ""
			if response.HTTP != nil {
				next = strings.TrimSpace(response.HTTP.Header.Get("Pagination-NextPage"))
			}
			if next == "" {
				return nil
			}
			nextPage, err := parseDecimalPage(next)
			if err != nil || nextPage <= current {
				return fmt.Errorf("invalid Pagination-NextPage %q after page %d", next, current)
			}
			current = nextPage
		} else {
			if count < limit {
				return nil
			}
			if current > int(^uint(0)>>1)-count {
				return fmt.Errorf("pagination offset overflow after %d items", current)
			}
			current += count
		}
	}
}

func paginationFinished(response *Response, err error, usesPage bool) bool {
	if response == nil || response.HTTP == nil {
		return false
	}
	if err == nil {
		return response.HTTP.StatusCode == http.StatusNoContent && len(response.Result) == 0
	}
	var apiError *APIError
	if !errors.As(err, &apiError) {
		return false
	}
	var envelope struct {
		Status   *bool           `json:"status"`
		HTTPCode json.RawMessage `json:"http_code"`
		Error    json.RawMessage `json:"error"`
	}
	if json.Unmarshal(response.Data, &envelope) != nil || envelope.Status == nil || *envelope.Status {
		return false
	}
	if response.HTTP.StatusCode == http.StatusOK && paginationCodeEquals(envelope.HTTPCode, http.StatusNoContent) {
		return true
	}
	if !usesPage || response.HTTP.StatusCode != http.StatusPreconditionFailed || !paginationCodeEquals(envelope.HTTPCode, http.StatusPreconditionFailed) {
		return false
	}
	var validation []struct {
		Field   string `json:"field"`
		Message string `json:"message"`
	}
	return json.Unmarshal(envelope.Error, &validation) == nil && len(validation) == 1 &&
		validation[0].Field == "page" && validation[0].Message == "Значение поля превышает максимальное количество страниц: 0"
}

func paginationCodeEquals(raw json.RawMessage, expected int) bool {
	var number float64
	if json.Unmarshal(raw, &number) == nil {
		return number == float64(expected)
	}
	var text string
	return json.Unmarshal(raw, &text) == nil && text == strconv.Itoa(expected)
}

func paginationInteger(key string, raw any) (int, error) {
	values, err := encodeQuery(Query{key: raw})
	if err != nil {
		return 0, err
	}
	return strconv.Atoi(values.Get(key))
}

func parseDecimalPage(value string) (int, error) {
	if value == "" {
		return 0, fmt.Errorf("empty page number")
	}
	for _, char := range value {
		if char < '0' || char > '9' {
			return 0, fmt.Errorf("page number must contain ASCII decimal digits")
		}
	}
	page, err := strconv.Atoi(value)
	if err != nil || page < 1 {
		return 0, fmt.Errorf("page number must be positive")
	}
	return page, nil
}

// PaginationNextPageHeader is the header used by page-based endpoints.
const PaginationNextPageHeader = "Pagination-NextPage"

func collectionItems(raw json.RawMessage, collection string) ([]map[string]any, error) {
	var result map[string]json.RawMessage
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("decode list response result: %w", err)
	}
	keys := strings.Split(collection, ".")
	var value json.RawMessage
	for index, key := range keys {
		var exists bool
		value, exists = result[key]
		if !exists {
			return nil, fmt.Errorf("list response is missing collection %q", collection)
		}
		if index < len(keys)-1 {
			var nested map[string]json.RawMessage
			if err := json.Unmarshal(value, &nested); err != nil {
				return nil, fmt.Errorf("decode list response collection %q: %w", collection, err)
			}
			result = nested
		}
	}
	var entries []json.RawMessage
	if err := json.Unmarshal(value, &entries); err != nil || entries == nil {
		return nil, fmt.Errorf("list response collection %q is not an array", collection)
	}
	items := make([]map[string]any, 0, len(entries))
	for _, entry := range entries {
		var item map[string]any
		decoder := json.NewDecoder(bytes.NewReader(entry))
		decoder.UseNumber()
		if err := decoder.Decode(&item); err != nil || item == nil {
			return nil, fmt.Errorf("list response collection %q contains a non-object item", collection)
		}
		items = append(items, item)
	}
	return items, nil
}
