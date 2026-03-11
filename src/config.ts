import 'dotenv/config';

const DEFAULT_BASE_URL = 'https://api.biz.moneyforward.com';
const DEFAULT_INVOICE_BASE_URL = 'https://invoice.moneyforward.com/api/v3';
const DEFAULT_EXPENSE_BASE_URL = 'https://expense.moneyforward.com/api';

export interface Config {
  apiKey: string;
  baseUrl: string;
  invoiceBaseUrl: string;
  expenseBaseUrl: string;
}

function getConfig(): Config {
  const apiKey = process.env.MF_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      'MF_API_KEY is required. Set it in .env (copy from .env.example) or environment. Get an API key from the Money Forward app portal.'
    );
  }

  // Debug: confirm API key is loaded from env (remove in production)
  console.log('[config] MF_API_KEY loaded from env:', apiKey.trim() ? `${apiKey.trim().slice(0, 8)}...${apiKey.trim().slice(-4)} (length: ${apiKey.trim().length})` : '(empty)');

  return {
    apiKey: apiKey.trim(),
    baseUrl: (process.env.MF_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, ''),
    invoiceBaseUrl: (process.env.MF_INVOICE_BASE_URL ?? DEFAULT_INVOICE_BASE_URL).replace(/\/$/, ''),
    expenseBaseUrl: (process.env.MF_EXPENSE_BASE_URL ?? DEFAULT_EXPENSE_BASE_URL).replace(/\/$/, ''),
  };
}

export const config = getConfig();
