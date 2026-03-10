import { config } from './config';
import { createClient } from './client';
import { getTenant } from './api/tenant';

async function main(): Promise<void> {
  const client = createClient(config);
  const tenant = await getTenant(client);
  console.log(JSON.stringify(tenant, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
