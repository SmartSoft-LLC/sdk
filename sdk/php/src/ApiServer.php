<?php

declare(strict_types=1);

namespace SmartLombard\Sdk;

enum ApiServer: string
{
    case Exchange = 'https://online.smartlombard.ru/api/exchange/v1';
    case Goods = 'https://goods.api.smartlombard.ru/api/exchange/v1';
    case Status = 'https://online.smartlombard.ru';
}
