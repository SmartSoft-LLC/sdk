package smartlombard

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"mime"
	"mime/multipart"
	"net/http"
	"net/textproto"
	"net/url"
	"path"
	"reflect"
	"regexp"
	"strconv"
	"strings"
	"sync"
)

// ApiServer identifies one of the API hosts.
type ApiServer string

const (
	ExchangeServer ApiServer = "exchange"
	GoodsServer    ApiServer = "goods"
	StatusServer   ApiServer = "status"
)

var defaultServers = map[ApiServer]string{
	ExchangeServer: "https://online.smartlombard.ru/api/exchange/v1",
	GoodsServer:    "https://goods.api.smartlombard.ru/api/exchange/v1",
	StatusServer:   "https://online.smartlombard.ru",
}

// Query is a set of query values. Nested API filters can use bracketed keys,
// for example Query{"filter[active]": true}. Pointer values are dereferenced; nil is omitted.
type Query map[string]any

// Response holds the API envelope and original HTTP response.
type Response struct {
	Data     json.RawMessage
	Result   json.RawMessage
	Metadata json.RawMessage
	HTTP     *http.Response
}

// APIError describes an error returned by the API or HTTP server.
type APIError struct {
	Code     int
	Message  string
	Response *Response
}

func (e *APIError) Error() string {
	if e.Message != "" {
		return fmt.Sprintf("SmartLombard API error (%d): %s", e.Code, e.Message)
	}
	return fmt.Sprintf("SmartLombard API error (%d)", e.Code)
}

// UnexpectedResponseError indicates a malformed or non-object JSON response.
type UnexpectedResponseError struct {
	Status   int
	Body     []byte
	Previous error
}

func (e *UnexpectedResponseError) Error() string {
	if e.Previous != nil {
		return fmt.Sprintf("unexpected SmartLombard response (HTTP %d): %v", e.Status, e.Previous)
	}
	return fmt.Sprintf("unexpected SmartLombard response (HTTP %d)", e.Status)
}
func (e *UnexpectedResponseError) Unwrap() error { return e.Previous }

// Client accesses SmartLombard API resources.
type Client struct {
	HTTPClient *http.Client
	// Token holds the bearer token. Use SetAccessToken to update it while requests are active.
	Token   string
	Servers map[ApiServer]string
	Resources
	tokenMu         sync.RWMutex
	goodsConfigured bool
	maxUploadBytes  int64
}

// Option configures a Client.
type Option func(*Client)

// WithHTTPClient sets a custom HTTP client.
func WithHTTPClient(client *http.Client) Option {
	return func(c *Client) {
		if client != nil {
			c.HTTPClient = client
		}
	}
}

// WithMaxUploadBytes sets the positive byte limit for uploads. The default is 2 MiB.
// Invalid limits cause uploads to return an error before reading the file.
func WithMaxUploadBytes(limit int64) Option {
	return func(c *Client) { c.maxUploadBytes = limit }
}

// WithBaseURL overrides an API server URL.
func WithBaseURL(server ApiServer, baseURL string) Option {
	return func(c *Client) {
		c.Servers[server] = baseURL
		if server == GoodsServer {
			c.goodsConfigured = true
		}
	}
}

// NewClient creates a client using the provided bearer token.
func NewClient(token string, options ...Option) *Client {
	c := &Client{HTTPClient: http.DefaultClient, Token: token, Servers: map[ApiServer]string{}, maxUploadBytes: maxImageUploadBytes}
	for server, base := range defaultServers {
		c.Servers[server] = base
	}
	for _, option := range options {
		option(c)
	}
	c.Resources = *newResources(c)
	return c
}

// SetAccessToken changes the bearer token used by authenticated operations.
func (c *Client) SetAccessToken(token string) {
	c.tokenMu.Lock()
	c.Token = token
	c.tokenMu.Unlock()
}

func (c *Client) accessToken() string {
	c.tokenMu.RLock()
	defer c.tokenMu.RUnlock()
	return c.Token
}

