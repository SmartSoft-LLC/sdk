from __future__ import annotations

from enum import Enum


class ApiServer(str, Enum):
    EXCHANGE = 'https://online.smartlombard.ru/api/exchange/v1'
    GOODS = 'https://goods.api.smartlombard.ru/api/exchange/v1'
    STATUS = 'https://online.smartlombard.ru'
