package smartlombard

import (
	"context"
	"errors"
	"io"
	"reflect"
	"strings"
)

type uploadReader struct {
	ctx    context.Context
	reader io.Reader
}

func (r uploadReader) Read(data []byte) (int, error) {
	if err := r.ctx.Err(); err != nil {
		return 0, err
	}
	return r.reader.Read(data)
}

// UploadFile sends a file as the multipart "file" field. Its MIME type is
// detected from the content. The default limit is 2 MiB; WithMaxUploadBytes
// can configure the limit for a deployment with a different server limit.
// Additional image parameters are sent as query values, and the filename is
// reduced to a basename before it is written to the request.
// The query must include a supported type and a positive object_id. Client
// files and avatars also require a positive workplace_id. Invalid metadata
// returns an error before the file is read.
func (r *Images) UploadFile(ctx context.Context, filename string, file io.Reader, query Query) (*Response, error) {
	if filename == "" {
		return nil, errors.New("filename is required")
	}
	if file == nil || (reflect.ValueOf(file).Kind() == reflect.Pointer && reflect.ValueOf(file).IsNil()) {
		return nil, errors.New("file reader is required")
	}
	values, err := encodeQuery(query)
	if err != nil {
		return nil, err
	}
	imageType := values.Get("type")
	if imageType != "pawn_good" && imageType != "client_file" && imageType != "client_avatar" {
		return nil, errors.New("unsupported image type")
	}
	if !validPositiveID(query["object_id"], values.Get("object_id")) {
		return nil, errors.New("object_id must be a positive integer")
	}
	if _, present := query["workplace_id"]; present || imageType != "pawn_good" {
		if !validPositiveID(query["workplace_id"], values.Get("workplace_id")) {
			return nil, errors.New("workplace_id must be a positive integer")
		}
	}
	return r.client.do(ctx, "POST", "/image/upload", true, ExchangeServer, true, multipartFile{filename: filename, reader: file}, query)
}

func validPositiveID(raw any, value string) bool {
	item := reflect.ValueOf(raw)
	for item.IsValid() && (item.Kind() == reflect.Pointer || item.Kind() == reflect.Interface) {
		if item.IsNil() {
			return false
		}
		item = item.Elem()
	}
	if !item.IsValid() {
		return false
	}
	switch item.Kind() {
	case reflect.String, reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64,
		reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64,
		reflect.Float32, reflect.Float64:
	default:
		return false
	}
	if value == "" || strings.Trim(value, "0123456789") != "" {
		return false
	}
	return strings.Trim(value, "0") != ""
}
