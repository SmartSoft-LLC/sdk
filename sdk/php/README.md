# SmartLombard SDK для PHP

Официальный SDK для [API SmartLombard v1](https://docs.api.smartlombard.ru/). Работа с залогами, клиентами, имуществом, товарами и кассой через 22 класса категорий.

**PHP 8.4+ · PSR-18 · MIT**

## Установка

Пакет пока не опубликован в Packagist. Для установки из чистого клона разместите приложение и монорепозиторий в соседних каталогах:

```bash
git clone https://github.com/SmartSoft-LLC/sdk.git smartlombard-sdk
mkdir my-app && cd my-app
composer init --name example/my-app --no-interaction
```

В существующем Composer-приложении используйте его каталог и пропустите команду `composer init`. Подключите локальный пакет и HTTP-клиент:

```bash
composer config repositories.smartlombard path ../smartlombard-sdk/sdk/php
composer require 'dfxz/smartlombard-sdk-php-unof:@dev' 'guzzlehttp/guzzle:^7.9' 'guzzlehttp/psr7:^2.7'
```

Рекомендуется Guzzle 7. Подойдёт любой клиент PSR-18 с фабриками PSR-17.

Итераторы пагинации выполняют не более 10 000 запросов за один обход. Если для
продолжения требуется ещё один запрос, они выбрасывают `UnexpectedValueException`.

## Первый запрос

Сохраните код как `example.php`, задайте `SMARTLOMBARD_ACCESS_TOKEN` и выполните `php example.php`.

```php
<?php

require 'vendor/autoload.php';

use GuzzleHttp\Client as HttpClient;
use GuzzleHttp\Psr7\HttpFactory;
use SmartLombard\Sdk\Client;

$factory = new HttpFactory();
$client = new Client(
    httpClient: new HttpClient(['timeout' => 30, 'connect_timeout' => 10]),
    requestFactory: $factory,
    streamFactory: $factory,
);

$accessToken = getenv('SMARTLOMBARD_ACCESS_TOKEN');
if ($accessToken === false || $accessToken === '') {
    throw new RuntimeException('Set SMARTLOMBARD_ACCESS_TOKEN');
}
$client->setAccessToken($accessToken);

print_r($client->pawnTickets()->get(123)->result());
```

[Руководство](https://github.com/SmartSoft-LLC/sdk/blob/main/docs/php.md) - [Запускаемый пример](https://github.com/SmartSoft-LLC/sdk/blob/main/sdk/php/examples/basic.php)