func (c *Client) do(ctx context.Context, method, route string, hasBody bool, server ApiServer, authenticated bool, args ...any) (*Response, error) {
	base, ok := c.Servers[server]
	if !ok {
		return nil, fmt.Errorf("unknown SmartLombard API server %q", server)
	}
	baseURL, err := url.Parse(base)
	if err != nil || baseURL.Scheme != "https" || baseURL.Host == "" || baseURL.User != nil || baseURL.RawQuery != "" || baseURL.Fragment != "" {
		return nil, fmt.Errorf("invalid HTTPS base URL for %s", server)
	}
	badSegment := false
	for _, segment := range strings.Split(route, "/") {
		if segment == "." || segment == ".." {
			badSegment = true
			break
		}
	}
	if !strings.HasPrefix(route, "/") || strings.HasPrefix(route, "//") || strings.ContainsAny(route, "?#\\") || badSegment {
		return nil, fmt.Errorf("invalid API path %q", route)
	}
	if server == GoodsServer && authenticated && !c.goodsConfigured &&
		strings.TrimRight(c.Servers[ExchangeServer], "/") != defaultServers[ExchangeServer] &&
		strings.TrimRight(base, "/") == defaultServers[GoodsServer] {
		return nil, errors.New("configure a Goods URL for the selected Exchange environment")
	}
	token := c.accessToken()
	if authenticated && token == "" {
		return nil, errors.New("access token is required")
	}
	var body io.Reader
	contentType := ""
	var query Query
	if len(args) > 0 {
		query, _ = args[len(args)-1].(Query)
	}
	values, err := encodeQuery(query)
	if err != nil {
		return nil, err
	}
	if hasBody {
		if len(args) == 0 {
			return nil, errors.New("request body is required")
		}
		if route == "/auth/access_token" {
			var buffer bytes.Buffer
			contentType, err = writeAuthMultipart(&buffer, args[0])
			if err != nil {
				return nil, err
			}
			body = &buffer
		} else if file, ok := args[0].(multipartFile); ok {
			if c.maxUploadBytes <= 0 || c.maxUploadBytes == math.MaxInt64 {
				return nil, errors.New("upload limit must be positive and less than MaxInt64")
			}
			fileBytes, err := io.ReadAll(io.LimitReader(uploadReader{ctx: ctx, reader: file.reader}, c.maxUploadBytes+1))
			if err != nil {
				return nil, fmt.Errorf("read image upload: %w", err)
			}
			if int64(len(fileBytes)) > c.maxUploadBytes {
				return nil, fmt.Errorf("image upload exceeds %d bytes", c.maxUploadBytes)
			}
			var buffer bytes.Buffer
			// bytes.Buffer writes cannot fail, and multipart headers are constructed here.
			contentType, _ = writeFileMultipart(&buffer, file.fileName(), fileBytes)
			body = &buffer
		} else {
			encoded, err := json.Marshal(args[0])
			if err != nil {
				return nil, err
			}
			body, contentType = bytes.NewReader(encoded), "application/json"
		}
	}
	basePath := strings.TrimRight(baseURL.EscapedPath(), "/")
	baseURL.RawPath = basePath + route
	decodedPath, err := url.PathUnescape(baseURL.RawPath)
	if err != nil {
		return nil, fmt.Errorf("invalid API path: %w", err)
	}
	baseURL.Path = decodedPath
	baseURL.RawQuery = strings.ReplaceAll(values.Encode(), "+", "%20")
	req, err := http.NewRequestWithContext(ctx, method, baseURL.String(), body)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", "application/json")
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	if authenticated {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	httpClient := c.HTTPClient
	if httpClient == nil {
		httpClient = http.DefaultClient
	}
	// Используем копию, чтобы сохранить настройки клиента вызывающего кода.
	requestClient := *httpClient
	requestClient.CheckRedirect = func(*http.Request, []*http.Request) error {
		return http.ErrUseLastResponse
	}
	response, err := requestClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer response.Body.Close()
	responseBody, err := io.ReadAll(response.Body)
	if err != nil {
		return nil, err
	}
	result := &Response{HTTP: response}
	if len(responseBody) == 0 && response.StatusCode == http.StatusNoContent {
		result.Data, result.Metadata = json.RawMessage(`{}`), json.RawMessage(`{}`)
		return result, nil
	}
	var envelope map[string]json.RawMessage
	if err := json.Unmarshal(responseBody, &envelope); err != nil || envelope == nil {
		return result, &UnexpectedResponseError{Status: response.StatusCode, Body: responseBody, Previous: err}
	}
	result.Data = append(json.RawMessage(nil), responseBody...)
	result.Result = envelope["result"]
	result.Metadata = envelope["metadata"]
	if len(result.Metadata) == 0 {
		result.Metadata = json.RawMessage(`{}`)
	}
	apiCode := numericHTTPCode(envelope["http_code"])
	var status any
	if raw := envelope["status"]; len(raw) > 0 {
		_ = json.Unmarshal(raw, &status)
	}
	failed := response.StatusCode < 200 || response.StatusCode >= 300 || status == false || apiCode >= 400
	if failed {
		code := apiCode
		if code < 400 {
			code = response.StatusCode
		}
		message := ""
		for _, key := range []string{"message", "error"} {
			if raw := envelope[key]; len(raw) > 0 {
				_ = json.Unmarshal(raw, &message)
				if message != "" {
					break
				}
			}
		}
		return result, &APIError{Code: code, Message: message, Response: result}
	}
	return result, nil
}

var decimalHTTPCode = regexp.MustCompile(`^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$`)

// numericHTTPCode accepts JSON numbers and numeric strings, truncating decimals toward zero.
func numericHTTPCode(raw json.RawMessage) int {
	var value string
	if err := json.Unmarshal(raw, &value); err != nil {
		var number json.Number
		if json.Unmarshal(raw, &number) != nil {
			return 0
		}
		value = number.String()
	}
	value = strings.TrimSpace(value)
	if !decimalHTTPCode.MatchString(value) {
		return 0
	}
	if integer, err := strconv.Atoi(value); err == nil {
		return integer
	}
	number, err := strconv.ParseFloat(value, 64)
	if err != nil || math.IsNaN(number) || math.IsInf(number, 0) {
		return 0
	}
	limit := math.Ldexp(1, strconv.IntSize-1)
	if number >= limit {
		return math.MaxInt
	}
	if number < -limit {
		return math.MinInt
	}
	return int(number)
}

// writeAuthMultipart writes the authentication form with a random boundary.
func writeAuthMultipart(output io.Writer, body any) (string, error) {
	fields, ok := body.(map[string]any)
	if !ok {
		data, err := json.Marshal(body)
		if err != nil {
			return "", fmt.Errorf("encode authentication body: %w", err)
		}
		decoder := json.NewDecoder(bytes.NewReader(data))
		decoder.UseNumber()
		if err := decoder.Decode(&fields); err != nil || fields == nil {
			return "", errors.New("authentication body must be a JSON object")
		}
	}
	values, err := encodeQuery(Query{"account_id": fields["account_id"]})
	if err != nil || !validPositiveID(fields["account_id"], values.Get("account_id")) {
		return "", errors.New("account_id must be a positive integer")
	}
	secretValue := reflect.ValueOf(fields["secret_key"])
	if !secretValue.IsValid() || secretValue.Kind() != reflect.String || secretValue.String() == "" {
		return "", errors.New("secret_key must be a non-empty string")
	}
	secret := secretValue.String()
	writer := multipart.NewWriter(output)
	// Префикс сохраняет совместимость контракта; случайная часть исключает предсказуемый разделитель.
	_ = writer.SetBoundary("smartlombard-" + writer.Boundary()[:48])
	for _, field := range [][2]string{{"account_id", values.Get("account_id")}, {"secret_key", secret}} {
		if err := writer.WriteField(field[0], field[1]); err != nil {
			return "", err
		}
	}
	if err := writer.Close(); err != nil {
		return "", err
	}
	return writer.FormDataContentType(), nil
}

func writeFileMultipart(output io.Writer, filename string, data []byte) (string, error) {
	form := multipart.NewWriter(output)
	header := make(textproto.MIMEHeader)
	header.Set("Content-Disposition", mime.FormatMediaType("form-data", map[string]string{"name": "file", "filename": filename}))
	header.Set("Content-Type", http.DetectContentType(data))
	part, err := form.CreatePart(header)
	if err != nil {
		return "", err
	}
	if _, err := part.Write(data); err != nil {
		return "", err
	}
	if err := form.Close(); err != nil {
		return "", err
	}
	return form.FormDataContentType(), nil
}

type multipartFile struct {
	filename string
	reader   io.Reader
}

const maxImageUploadBytes = 2 * 1024 * 1024

// fileName returns a safe basename for a multipart filename.
func (f multipartFile) fileName() string {
	name := path.Base(strings.ReplaceAll(f.filename, "\\", "/"))
	if name == "." || name == "/" || name == "" {
		return "upload"
	}
	return name
}

func pathEscape(value string) string { return url.PathEscape(value) }

func encodeQuery(query Query) (url.Values, error) {
	values := url.Values{}
	active := make(map[queryReference]struct{})
	for key, value := range query {
		if err := addQuery(values, key, reflect.ValueOf(value), active); err != nil {
			return nil, err
		}
	}
	return values, nil
}

type queryReference struct {
	typ    reflect.Type
	ptr    uintptr
	length int
}

func queryReferenceOf(item reflect.Value) queryReference {
	reference := queryReference{typ: item.Type(), ptr: item.Pointer()}
	if item.Kind() == reflect.Slice {
		reference.length = item.Len()
	}
	return reference
}

func setQueryValue(values url.Values, key, value string) error {
	if values.Has(key) {
		return fmt.Errorf("duplicate query parameter %q", key)
	}
	values.Set(key, value)
	return nil
}

func addQuery(values url.Values, prefix string, item reflect.Value, active map[queryReference]struct{}) error {
	var formatter fmt.Stringer
	for item.IsValid() {
		switch item.Kind() {
		case reflect.Interface:
			item = item.Elem()
			continue
		case reflect.Pointer, reflect.Map, reflect.Slice:
			if item.IsNil() {
				return nil
			}
			reference := queryReferenceOf(item)
			if _, seen := active[reference]; seen {
				return fmt.Errorf("query parameter %q contains a cycle", prefix)
			}
			// Отслеживаем только текущую ветку, чтобы допускать повторное использование значения.
			active[reference] = struct{}{}
			defer delete(active, reference)
		}
		if item.Kind() != reflect.Pointer {
			break
		}
		if formatter == nil {
			formatter, _ = item.Interface().(fmt.Stringer)
		}
		item = item.Elem()
	}
	if !item.IsValid() {
		return nil
	}

	switch item.Kind() {
	case reflect.Bool:
		if item.Bool() {
			return setQueryValue(values, prefix, "1")
		}
		return setQueryValue(values, prefix, "0")
	case reflect.Map:
		if item.Type().Key().Kind() == reflect.String {
			entries := item.MapRange()
			for entries.Next() {
				if err := addQuery(values, prefix+"["+entries.Key().String()+"]", entries.Value(), active); err != nil {
					return err
				}
			}
			return nil
		}
	case reflect.Array, reflect.Slice:
		for index := 0; index < item.Len(); index++ {
			if err := addQuery(values, prefix+"["+strconv.Itoa(index)+"]", item.Index(index), active); err != nil {
				return err
			}
		}
		return nil
	case reflect.Float32, reflect.Float64:
		if math.IsNaN(item.Float()) || math.IsInf(item.Float(), 0) {
			return fmt.Errorf("query parameter %q must be a finite number", prefix)
		}
	}

	if formatter != nil {
		return setQueryValue(values, prefix, formatter.String())
	}
	if (item.Kind() == reflect.Map || item.Kind() == reflect.Struct) &&
		hasFormattingCycle(item, make(map[queryReference]struct{})) {
		return fmt.Errorf("query parameter %q contains a cycle", prefix)
	}
	return setQueryValue(values, prefix, fmt.Sprint(item.Interface()))
}

// Сохраняем прежний строковый формат составных значений после проверки циклов.
func hasFormattingCycle(item reflect.Value, active map[queryReference]struct{}) bool {
	switch item.Kind() {
	case reflect.Interface:
		return hasFormattingCycle(item.Elem(), active)
	case reflect.Pointer, reflect.Map, reflect.Slice:
		if item.IsNil() {
			return false
		}
		reference := queryReferenceOf(item)
		if _, seen := active[reference]; seen {
			return true
		}
		active[reference] = struct{}{}
		defer delete(active, reference)
	}
	switch item.Kind() {
	case reflect.Pointer:
		return hasFormattingCycle(item.Elem(), active)
	case reflect.Map:
		entries := item.MapRange()
		for entries.Next() {
			if hasFormattingCycle(entries.Key(), active) || hasFormattingCycle(entries.Value(), active) {
				return true
			}
		}
	case reflect.Array, reflect.Slice:
		for i := 0; i < item.Len(); i++ {
			if hasFormattingCycle(item.Index(i), active) {
				return true
			}
		}
	case reflect.Struct:
		for i := 0; i < item.NumField(); i++ {
			if hasFormattingCycle(item.Field(i), active) {
				return true
			}
		}
	}
	return false
}
