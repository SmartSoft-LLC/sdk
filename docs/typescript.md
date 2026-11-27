# Руководство по TypeScript SDK

[Быстрый старт](../sdk/typescript/README.md)

## Токен, запуск примеров и ошибки

Получение токена: `await client.authenticate(accountId, secretKey)`. Сохраните `token.token` вместе со сроком действия в своём секретном хранилище и передавайте его в `new Client({ accessToken })` при следующих запусках; API ограничивает частоту получения токенов. Методы категорий асинхронны; параметры пути передаются позиционно, затем передаётся обязательное тело для операций записи, а `query` и `signal` - последним объектом `options`. Модели и query-интерфейсы генерируются из локальной OpenAPI-спецификации. Дополнительные поля ответа сохраняются. Для целочисленных идентификаторов за пределами безопасного диапазона JavaScript передавайте точные десятичные строки. SDK отклоняет небезопасные целые числа в пути, query и JSON-теле, включая вложенные поля. В query и JSON-теле допускаются только конечные числа. Совпадающие имена query после раскрытия вложенных полей вызывают ошибку до HTTP-запроса.

Команды авторизации, выгрузки JSONL, поиска и проверки ошибки API: [`examples/integration.mjs`](../sdk/typescript/examples/integration.mjs). Пример использует `SMARTLOMBARD_ACCESS_TOKEN` или читает файл, указанный в `SMARTLOMBARD_TOKEN_FILE` (по умолчанию `~/.config/smartlombard/token.json`). Для выдачи токена явно передайте `--authenticate`. Следующие команды выполняются из каталога `sdk/typescript` после сборки пакета через `npm ci` и `npm run build`.

```bash
export SMARTLOMBARD_ACCESS_TOKEN='…'
# Optional: custom exchange host or private CA certificate.
export EXCHANGE_URL='https://api.example.test/api/exchange/v1'
export NODE_EXTRA_CA_CERTS='/path/to/private-ca.pem'
node examples/integration.mjs export-tickets > tickets.jsonl
```

Для списков доступна ленивая пагинация через `iterateListPages()`: итератор запрашивает следующую страницу только по мере чтения, передаёт `AbortSignal` из options и останавливается на пустой странице. Для списков с нумерацией страниц он использует `Pagination-NextPage` и считает текущую страницу последней, если заголовка нет. Для offset-списков позиция увеличивается на число полученных записей, неполная страница завершает обход, а повтор одной и той же страницы вызывает ошибку. Итератор также ограничивает проход 10 000 страницами. Для договоров клиентов используйте `iterateContractsPages(clientId, options)`, для списка организаций - `entities.iterateListPages(options)`.

Пустой HTTP 204 и ответ Online с HTTP 200, `status: false` и `http_code: 204` завершают обход. Пустая выборка при пагинации по страницам также может вернуть HTTP 412 с единственной ошибкой поля `page` о нулевом количестве страниц. Остальные ошибки передаются вызывающему коду.

`export-tickets` пишет JSONL и выдерживает паузу 800 мс между страницами. `search-client "Иванов Иван"` ищет клиента по имени. `check-error` отправляет GET с некорректным фильтром `open_date_begin` и завершается успешно при HTTP 412 с полем `error`. Авторизация проверяет возможность записи кеша до HTTP-запроса и использует `<token-file>.lock`. Порядок работы с кешем описан в [проверках API](live-checks.md#однократная-авторизация).

При ошибке валидации смотрите поля ответа API в `ApiException.response.data`. Загрузите изображение или вложение клиента через `images.uploadFile(blob, filename, options)` - этот метод формирует multipart-запрос с двоичным содержимым; старый `images.upload()` оставлен для совместимости с опубликованной сигнатурой исходной OpenAPI.

Для `uploadFile` обязательно передайте `options.query` с `type` и положительным `object_id`. Для `client_file` и `client_avatar` также требуется положительный `workplace_id`. Большие ID можно передавать десятичными строками.

```ts
import { ApiException } from '@distemi/smartlombard-sdk';

try {
  await client.pawnTickets.list({ query: { open_date_begin: 'not-a-date' } });
} catch (error) {
  if (error instanceof ApiException) console.error(error.response.data);
  else throw error;
}
await client.images.uploadFile(fileBlob, 'ticket.png', { query: { type: 'pawn_good', object_id: pawnGoodId } });
await client.images.uploadFile(avatar, 'avatar.jpg', {
  query: { type: 'client_avatar', object_id: naturalPersonId, workplace_id: workplaceId },
});
```

Можно передать собственную реализацию Fetch через `new Client({ fetch })`, переопределить HTTPS-адреса через `baseUrls` или задать тайм-аут `timeoutMs` в миллисекундах. Допустимы положительные конечные значения до 2147483647 включительно, по умолчанию - 30000. Если адрес `ApiServer.Exchange` отличается от публичного, укажите адрес `ApiServer.Goods` для запросов товаров.

Ответ содержит `data`, `result`, `metadata` и исходный Fetch `response` с заголовками и статусом. При отсутствии `result` или пустом ответе HTTP 204 значение `result` равно `null`. Тело `response` уже прочитано SDK. Ошибки API представлены `ApiException`, неверные ответы - `UnexpectedResponseException`; сетевые ошибки Fetch передаются вызывающему коду. Автоматических повторов и обновления токена нет. Крупные целые числа в JSON возвращаются строками, чтобы сохранить точность. Если десятичный сдвиг (показатель экспоненты минус число цифр после точки) превышает 1000, SDK сохраняет исходную экспоненциальную запись строкой вместо разворачивания: например, `1e1001` остаётся строкой `"1e1001"`. Это ограничение защищает от чрезмерного расхода памяти.


[Особенности multipart-контракта](../spec/patches/README.md#image-uploadjson).
