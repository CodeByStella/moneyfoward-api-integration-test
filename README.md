# Moneyforward API Test Project

Node.js + TypeScript project for testing Moneyforward APIs (invoice API, expense API).

## Prerequisites

- Node.js 18+
- npm

## Setup

```bash
npm install
```

## Scripts

| Command       | Description                          |
|---------------|--------------------------------------|
| `npm run dev` | Watch mode with nodemon + ts-node    |
| `npm run build` | Compile TypeScript to `dist/`      |
| `npm start`   | Run compiled `dist/index.js`         |
| `npm run lint` | Lint `src/**/*.ts` with ESLint      |

## Next steps

- Add Moneyforward API config (e.g. env vars, `.env`).
- Implement invoice and expense API clients under `src/`.
