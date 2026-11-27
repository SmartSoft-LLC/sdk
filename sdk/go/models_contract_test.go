package smartlombard

import (
	"encoding/json"
	"reflect"
	"strings"
	"testing"
)

func TestTypedQueries(t *testing.T) {
	tickets := PawnTicketsListQuery{
		Page: 1, Limit: 2, OpenDateBegin: "a", OpenDateEnd: "b", CloseDateBegin: "c", CloseDateEnd: "d",
		EndDateBegin: "e", EndDateEnd: "f", Status: "open", WorkplaceID: json.Number("9007199254740993"),
		Clients: "client", PawnChainID: json.Number("2"), DocumentNumber: "doc",
		UpdatedAtBegin: "2026-01-01 00:00:00", UpdatedAtEnd: "2026-01-31 23:59:59",
		OpenTimeBegin: "01:00", OpenTimeEnd: "02:00", CloseTimeBegin: "03:00", CloseTimeEnd: "04:00",
		EndTimeBegin: "05:00", EndTimeEnd: "06:00",
	}
	people := NaturalPersonsListQuery{1, 2, "name", "phone", "inn", "card"}
	goods := GoodsListQuery{1, 2, "3", "4", "5", "1", "1", "open"}
	for name, test := range map[string]struct {
		got   Query
		count int
	}{
		"tickets": {tickets.ToQuery(), 21}, "people": {people.ToQuery(), 6}, "goods": {goods.ToQuery(), 8},
	} {
		if len(test.got) != test.count {
			t.Errorf("%s: got %v", name, test.got)
		}
	}
	if (PawnTicketsListQuery{}).ToQuery()["page"] != nil || len((NaturalPersonsListQuery{}).ToQuery()) != 0 || len((GoodsListQuery{}).ToQuery()) != 0 {
		t.Fatal("empty query should be empty")
	}
	if tickets.ToQuery()["workplace_id"] != json.Number("9007199254740993") {
		t.Fatal("identifier precision changed")
	}
	for name, want := range map[string]string{
		"updated_at_begin": "2026-01-01 00:00:00", "updated_at_end": "2026-01-31 23:59:59",
		"open_time_begin": "01:00", "open_time_end": "02:00", "close_time_begin": "03:00",
		"close_time_end": "04:00", "end_time_begin": "05:00", "end_time_end": "06:00",
	} {
		if got := tickets.ToQuery()[name]; got != want {
			t.Errorf("%s: got %v, want %s", name, got, want)
		}
	}
}

func TestEditBodiesContainAllProvidedFields(t *testing.T) {
	for _, input := range []any{&DocumentEdit{}, &NaturalPersonEdit{}} {
		value := reflect.ValueOf(input).Elem()
		for i := 0; i < value.NumField(); i++ {
			field := value.Field(i)
			switch field.Kind() {
			case reflect.Ptr:
				field.Set(reflect.New(field.Type().Elem()))
				if field.Elem().Kind() == reflect.String {
					field.Elem().SetString("123")
				}
				if field.Elem().Kind() == reflect.Slice {
					field.Elem().Set(reflect.MakeSlice(field.Elem().Type(), 0, 0))
				}
			case reflect.Map:
				field.Set(reflect.ValueOf(map[string]any{"additional": "kept"}))
			}
		}
		body := reflect.ValueOf(input).MethodByName("ToBody").Call(nil)[0].Interface().(map[string]any)
		for i := 0; i < value.NumField(); i++ {
			tag := strings.Split(value.Type().Field(i).Tag.Get("json"), ",")[0]
			if tag == "-" {
				tag = "additional"
			}
			if _, ok := body[tag]; !ok {
				t.Errorf("%T missing %s", input, tag)
			}
		}
	}
	if _, err := DecodeResult[map[string]any](nil); err == nil {
		t.Fatal("nil result accepted")
	}
	if _, err := DecodeResult[map[string]any](&Response{Result: json.RawMessage(`{`)}); err == nil {
		t.Fatal("malformed result accepted")
	}
}

func TestCorrectedModelsPreserveServerValues(t *testing.T) {
	for _, amount := range []string{`"123.40"`, `123.40`} {
		response := &Response{Result: json.RawMessage(`{"loan_amount":` + amount + `}`)}
		ticket, err := DecodeResult[PawnTicket](response)
		if err != nil || ticket.LoanAmount == nil || ticket.LoanAmount.String() != "123.40" {
			t.Fatalf("decode loan amount %s: ticket=%+v, error=%v", amount, ticket, err)
		}
	}
	response := &Response{Result: json.RawMessage(`{"status_time":"14:51:36"}`)}
	good, err := DecodeResult[Good](response)
	if err != nil || good.StatusTime == nil || *good.StatusTime != "14:51:36" {
		t.Fatalf("decode status time: good=%+v, error=%v", good, err)
	}
	expiration := "31.12.2030"
	documents := []DocumentEdit{{ExpirationDate: &expiration}}
	person := NaturalPersonEdit{Documents: &documents}
	body, err := json.Marshal(person.ToBody())
	if err != nil {
		t.Fatal(err)
	}
	if string(body) != `{"documents":[{"expiration_date":"31.12.2030"}]}` {
		t.Fatalf("document expiration missing: %s", body)
	}
}

func TestCorrectedModelsPreservePhotosAndComputerExtras(t *testing.T) {
	response := &Response{Result: json.RawMessage(`{"photo_links":{"preview":"https://example.test/preview","full_size":"https://example.test/full"}}`)}
	person, err := DecodeResult[NaturalPerson](response)
	if err != nil {
		t.Fatal(err)
	}
	var photos map[string]string
	if err := json.Unmarshal(person.PhotoLinks, &photos); err != nil || photos["preview"] != "https://example.test/preview" || photos["full_size"] != "https://example.test/full" {
		t.Fatalf("photos %s, error %v", person.PhotoLinks, err)
	}
	response.Result = json.RawMessage(`{"pc_component_extra":{"brand":"Example"}}`)
	good, err := DecodeResult[Good](response)
	if err != nil {
		t.Fatal(err)
	}
	var brand string
	if err := json.Unmarshal(good.PcComponentExtra["brand"], &brand); err != nil || brand != "Example" {
		t.Fatalf("computer extras %v, error %v", good.PcComponentExtra, err)
	}
}
