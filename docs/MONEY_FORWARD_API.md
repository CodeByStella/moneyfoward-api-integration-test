# Money Forward API Integration – Documentation

This document describes the Money Forward Cloud API integration in this project: configuration, client usage, and each API module.

---

## Table of contents

1. [Overview](#overview)
2. [Configuration](#configuration)
3. [Client](#client)
4. [Auth & Tenant API](#auth--tenant-api)
5. [Invoice API v3](#invoice-api-v3)
6. [Expense API](#expense-api)
7. [Running tests](#running-tests)
8. [References](#references)

---

## Overview

The project uses **API key authentication**: you exchange an API key for a short-lived JWT and use that JWT for all service calls. The client caches the JWT and refreshes it before expiry (with a 5-minute safety margin).

| Service    | Base URL (default)                         | Main use                    |
|-----------|---------------------------------------------|-----------------------------|
| Auth      | `https://api.biz.moneyforward.com`          | Token exchange, tenant      |
| Invoice v3| `https://invoice.moneyforward.com/api/v3`   | Partners, billings          |
| Expense   | `https://expense.moneyforward.com/api`     | Generic GET/POST (see Swagger) |

---

## Configuration

### Environment variables

| Variable                 | Required | Default                               | Description |
|--------------------------|----------|----------------------------------------|-------------|
| `MF_API_KEY`             | Yes      | —                                      | API key from app portal |
| `MF_BASE_URL`            | No       | `https://api.biz.moneyforward.com`     | Auth API base |
| `MF_INVOICE_BASE_URL`    | No       | `https://invoice.moneyforward.com/api/v3` | Invoice API base |
| `MF_EXPENSE_BASE_URL`    | No       | `https://expense.moneyforward.com/api` | Expense API base |
| `MF_EXPENSE_TEST_PATH`   | No       | —                                      | Path for expense test (e.g. `/v1/employees`) |

### Loading config

Config is loaded in `src/config.ts` via `dotenv`. Import and use:

```ts
import { config } from './config';
// config.apiKey, config.baseUrl, config.invoiceBaseUrl, config.expenseBaseUrl
```

If `MF_API_KEY` is missing or empty, the app throws at startup.

---

## Client

**File:** `src/client.ts`

### Creating a client

```ts
import { config } from './config';
import { createClient } from './client';

const client = createClient(config);
```

### Token and API calls

- **`getAccessToken(): Promise<string>`** – Returns a valid JWT (from cache or new exchange). Concurrent calls share a single in-flight exchange.
- **`callApi<T>(options)`** – Generic request: `method`, `baseUrl`, `path`, optional `params`, `body`. Adds `Authorization: Bearer <token>` and throws on 4xx/5xx.
- **`callAuthApi(method, path, opts?)`** – Uses `baseUrl` (auth/tenant).
- **`callInvoiceApi(method, path, opts?)`** – Uses `invoiceBaseUrl`.
- **`callExpenseApi(method, path, opts?)`** – Uses `expenseBaseUrl`.

### Example

```ts
const res = await client.callAuthApi<{ name: string }>('GET', '/v2/tenant');
console.log(res.data.name);
```

---

## Auth & Tenant API

**File:** `src/api/tenant.ts`

**Scope:** `mfc/admin/tenant.read`

### getTenant(client)

Fetches 事業者情報 (tenant name, number, etc.).

```ts
import { getTenant } from './api/tenant';

const tenant = await getTenant(client);
// tenant.name, tenant.number, ...
```

**Endpoint:** `GET {baseUrl}/v2/tenant`

---

## Invoice API v3

**Base URL:** `MF_INVOICE_BASE_URL` (default `https://invoice.moneyforward.com/api/v3`)

**Scopes:** `mfc/invoice/data.read`, `mfc/invoice/data.write` (for create)

### Partners – `src/api/invoice/partners.ts`

| Function           | Method | Path       | Description        |
|--------------------|--------|------------|--------------------|
| `listPartners()`   | GET    | `/partners`| List with optional pagination (`limit`, `cursor`, `page`) |
| `createPartner()`  | POST   | `/partners`| Create; body must include `name` |

```ts
import { listPartners, createPartner } from './api/invoice/partners';

const res = await listPartners(client, { limit: 20 });
const partners = res.items ?? [];

await createPartner(client, { name: '取引先名' });
```

### Billings – `src/api/invoice/billings.ts`

| Function           | Method | Path        | Description        |
|--------------------|--------|-------------|--------------------|
| `listBillings()`   | GET    | `/billings` | List with optional pagination |
| `createBilling()`   | POST   | `/billings` | Create; body per API spec (e.g. `partner_id`) |

```ts
import { listBillings, createBilling } from './api/invoice/billings';

const res = await listBillings(client, { limit: 20 });
const billings = res.items ?? res.billings ?? [];
```

Pagination in list responses may use `pagination.next_cursor` or `pagination.next_page` (see Money Forward API common spec).

---

## Expense API

**File:** `src/api/expense/index.ts`  
**Base URL:** `MF_EXPENSE_BASE_URL`

Exact endpoints and request/response shapes are in the [Expense API Swagger](https://expense.moneyforward.com/api/index.html). This project provides generic helpers:

- **`expenseGet<T>(client, path, params?)`** – GET request, returns parsed body.
- **`expensePost<T>(client, path, body)`** – POST request, returns parsed body.

Set `MF_EXPENSE_TEST_PATH` in `.env` to run an expense request in the main flow (e.g. `MF_EXPENSE_TEST_PATH=/v1/employees`). Full API reference may require contacting Money Forward support.

---

## Running tests

| Command              | What it runs |
|----------------------|--------------|
| `npm start` / `npm run dev` | Full flow: tenant → list partners → list billings → optional expense (if `MF_EXPENSE_TEST_PATH` set) |
| `npm run test:tenant`  | Tenant API only |
| `npm run test:invoice` | Invoice: list partners + list billings |
| `npm run test:expense` | Expense GET to path in `MF_EXPENSE_TEST_PATH` (default `/`) |

After `npm run build`, run `node dist/index.js` for the same full flow.

---

## References

- [Money Forward Cloud API – Getting started](https://developers.biz.moneyforward.com/docs/common/getting-started-moneyforward-cloud-apis)
- [API key authentication tutorial](https://developers.biz.moneyforward.com/docs/tutorials/api-keys-tutorial/introduction/)
- [API common specifications](https://developers.biz.moneyforward.com/docs/common/api_common_specifications/)
- [App portal](https://biz.moneyforward.com/support/app-portal/) – register app and issue API key
- [Invoice API v3 (support guide)](https://biz.moneyforward.com/support/invoice/guide/api-guide/a04.html)
- [Expense API Swagger](https://expense.moneyforward.com/api/index.html)
