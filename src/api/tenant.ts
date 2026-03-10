import type { MoneyForwardClient } from '../client';

export interface TenantInfo {
  name?: string;
  number?: string;
  [key: string]: unknown;
}

/**
 * Get tenant (事業者) information.
 * Requires scope: mfc/admin/tenant.read
 */
export async function getTenant(client: MoneyForwardClient): Promise<TenantInfo> {
  const res = await client.callAuthApi<TenantInfo>('GET', '/v2/tenant');
  return res.data;
}
