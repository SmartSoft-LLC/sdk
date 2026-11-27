# Контракт API

- `upstream.json` - исходный снимок OpenAPI SmartLombard, версия документа 0.4.0, обновлён 26 ноября 2026 года из [публичной спецификации](https://docs.api.smartlombard.ru/downloads/smartlombard-api-v1.json).
- `operations.json` - сопоставление операций эффективного контракта категориям и действиям SDK. Основные поля: `method`, `path`, `category`, `action`. Поле `query_argument` сохраняет отдельный аргумент метода при переносе параметра из пути в query.

Генераторы и контрактные тесты применяют [поправки Exchange и Goods](patches/README.md) к локальному снимку. Команда `python3 tools/generate/contract.py` выводит эффективный OpenAPI в stdout. При обновлении опубликованной спецификации удаляйте поправки, которые уже вошли в новый снимок.

Исходный снимок не исправляется под особенности конкретного языка. Подтверждённые уточнения оформляются отдельно в [spec/patches/](patches/README.md), с объяснением причины и тестами. Для загрузки изображений описана бинарная multipart-часть `file`, подтверждённая обработчиком сервера. Явные файловые методы SDK реализуют это уточнение отдельно; старые методы сохраняют интерфейс исходной спецификации.

Проверки с настоящим сервером запускаются отдельно и не входят в обычный CI: [живые проверки API](../docs/live-checks.md).

После изменения контракта выполняются проверки всех реализованных SDK. Доступны проверки генерации и тесты каждого SDK:

```bash
python3 -m unittest discover -s tools/tests -v
python3 tools/generate/php.py
python3 tools/generate/php.py --check
python3 tools/generate/python.py --check
python3 tools/generate/typescript.py --check
python3 tools/generate/go.py --check
composer --working-dir=sdk/php test
sdk/python/.venv/bin/python -m pytest sdk/python/tests
npm --prefix sdk/typescript test
go -C sdk/go test ./...
```
