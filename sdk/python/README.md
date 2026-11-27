# SmartLombard SDK for Python

Официальный SDK для Python 3.11+ и API SmartLombard. Использует синхронный HTTPX.

## Установка

Пакет пока **не опубликован в PyPI**. Создайте виртуальное окружение и установите пакет из корня этого репозитория:

```bash
python3 -m venv sdk/python/.venv
sdk/python/.venv/bin/python -m pip install ./sdk/python
```

Для разработки из корневого репозитория:

```bash
sdk/python/.venv/bin/python -m pip install -e './sdk/python[test,build]'
```

В Windows используйте `sdk\python\.venv\Scripts\python.exe` вместо `sdk/python/.venv/bin/python`.

## Быстрый старт

```python
import os

from smartlombard_sdk import Client

with Client(access_token=os.environ["SMARTLOMBARD_ACCESS_TOKEN"]) as client:
    ticket = client.pawn_tickets.get(123).result()
    print(ticket)
```


[Руководство](https://github.com/SmartSoft-LLC/sdk/blob/main/docs/python.md) - [Запускаемый пример](https://github.com/SmartSoft-LLC/sdk/blob/main/sdk/python/examples/integration.py)
