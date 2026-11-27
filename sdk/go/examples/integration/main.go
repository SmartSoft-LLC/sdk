// Command integration demonstrates read-only SmartLombard SDK workflows.
package main

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"os"
	"os/signal"
	"strings"
	"time"

	smartlombard "github.com/distemi/smartlombard-sdk-go"
)

const defaultExchangeURL = "https://online.smartlombard.ru/api/exchange/v1"

type cachedToken struct {
	Token          string `json:"token"`
	ExpirationTime string `json:"expiration_time"`
}

func main() {
	if err := run(os.Args[1:]); err != nil {
		fmt.Fprintln(os.Stderr, "error:", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	if len(args) == 0 || args[0] == "help" || args[0] == "-h" || args[0] == "--help" {
		printHelp()
		return nil
	}
	token, err := loadToken()
	if err != nil {
		return err
	}
	baseURL, err := exchangeURL()
	if err != nil {
		return err
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt)
	defer stop()
	client := smartlombard.NewClient(token,
		smartlombard.WithBaseURL(smartlombard.ExchangeServer, baseURL),
		smartlombard.WithHTTPClient(&http.Client{Timeout: 30 * time.Second}),
	)

	switch args[0] {
	case "export":
		if len(args) != 1 {
			return errors.New("export takes no arguments")
		}
		return exportTickets(ctx, client)
	case "search":
		if len(args) < 2 {
			return errors.New("search requires a person's name")
		}
		return searchPeople(ctx, client, strings.Join(args[1:], " "))
	case "check-error":
		if len(args) != 1 {
			return errors.New("check-error takes no arguments")
		}
		return checkReadValidation(ctx, client)
	default:
		printHelp()
		return fmt.Errorf("unknown command %q", args[0])
	}
}

func loadToken() (string, error) {
	if token := strings.TrimSpace(os.Getenv("SMARTLOMBARD_ACCESS_TOKEN")); token != "" {
		return token, nil
	}
	path := strings.TrimSpace(os.Getenv("SMARTLOMBARD_TOKEN_FILE"))
	if path == "" {
		return "", errors.New("set SMARTLOMBARD_ACCESS_TOKEN or SMARTLOMBARD_TOKEN_FILE")
	}
	content, err := os.ReadFile(path)
	if err != nil {
		return "", fmt.Errorf("read token file: %w", err)
	}
	var stored cachedToken
	if err := json.Unmarshal(content, &stored); err != nil {
		return "", fmt.Errorf("decode token file: %w", err)
	}
	if strings.TrimSpace(stored.Token) == "" {
		return "", errors.New("token file has no token field")
	}
	return stored.Token, nil
}

func exchangeURL() (string, error) {
	configured := strings.TrimSpace(os.Getenv("EXCHANGE_URL"))
	if configured == "" {
		return defaultExchangeURL, nil
	}
	parsed, err := url.Parse(configured)
	if err != nil || parsed.Scheme != "https" || parsed.Host == "" || parsed.User != nil || parsed.RawQuery != "" || parsed.Fragment != "" {
		return "", errors.New("EXCHANGE_URL must be an HTTPS base URL without credentials, query, or fragment")
	}
	return strings.TrimRight(configured, "/"), nil
}

func exportTickets(ctx context.Context, client *smartlombard.Client) error {
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetEscapeHTML(false)
	return client.PawnTickets.IterateList(ctx, (smartlombard.PawnTicketsListQuery{Limit: 100}).ToQuery(), func(page *smartlombard.Response) error {
		result, err := smartlombard.DecodeResult[struct {
			PawnTickets []json.RawMessage `json:"pawn_tickets"`
		}](page)
		if err != nil {
			return err
		}
		for _, ticket := range result.PawnTickets {
			if err := encoder.Encode(ticket); err != nil {
				return err
			}
		}
		if page.HTTP != nil && page.HTTP.Header.Get(smartlombard.PaginationNextPageHeader) != "" {
			timer := time.NewTimer(800 * time.Millisecond)
			select {
			case <-ctx.Done():
				timer.Stop()
				return ctx.Err()
			case <-timer.C:
			}
		}
		return nil
	})
}

func searchPeople(ctx context.Context, client *smartlombard.Client, name string) error {
	encoder := json.NewEncoder(os.Stdout)
	encoder.SetEscapeHTML(false)
	return client.NaturalPersons.IterateList(ctx, (smartlombard.NaturalPersonsListQuery{FullName: name, Limit: 100}).ToQuery(), func(response *smartlombard.Response) error {
		result, err := smartlombard.DecodeResult[struct {
			People []smartlombard.NaturalPerson `json:"clients_natural_persons"`
		}](response)
		if err != nil {
			return err
		}
		for _, person := range result.People {
			if err := encoder.Encode(person); err != nil {
				return err
			}
		}
		return smartlombard.ErrStopIteration
	})
}

func checkReadValidation(ctx context.Context, client *smartlombard.Client) error {
	_, err := client.PawnTickets.List(ctx, smartlombard.Query{"open_date_begin": "not-a-date", "limit": 1})
	if err == nil {
		return errors.New("server unexpectedly accepted the invalid open_date_begin filter")
	}
	var apiErr *smartlombard.APIError
	if !errors.As(err, &apiErr) || apiErr.Response.HTTP.StatusCode != http.StatusPreconditionFailed {
		return err
	}
	var envelope struct {
		Error json.RawMessage `json:"error"`
	}
	if err := json.Unmarshal(apiErr.Response.Data, &envelope); err != nil {
		return fmt.Errorf("decode API error envelope: %w", err)
	}
	if len(envelope.Error) == 0 || string(envelope.Error) == "null" {
		return errors.New("API error response has no validation error")
	}
	fmt.Fprintln(os.Stderr, "API rejected the read-only invalid date filter (HTTP 412)")
	return json.NewEncoder(os.Stdout).Encode(struct {
		Error json.RawMessage `json:"error"`
	}{Error: envelope.Error})
}

func printHelp() {
	fmt.Println(`Read-only SmartLombard SDK integration examples

Usage:
  go run ./examples/integration export
  go run ./examples/integration search <full name>
  go run ./examples/integration check-error

Authentication uses SMARTLOMBARD_ACCESS_TOKEN or SMARTLOMBARD_TOKEN_FILE (JSON with token and optional expiration_time).
EXCHANGE_URL defaults to the official exchange API and can select another HTTPS host.`)
}
