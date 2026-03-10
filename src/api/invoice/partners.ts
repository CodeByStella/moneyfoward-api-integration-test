import type { MoneyForwardClient } from '../../client';

export interface ListPartnersParams {
  limit?: number;
  cursor?: string;
  page?: number;
}

export interface Partner {
  id?: string;
  name?: string;
  [key: string]: unknown;
}

export interface ListPartnersResponse {
  items?: Partner[];
  pagination?: { next_cursor?: string | null; next_page?: number | null };
  [key: string]: unknown;
}

/**
 * List partners (取引先).
 * Requires scope: mfc/invoice/data.read (or mfc/invoice/data.write)
 */
export async function listPartners(
  client: MoneyForwardClient,
  params?: ListPartnersParams
): Promise<ListPartnersResponse> {
  const q: Record<string, string | number> = {};
  if (params?.limit != null) q.limit = params.limit;
  if (params?.cursor != null) q.cursor = params.cursor;
  if (params?.page != null) q.page = params.page;

  const res = await client.callInvoiceApi<ListPartnersResponse>('GET', '/partners', {
    params: Object.keys(q).length ? q : undefined,
  });
  return res.data;
}

export interface CreatePartnerBody {
  name: string;
  due_date?: number;
  due_month?: string;
  contingency_day?: string;
  [key: string]: unknown;
}

/**
 * Create a partner (取引先).
 * Requires scope: mfc/invoice/data.write
 */
export async function createPartner(
  client: MoneyForwardClient,
  body: CreatePartnerBody
): Promise<Partner> {
  const res = await client.callInvoiceApi<Partner>('POST', '/partners', { body });
  return res.data;
}
