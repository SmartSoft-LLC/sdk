package smartlombard

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
)

func (c *Client) authenticate(ctx context.Context, body any, query Query) (*Response, error) {
	response, err := c.do(ctx, http.MethodPost, "/auth/access_token", true, ExchangeServer, false, body, query)
	if err != nil {
		return response, err
	}

	var result struct {
		AccessToken struct {
			Token string          `json:"token"`
			Type  json.RawMessage `json:"token_type"`
		} `json:"access_token"`
	}
	err = json.Unmarshal(response.Result, &result)
	token := result.AccessToken
	var tokenType string
	typeInvalid := len(token.Type) != 0 && (json.Unmarshal(token.Type, &tokenType) != nil || !strings.EqualFold(tokenType, "Bearer"))
	if err != nil || token.Token == "" ||
		strings.ContainsFunc(token.Token, func(c rune) bool { return c <= ' ' || c == 127 }) ||
		typeInvalid {
		return response, &UnexpectedResponseError{Status: response.HTTP.StatusCode, Body: response.Data}
	}

	c.SetAccessToken(token.Token)
	return response, nil
}
