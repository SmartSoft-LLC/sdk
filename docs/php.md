# Руководство по PHP SDK

[Быстрый старт](../sdk/php/README.md) · [Методы](../sdk/php/docs/endpoints.md)

## Авторизация

Если токена ещё нет, создайте клиент без аргумента `accessToken` и выполните:

```php
$token = $client->authenticate($accountId, $secretKey);
```

Клиент сохранит токен для следующих запросов. Сам токен доступен в `$token->token`, срок действия - в `$token->expirationTime` в формате сервера.

По документации API получать токен можно не чаще одного раза за 20 минут, а у сотрудника может быть только один токен. Храните его между запусками приложения. Для замены токена используйте `$client->setAccessToken($token)`.

## Методы по категориям

```php
$client->pawnTickets()->get(123);
$client->pawnTickets()->goods(123);
$client->naturalPersons()->get(456);
$client->naturalPersons()->contracts(456);
$client->clientDocuments()->list(456);
$client->goods()->list(['offset' => 0, 'limit' => 20]);
$client->integration()->status();
```

| Категория | Доступ через клиент |
|---|---|
| Залоговые билеты | `pawnTickets()` |
| Операции и элементарные операции | `operations()`, `elementaryOperations()` |
| Залоговое имущество | `pawnGoods()` |
| Клиенты - физические и юридические лица | `naturalPersons()`, `legalPersons()` |
| Документы и банковские карты клиентов | `clientDocuments()`, `bankCards()` |
| Товары | `goods()` |
| Кассовые смены | `cash()` |
| Изображения | `images()` - [ограничение загрузки](#загрузка-и-авторизация) |
| Сотрудники, филиалы и юридические лица филиалов | `accounts()`, `workplaces()`, `entities()` |
| Тарифы, категории и места хранения | `tariffs()`, `categories()`, `storages()` |
| Металлы, камни, рекламные каналы и типы документов | `metals()`, `gems()`, `adChannels()`, `documentTypes()` |
| Проверка интеграции | `integration()` |

[Полный список методов и аргументов](../sdk/php/docs/endpoints.md).

Для создания и изменения данных передавайте массив полей из документации API. Порядок аргументов: ID из пути, тело запроса, необязательные параметры запроса.

```php
// $body - поля соответствующего метода из документации API.
$client->naturalPersons()->create($body);
$client->naturalPersons()->update(456, $body);
$client->operations()->createProlongation(123, $body);
```

Имена полей, даты, суммы и статусы сохраняют формат API. Запросы и данные ответов передаются массивами; форму данных описывают PHPDoc-типы в `ApiModels`.

## Ответы и страницы

```php
$response = $client->pawnTickets()->list(['page' => 2, 'limit' => 20]);

$result = $response->result();
$metadata = $response->metadata();
$data = $response->data; // Полный JSON-ответ, включая result и metadata.
$nextPage = $response->httpResponse->getHeaderLine('Pagination-NextPage');
```

Для следующих страниц передавайте `page` и `limit` либо `offset` и `limit` - в зависимости от метода API. Пустой HTTP 204 возвращает пустой массив данных. Большие целые числа сохраняются точно, включая экспоненциальную запись в JSON. Целые числа за пределами диапазона `int` при нормализации возвращаются строками.

## Обработка ошибок

```php
use Psr\Http\Client\ClientExceptionInterface;
use SmartLombard\Sdk\Exception\ApiException;
use SmartLombard\Sdk\Exception\UnexpectedResponseException;

try {
    $response = $client->pawnTickets()->get(123);
} catch (ApiException $e) {
    $details = $e->response->data; // Сообщение API и ошибки полей.
    $httpStatus = $e->response->httpResponse->getStatusCode();
} catch (UnexpectedResponseException $e) {
    // Сервер вернул некорректный JSON или неожиданный ответ авторизации.
} catch (ClientExceptionInterface $e) {
    // Ошибка соединения или таймаут HTTP-клиента.
}
```

`ApiException` возникает при HTTP-коде вне 2xx, `status: false` или `http_code >= 400` в ответе API.

SDK не повторяет запросы и не обновляет токен автоматически. Таймауты задаются в HTTP-клиенте. По документации API лимит составляет 15 запросов за 10 секунд; обработку 429 и повторные попытки определяет приложение.

## Загрузка и авторизация

Composer проверяет наличие `ext-fileinfo`. SDK определяет MIME-тип по содержимому файла.

- **Загрузка файлов:** используйте `images()->uploadFile($path, $fields)`. В `fields` укажите `type` и положительный `object_id`. Для `client_file` и `client_avatar` также обязателен положительный `workplace_id`. ID можно передать десятичной строкой. Файл отправляется multipart-полем `file`, параметры объекта - в query. При ответе HTTP 200 или 201 сообщение доступно через `$response->result()['message']`, метаданные - через `$response->metadata()`. Подтверждённые детали реализации API приведены в [уточнении контракта](../spec/patches/README.md#image-uploadjson).
- **Авторизация отдельных методов:** у `accounts`, `jewelry_gems` и `/status` в OpenAPI не указана авторизация. Соответствующие методы отправляются без Bearer-токена.
- **Проверка с сервером:** тесты используют подставной HTTP-транспорт. Результаты проверки стенда приведены в [отчёте](live-checks.md).


## Примеры и пагинация

`iterateList()` загружает страницу при каждом шаге и возвращает исходные `ApiResponse`. Для `page/limit` следующая страница берётся из заголовка `Pagination-NextPage`; для `offset/limit` смещение увеличивается на число записей в ответе. Итератор останавливается на пустом списке, при отсутствии следующей страницы или, для `offset/limit`, когда размер страницы меньше `limit`. Некорректный ответ, неперемещающийся номер страницы и повтор страницы при обходе по смещению вызывают исключение. Если требуется более 10 000 запросов за обход, итератор выбрасывает `UnexpectedValueException`. Для полной выгрузки пагинация зависит от фактического поведения сервера и фильтров.

Итераторы распознают [серверные ответы пустого списка](../spec/patches/README.md#exchange-readjson). Другие ошибки API передаются вызывающему коду.

Запускаемый пример разделён на команды: без аргументов он печатает справку и не отправляет запросы; `tickets`, `search [имя]` и `check-error` выполняют только чтение. Эти команды требуют уже выданный токен и никогда не запрашивают его автоматически. `authenticate` требует путь к приватному кешу в `SMARTLOMBARD_TOKEN_FILE` или `SMARTLOMBARD_TOKEN_CACHE`. Команда получает токен по `SMARTLOMBARD_ACCOUNT_ID` и `SMARTLOMBARD_SECRET_KEY` и сохраняет его в этот файл. Команда `upload <путь> <object-id> [type] [workplace-id]` загружает файл. Для `client_file` и `client_avatar` обязателен `workplace-id`. `tickets` печатает по одному JSON-объекту на строку и выдерживает паузу 800 мс между страницами. Для тестового сервера укажите `EXCHANGE_URL`.

Пример [`examples/basic.php`](../sdk/php/examples/basic.php) читает готовый токен из `SMARTLOMBARD_ACCESS_TOKEN` или JSON-файла `SMARTLOMBARD_TOKEN_FILE` (`SMARTLOMBARD_TOKEN_CACHE` оставлен как псевдоним). Создайте каталог кеша заранее и храните файл вне репозитория; пример захватывает `<token-file>.lock` до запроса и публикует кеш с правами только для владельца без перезаписи существующего файла. После аварийного завершения проверьте, что процесс выдачи остановлен, прежде чем удалить оставшуюся блокировку. Команда `check-error` делает read-only запрос с некорректной датой открытия и выводит поле `error` из ответа API; ожидаемый HTTP 412 даёт код завершения 0.

## Собственные адреса серверов

SDK выбирает сервер по операции: основной API, API товаров или проверка интеграции. Адреса можно заменить аргументом `baseUrls` конструктора `Client`:

```php
$client = new Client(
    httpClient: $httpClient,
    requestFactory: $factory,
    streamFactory: $factory,
    accessToken: $token,
    baseUrls: [
        'Exchange' => 'https://example.org/api/exchange/v1',
        'Goods' => 'https://goods.example.org/api/exchange/v1',
        'Status' => 'https://example.org',
    ],
);
```

Поддерживаются ключи `Exchange`, `Goods`, `Status` и HTTPS-адреса без логина, пароля, query-параметров и фрагмента. Если `Exchange` отличается от публичного адреса, для запросов товаров явно укажите `Goods` нужного окружения.

## Дополнительные запросы

Для операций, ещё не включённых в SDK, можно использовать относительный путь:

```php
$response = $client->request('GET', '/relative_path', query: ['page' => 1]);
```

Метод использует основной сервер и текущий Bearer-токен. Другой сервер задаётся аргументом `server`, например `ApiServer::Goods` из пространства имён `SmartLombard\Sdk`.

Сетевые исключения PSR-18 передаются приложению без изменений. Ответ HTTP вне 2xx обрабатывается SDK. При использовании Guzzle через `sendRequest()` перенаправления автоматически не выполняются.
