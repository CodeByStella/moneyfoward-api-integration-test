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

- **MF_API_KEY** (required): API key from the [Money Forward app portal](https://biz.moneyforward.com/support/app-portal/). Create an app, issue an API key, and enable the scopes you need (see below).
- **MF_BASE_URL** (optional): Auth API base. Default: `https://api.biz.moneyforward.com`
- **MF_INVOICE_BASE_URL** (optional): Invoice API v3 base. Default: `https://invoice.moneyforward.com/api/v3`
- **MF_EXPENSE_BASE_URL** (optional): Expense API base. Default: `https://expense.moneyforward.com/api`
- **MF_EXPENSE_TEST_PATH** (optional): Path for expense API test (e.g. `/v1/employees`). See [Expense API Swagger](https://expense.moneyforward.com/api/index.html).

### Required scopes (API key)

Enable these in the app portal when creating your API key:

- **mfc/admin/tenant.read** – tenant (事業者) info
- **mfc/invoice/data.read** – list partners and billings
- **mfc/invoice/data.write** – create partners/billings (optional)
- Expense scopes as needed (see Expense API docs)

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Watch mode with nodemon + ts-node |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled `dist/index.js` (full test flow) |
| `npm run lint` | Lint `src/**/*.ts` with ESLint |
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
