import type { MoneyForwardClient } from '../../client';

export interface ListBillingsParams {
  limit?: number;
  cursor?: string;
  page?: number;
  [key: string]: string | number | undefined;
}

export interface Billing {
  id?: string;
  partner_id?: string;
  [key: string]: unknown;
}

export interface ListBillingsResponse {
  items?: Billing[];
  billings?: Billing[];
  pagination?: { next_cursor?: string | null; next_page?: number | null };
  [key: string]: unknown;
}

/**
 * List billings (請求書).
 * Requires scope: mfc/invoice/data.read (or mfc/invoice/data.write)
 */
export async function listBillings(
  client: MoneyForwardClient,
  params?: ListBillingsParams
): Promise<ListBillingsResponse> {
  const q: Record<string, string | number> = {};
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') q[k] = v;
    }
  }

  const res = await client.callInvoiceApi<ListBillingsResponse>('GET', '/billings', {
    params: Object.keys(q).length ? q : undefined,
  });
  return res.data;
}

export interface CreateBillingBody {
  partner_id?: string;
  [key: string]: unknown;
}

/**
 * Create a billing (請求書).
 * Requires scope: mfc/invoice/data.write
 */
export async function createBilling(
  client: MoneyForwardClient,
  body: CreateBillingBody
): Promise<Billing> {
  const res = await client.callInvoiceApi<Billing>('POST', '/billings', { body });
  return res.data;
}
