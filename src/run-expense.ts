import { config } from './config';
import { createClient } from './client';
import { expenseGet } from './api/expense';

async function main(): Promise<void> {
  const path = process.env.MF_EXPENSE_TEST_PATH ?? '/';
  const client = createClient(config);
  const data = await expenseGet(client, path);
  console.log(JSON.stringify(data, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
