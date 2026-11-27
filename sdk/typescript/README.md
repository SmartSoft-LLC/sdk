# SmartLombard SDK для Node.js

Официальный SDK для SmartLombard API v1. Требуется Node.js 22 или новее. Пакет пока не опубликован в npm.

## Установка из монорепозитория

```bash
cd /path/to/sdk/sdk/typescript
npm ci
npm pack
cd /path/to/your-node-project
npm install /path/to/sdk/sdk/typescript/distemi-smartlombard-sdk-0.1.0.tgz
```

## Первый запрос

Сохраните код как `example.mjs`, задайте `SMARTLOMBARD_ACCESS_TOKEN` и выполните `node example.mjs`.

```js
import { Client } from '@distemi/smartlombard-sdk';

const accessToken = process.env.SMARTLOMBARD_ACCESS_TOKEN;
if (!accessToken) throw new Error('Set SMARTLOMBARD_ACCESS_TOKEN');
const client = new Client({ accessToken });
const tickets = await client.pawnTickets.list({ query: { page: 1, limit: 20 } });
console.log(tickets.result);
```


[Руководство](https://github.com/SmartSoft-LLC/sdk/blob/main/docs/typescript.md) - [Запускаемый пример](https://github.com/SmartSoft-LLC/sdk/blob/main/sdk/typescript/examples/integration.mjs)
