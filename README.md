# SmartLombard SDK

Официальные SDK для [API SmartLombard](https://docs.api.smartlombard.ru/). Лицензия - [MIT](LICENSE).

| Язык и минимальная версия | Формат пакета | Установка и первый запрос |
|---|---|---|
| PHP 8.4 | Composer | [PHP SDK](sdk/php/README.md) |
| Python 3.11 | Python-пакет с аннотациями типов | [Python SDK](sdk/python/README.md) |
| TypeScript / Node.js 22 | npm, ESM и декларации типов | [TypeScript SDK](sdk/typescript/README.md) |
| Go 1.22 | Go module | [Go SDK](sdk/go/README.md) |

Каждый SDK устанавливается из своего каталога в чистом клоне и реализует
все 85 операций API v1, включая получение токена. Пакеты имеют собственные
зависимости и версии. Обычные тесты выполняются без учётных данных SmartLombard.

[Документация и разработка](docs/README.md)

Готовые примеры выгрузки JSONL, поиска клиента и обработки ошибок:

| Язык | Пример |
|---|---|
| PHP | [examples/basic.php](sdk/php/examples/basic.php) |
| Python | [examples/integration.py](sdk/python/examples/integration.py) |
| TypeScript / Node.js | [examples/integration.mjs](sdk/typescript/examples/integration.mjs) |
| Go | [examples/integration](sdk/go/examples/integration/main.go) |

Примеры принимают `SMARTLOMBARD_ACCESS_TOKEN` или JSON-кеш токена. Как передать
путь к кешу и запустить пример, описано в [руководствах SDK](docs/README.md).
Для тестового стенда задайте `EXCHANGE_URL` с полным HTTPS-путём `/api/exchange/v1`.
Порядок выдачи и сохранения токена описан в [руководстве по проверкам API](docs/live-checks.md#однократная-авторизация).
