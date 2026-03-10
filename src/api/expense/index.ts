/**
 * Money Forward Cloud Expense API (マネーフォワード クラウド経費).
 *
 * Base URL: MF_EXPENSE_BASE_URL (default https://expense.moneyforward.com/api).
 * Exact endpoints and scopes are documented in the Swagger at
 * https://expense.moneyforward.com/api/index.html
 * Full API reference may require contacting Money Forward support.
 */

import type { MoneyForwardClient } from '../../client';

/**
 * Generic GET request to the expense API.
 * Use once the exact path and response shape are known from the API ref.
 */
export async function expenseGet<T = unknown>(
  client: MoneyForwardClient,
  path: string,
  params?: Record<string, string | number | undefined>
): Promise<T> {
  const res = await client.callExpenseApi<T>('GET', path, { params });
  return res.data;
}

/**
 * Generic POST request to the expense API.
 */
export async function expensePost<T = unknown>(
  client: MoneyForwardClient,
  path: string,
  body: unknown
): Promise<T> {
  const res = await client.callExpenseApi<T>('POST', path, { body });
  return res.data;
}
