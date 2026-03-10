import { config } from './config';
import { createClient } from './client';
import { getTenant } from './api/tenant';
import { listPartners } from './api/invoice/partners';
import { listBillings } from './api/invoice/billings';
import { expenseGet } from './api/expense';

async function main(): Promise<void> {
  console.log('Money Forward API test');
  const client = createClient(config);

  try {
    const tenant = await getTenant(client);
    console.log('Tenant:', JSON.stringify(tenant, null, 2));

    const partnersRes = await listPartners(client, { limit: 10 });
    const partners = partnersRes.items ?? (partnersRes as { partners?: unknown[] }).partners ?? [];
    console.log('Partners (first 10):', JSON.stringify(partners, null, 2));

    const billingsRes = await listBillings(client, { limit: 10 });
    const billings = billingsRes.items ?? (billingsRes as { billings?: unknown[] }).billings ?? [];
    console.log('Billings (first 10):', JSON.stringify(billings, null, 2));

    const expensePath = process.env.MF_EXPENSE_TEST_PATH;
    if (expensePath) {
      const expenseData = await expenseGet(client, expensePath);
      console.log('Expense API result:', JSON.stringify(expenseData, null, 2));
    } else {
      console.log('Expense API: set MF_EXPENSE_TEST_PATH to test (see Swagger at expense.moneyforward.com/api/index.html)');
    }
  } catch (err) {
    console.error('Error:', err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
