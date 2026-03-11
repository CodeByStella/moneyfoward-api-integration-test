/**
 * Test only POST /auth/exchange and log the JWT payload (e.g. scopes).
 * Use this to verify MF_API_KEY is valid and which scopes your API key has.
 * GET /v2/tenant requires scope mfc/admin/tenant.read; if your key was created
 * without the 事業者/tenant service selected, the JWT will not have that scope.
 */
import { config } from './config';
import { createClient } from './client';

function decodeJwtPayload(accessToken: string): Record<string, unknown> {
  const parts = accessToken.split('.');
  if (parts.length !== 3) throw new Error('Invalid JWT format');
  const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
  const json = Buffer.from(base64, 'base64').toString('utf8');
  return JSON.parse(json) as Record<string, unknown>;
}

async function main(): Promise<void> {
  const client = createClient(config);
  const token = await client.getAccessToken();
  const payload = decodeJwtPayload(token);

  console.log('Auth exchange OK. JWT payload (services/scopes determine which APIs you can call):');
  console.log(JSON.stringify(payload, null, 2));

  const services = (payload.services as string[] | undefined) ?? [];
  const scopes = (payload.scopes as string[] | undefined) ?? [];
  const hasTenantScope = scopes.some(
    (s) => s === 'mfc/admin/tenant.read' || String(s).includes('tenant')
  );
  // Tenant API (GET /v2/tenant) is on the auth server; it's not part of "conac"
  const hasTenantService =
    hasTenantScope ||
    services.some((s) => /auth|mfc|tenant|認可|事業者/i.test(String(s)));

  if (!hasTenantService) {
    console.log('\n---');
    console.log('This key only has service(s):', services.length ? services.join(', ') : '(none)');
    console.log('GET /v2/tenant (事業者情報) is not included. It will return 401.');
    console.log(
      'To use the tenant API: create a new API key in アプリポータル > APIキー管理 and select the service that includes 事業者情報 (tenant / 認可), in addition to or instead of conac.'
    );
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
