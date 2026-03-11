# Money Forward API Test Project

Node.js + TypeScript project for testing Money Forward Cloud APIs (auth/tenant, invoice v3, expense) using API key authentication.

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
```

### Environment variables

Copy `.env.example` to `.env` and set your API key:

```bash
cp .env.example .env
# Edit .env and set MF_API_KEY=your_api_key_here
```

- **MF_API_KEY** (required): API key from the [Money Forward app portal](https://biz.moneyforward.com/support/app-portal/). Create an app, then in **APIキー管理** create a key and select the **サービス** (services) you need (see below).
- **MF_BASE_URL** (optional): Auth API base. Default: `https://api.biz.moneyforward.com`
- **MF_INVOICE_BASE_URL** (optional): Invoice API v3 base. Default: `https://invoice.moneyforward.com/api/v3`
- **MF_EXPENSE_BASE_URL** (optional): Expense API base. Default: `https://expense.moneyforward.com/api`
- **MF_EXPENSE_TEST_PATH** (optional): Path for expense API test (e.g. `/v1/employees`). See [Expense API Swagger](https://expense.moneyforward.com/api/index.html).

### API key: you select サービス (services), not scopes

The app portal **does not show a “scope” list**. When you create an API key (**APIキー > 新規登録**), the only choice is **「サービスを選択」** (select services): a list of products/services (e.g. **conac**, and possibly others) that your 事業者 has. You check the services the key may access; the API then grants the corresponding scopes (e.g. `mfc/admin/tenant.read`) based on the selected services.

- **GET /v2/tenant** (事業者情報) requires the scope `mfc/admin/tenant.read`, which is tied to the **auth/認可** service. If your key was created with only **conac** selected, the JWT will not be allowed to call the tenant API (401). To use the tenant API, create a new API key and **select the service that includes 事業者情報 (tenant / 認可)** in the サービス list. The exact name in the portal may be something like 認可 or the product that provides 事業者情報.
- **Invoice API** – select the service that includes 請求 (invoice) if you need partners/billings.
- **Expense API** – select the service that includes 経費 (expense) if needed.

If you only see one service (e.g. **conac**) when creating a key, your 事業者 may only have that product enabled; other products (and thus the tenant API) might need to be enabled for your account, or the tenant API may be under a different product name. You can run `npm run test:auth-exchange` to see which `services` your current key has in the JWT payload.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Watch mode with nodemon + ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled `dist/index.js` (full test flow) |
| `npm run lint` | Lint `src/**/*.ts` with ESLint |
| `npm run test:auth-exchange` | Run only POST /auth/exchange and print JWT payload (scopes) to verify your API key |
| `npm run test:tenant` | Run tenant API only |
| `npm run test:invoice` | Run invoice API only (partners + billings list) |
| `npm run test:expense` | Run expense API (set `MF_EXPENSE_TEST_PATH` in .env) |

## Integrated APIs

- **Auth / Tenant**: `GET /v2/tenant` – 事業者情報 (scope: mfc/admin/tenant.read)
- **Invoice v3**: Partners (list, create), Billings (list, create) – scopes mfc/invoice/data.read, mfc/invoice/data.write
- **Expense**: Generic `expenseGet` / `expensePost` helpers; exact endpoints from [Expense API Swagger](https://expense.moneyforward.com/api/index.html). Full reference may require contacting Money Forward support.

## Documentation

- **[docs/MONEY_FORWARD_API.md](docs/MONEY_FORWARD_API.md)** – API integration details: configuration, client usage, tenant/invoice/expense modules, and references.

## Security

- Do not commit `.env`. It is listed in `.gitignore`.
- Do not log or echo `MF_API_KEY` or JWT tokens.
