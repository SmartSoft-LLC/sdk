# Руководство по Go SDK

[Быстрый старт](../sdk/go/README.md) · [Методы](../sdk/go/docs/endpoints.md)

## Типизированные ответы и списки

Сырые `Response.Data` и `Response.Result` остаются доступны. Для типизированного чтения результата используйте `DecodeResult`; целочисленные ID представлены как `json.Number`, чтобы не терять точность больших значений:

```go
response, err := client.PawnTickets.List(ctx, (smartlombard.PawnTicketsListQuery{Limit: 50}).ToQuery())
if err != nil { log.Fatal(err) }
result, err := smartlombard.DecodeResult[struct {
	PawnTickets []smartlombard.PawnTicket `json:"pawn_tickets"`
}](response)
if err != nil { log.Fatal(err) }
fmt.Println(len(result.PawnTickets))
```

Для постраничной выгрузки `IterateList` по одному загружает страницы и останавливается при пустой странице или отсутствии `Pagination-NextPage`. Для Goods используется смещение на число полученных записей, а обход завершается также при неполной странице. Повтор страницы Goods и записи, которые не являются объектами, приводят к ошибке. Если для обхода требуется более 10 000 запросов, итератор возвращает ошибку. Верните `ErrStopIteration`, чтобы завершить обход; ошибки HTTP, отмена контекста и некорректный заголовок возвращаются вызывающему коду.

Итераторы распознают [серверные ответы пустого списка](../spec/patches/README.md#exchange-readjson).

```go
err := client.PawnTickets.IterateList(ctx, smartlombard.PawnTicketsListQuery{Limit: 50}.ToQuery(), func(page *smartlombard.Response) error {
	result, err := smartlombard.DecodeResult[struct { PawnTickets []smartlombard.PawnTicket `json:"pawn_tickets"` }](page)
	if err != nil { return err }
	for _, ticket := range result.PawnTickets { fmt.Println(ticket.DocumentNumber) }
	return nil
})
if err != nil { log.Fatal(err) }
```

Для фильтров доступны `PawnTicketsListQuery`, `NaturalPersonsListQuery` и `GoodsListQuery`; каждый имеет метод `ToQuery()`. Поиск физического лица можно выполнить через `client.NaturalPersons.List(ctx, (smartlombard.NaturalPersonsListQuery{Phone: "+79033080944"}).ToQuery())`. Поля ошибки API остаются в ответе:

```go
var apiErr *smartlombard.APIError
if errors.As(err, &apiErr) {
	fmt.Println(string(apiErr.Response.Result))
}
```

Сервер может вернуть ошибки полей в разных форматах; `Response.Data` сохраняет полный конверт для дальнейшего разбора.

`NaturalPersonEdit` создаёт тело для методов `Create` и `Update`. Передавайте указатели, чтобы отличать пропущенные поля от явно заданных пустых строк или нулевых значений; неизвестные поля можно добавить через `AdditionalFields`:

```go
name, lastName, birthday, city, street, house, nationality := "Анна", "Иванова", "18.06.2002", "Москва", "Победы", "25", "Россия"
resident := json.Number("1")
body := (smartlombard.NaturalPersonEdit{
	Name: &name, LastName: &lastName, BirthDate: &birthday,
	RegisteredCity: &city, Street: &street, House: &house,
	Nationality: &nationality, Resident: &resident,
}).ToBody()
response, err := client.NaturalPersons.Create(ctx, body, nil)
if err != nil { log.Fatal(err) }
fmt.Println(string(response.Result))
```

Вложенные документы задаются через `Documents` и `DocumentEdit`. В `DocumentType` передавайте числовой ID типа документа. Для применимых документов укажите `ExpirationDate`. Передайте пустую строку через указатель, чтобы очистить сохранённую дату.

## Запросы и файлы

Для фильтров передавайте `smartlombard.Query`, например `smartlombard.Query{"status": "open", "filter[active]": true}`. Совпадение имён после раскрытия вложенных параметров вызывает ошибку до отправки запроса. Запросы требуют `context.Context`. HTTP-клиент и адреса серверов можно заменить опциями `WithHTTPClient` и `WithBaseURL`. Для запросов товаров с собственным `ExchangeServer` явно укажите `GoodsServer` нужного окружения. `Auth.Authenticate` возвращает ответ авторизации и сохраняет выданный токен в клиенте. Для ранее полученного токена используйте `SetAccessToken`. Тело авторизации можно передать картой или структурой с JSON-полями `account_id` и `secret_key`.

`Response.Result` и `Response.Metadata` содержат JSON. Для загрузки изображения откройте файл и передайте reader в `Images.UploadFile`; helper отправляет его как multipart поле `file`, а остальные параметры - в query:

```go
file, err := os.Open("photo.jpg")
if err != nil { log.Fatal(err) }
defer file.Close()
response, err := client.Images.UploadFile(ctx, "photo.jpg", file, smartlombard.Query{
	"object_id": 123,
	"type": "pawn_good",
})
if err != nil { log.Fatal(err) }
fmt.Println(string(response.Result))
```

Go SDK по умолчанию ограничивает загрузку 2 МиБ по публичному контракту. Если ваш сервер поддерживает более крупные файлы, задайте лимит в байтах через `WithMaxUploadBytes`. Укажите `type` и положительный `object_id`. Для `client_avatar` и `client_file` также нужен положительный `workplace_id`. Сервер возвращает сведения о файле в `Response.Metadata`.
Сгенерированный `Images.Upload` оставлен для совместимости и сам по себе содержимое файла не отправляет.

Список категорий и операций: [endpoints](../sdk/go/docs/endpoints.md). Общий контракт: [спецификация репозитория](../spec/README.md).

Готовые read-only команды для выгрузки билетов в JSONL, поиска клиента и проверки ошибки фильтра: [examples/integration](../sdk/go/examples/integration/main.go). `check-error` запрашивает билеты с некорректной датой и завершается успешно только при HTTP 412 с полем `error`. Из `sdk/go` запустите `go run ./examples/integration help`; команды используют `SMARTLOMBARD_ACCESS_TOKEN` либо `SMARTLOMBARD_TOKEN_FILE` с JSON полями `token` и `expiration_time`. Укажите `EXCHANGE_URL`, чтобы выбрать другой HTTPS хост. Выгрузка делает паузу 800 мс между страницами, чтобы соблюдать лимит запросов API. Тайм-аут 30 секунд применяется к каждому HTTP-запросу. Выгрузку можно остановить через Ctrl+C.
