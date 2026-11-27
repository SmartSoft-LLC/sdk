# Руководство по Python SDK

[Быстрый старт](../sdk/python/README.md) · [Методы](../sdk/python/docs/endpoints.md)

## Клиент и авторизация

Можно передать существующий `httpx.Client` в `Client(http_client=...)`. При внедрении клиента SDK не закрывает его. Чтобы получить токен через API, используйте `client.authenticate(account_id, secret_key)`; токен сохраняется и передаётся как Bearer. Автоматического обновления токена и повторов запросов нет. Если переопределяете `ApiServer.EXCHANGE` для стенда, передайте в `base_urls` и `ApiServer.GOODS` для запросов товаров.

Храните полученный токен в существующем секретном хранилище и передавайте его SDK при следующем запуске. Получать новый токен при каждом запуске не нужно: API ограничивает частоту авторизации. Формат локального кеша и безопасный способ его создать описаны в [инструкции проверок реального API](live-checks.md):

```python
import json
from pathlib import Path

from smartlombard_sdk import AccessToken, Client

saved = json.loads(Path.home().joinpath(".cache/smartlombard/token.json").read_text())
token = AccessToken(saved["token"], saved.get("expiration_time"))
with Client(access_token=token) as client:
    print(client.pawn_tickets.get(123).result())
```

## Выгрузка, поиск и ошибки

Для договоров используйте `natural_persons.iterate_contracts(client_id)` или `legal_persons.iterate_contracts(client_id)`. Для списка организаций доступен `entities.iterate()`.

Итераторы распознают [серверные ответы пустого списка](../spec/patches/README.md#exchange-readjson). Заголовок с некорректным номером следующей страницы вызывает `PaginationError`. Если обход требует более 10 000 запросов, итератор вызывает `PaginationError` до следующего запроса.

`iterate()` подгружает следующую страницу только при продолжении цикла. Для залоговых билетов и клиентов он следует заголовку `Pagination-NextPage`; для товаров увеличивает `offset` по числу полученных записей. Запросы передаются как фильтры, включая размер страницы:

```python
import json
import os

from smartlombard_sdk import Client

with Client(access_token=os.environ["SMARTLOMBARD_ACCESS_TOKEN"]) as client:
    with open("tickets.jsonl", "w", encoding="utf-8") as output:
        for ticket in client.pawn_tickets.iterate(query={"limit": 100, "status": "2, 3"}):
            output.write(json.dumps(ticket, ensure_ascii=False) + "\n")

    for person in client.natural_persons.iterate(query={"full_name": "Иванов", "limit": 50}):
        print(person["id"], person.get("phone"))
```

Полный исполняемый пример с командами `export`, `search` и `check-error` находится в [examples/integration.py](../sdk/python/examples/integration.py). Он берёт готовый токен из `SMARTLOMBARD_ACCESS_TOKEN` или JSON-файла из `--token-file`; адрес тестового стенда задаётся через `EXCHANGE_URL`. Для чтения токена и однократной авторизации используйте [tools/check_live_api.py](../tools/check_live_api.py) по [инструкции](live-checks.md). Каждая команда выдерживает паузу между запросами. Экспорт требует `--output` и заменяет выходной JSONL только после успешной выгрузки всех страниц. При сбое прежний файл сохраняется. Проверка ошибки отправляет GET с недопустимой датой фильтра. Команда завершается успешно при HTTP 412 с полем `error`.

Примеры запуска из корня репозитория:

```bash
EXCHANGE_URL="$SMARTLOMBARD_EXCHANGE_URL" \
  sdk/python/.venv/bin/python sdk/python/examples/integration.py \
  --token-file "$HOME/.cache/smartlombard/token.json" search "Иванов"

sdk/python/.venv/bin/python sdk/python/examples/integration.py \
  --token-file "$HOME/.cache/smartlombard/token.json" \
  export --output tickets.jsonl
```

Модели из `smartlombard_sdk.schema_types` дают типы для распространённых объектов (`PawnTicket`, `NaturalPerson`, `Good`) и тел запросов. Это только подсказки редактору: SDK возвращает словари API и сохраняет неизвестные поля. Большие целые ID, записанные через экспоненту, разбираются точно.

Ошибки API сохраняют исходный ответ и его поля, в том числе ошибки проверки полей:

```python
import os

from smartlombard_sdk import ApiException, Client

with Client(access_token=os.environ["SMARTLOMBARD_ACCESS_TOKEN"]) as client:
    try:
        client.natural_persons.create({"name": ""})
    except ApiException as exc:
        print(exc.code, exc.response.result())
        print(exc.response.data.get("error"))
```

Ресурсы и методы перечислены в [справочнике API](../sdk/python/docs/endpoints.md). Для загрузки укажите локальный файл и связанные с ним данные объекта:

```python
client.images.upload_file(
    "photo.png", type="pawn_good", object_id=123,
)
```

Для `client_avatar` и `client_file` также укажите `workplace_id`. Параметры `type`, `object_id` и `workplace_id` отправляются в query, а байты файла - в multipart-поле `file`. Пути и seekable-потоки распознаются по сигнатуре PNG, JPEG, GIF, WebP или PDF; для потоков без seek и других форматов передайте `content_type=` явно. SDK проверяет, можно ли перемотать поток, до чтения сигнатуры. Имя файла можно задать через `filename=`. Seekable-поток отправляется с текущей позиции. После запроса SDK восстанавливает эту позицию.

Тесты используют фиктивный HTTP transport и не обращаются к рабочему API.
