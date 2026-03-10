import { config } from './config';
import { createClient } from './client';
import { listPartners } from './api/invoice/partners';
import { listBillings } from './api/invoice/billings';

async function main(): Promise<void> {
  const client = createClient(config);
  const partnersRes = await listPartners(client, { limit: 10 });
  const partners = partnersRes.items ?? (partnersRes as { partners?: unknown[] }).partners ?? [];
  console.log('Partners:', JSON.stringify(partners, null, 2));
  const billingsRes = await listBillings(client, { limit: 10 });
  const billings = billingsRes.items ?? (billingsRes as { billings?: unknown[] }).billings ?? [];
  console.log('Billings:', JSON.stringify(billings, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
