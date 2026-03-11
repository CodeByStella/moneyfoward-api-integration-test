import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import type { Config } from './config';

const TOKEN_SAFETY_MARGIN_MS = 5 * 60 * 1000; // 5 minutes
const EXCHANGE_MAX_RETRIES = 2;
const EXCHANGE_RETRY_BACKOFF_MS = 2000;

export interface CallApiOptions {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  baseUrl: string;
  path: string;
  params?: Record<string, string | number | undefined>;
  body?: unknown;
}

export interface MoneyForwardClientConfig {
  apiKey: string;
  baseUrl: string;
  invoiceBaseUrl: string;
  expenseBaseUrl: string;
}

export class MoneyForwardClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  readonly invoiceBaseUrl: string;
  readonly expenseBaseUrl: string;

  private _accessToken: string | null = null;
  private _tokenExpiresAt: Date | null = null;
  private _tokenPromise: Promise<string> | null = null;

  /** Clear cached token so next call will re-exchange. Use when server returns 401 INACTIVE_TOKEN. */
  clearAccessToken(): void {
    this._accessToken = null;
    this._tokenExpiresAt = null;
    this._tokenPromise = null;
  }

  constructor(cfg: MoneyForwardClientConfig) {
    this.apiKey = cfg.apiKey;
    this.baseUrl = cfg.baseUrl.replace(/\/$/, '');
    this.invoiceBaseUrl = cfg.invoiceBaseUrl.replace(/\/$/, '');
    this.expenseBaseUrl = cfg.expenseBaseUrl.replace(/\/$/, '');
  }

  private isTokenValid(): boolean {
    if (!this._accessToken || !this._tokenExpiresAt) return false;
    const now = Date.now();
    const expiryWithMargin = this._tokenExpiresAt.getTime() - TOKEN_SAFETY_MARGIN_MS;
    return now < expiryWithMargin;
  }

  private async exchangeApiKey(): Promise<void> {
    let lastError: Error | null = null;
    for (let attempt = 0; attempt <= EXCHANGE_MAX_RETRIES; attempt++) {
      try {
        const url = `${this.baseUrl}/auth/exchange`;
        const res = await axios.post<{ access_token: string; expires_in: number }>(url, undefined, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
          timeout: 10000,
          validateStatus: (s) => s === 200 || s === 401 || s === 429 || s >= 500,
        });

        if (res.status === 200) {
          this._accessToken = res.data.access_token;
          this._tokenExpiresAt = new Date(Date.now() + res.data.expires_in * 1000);
          return;
        }
        if (res.status === 401) {
          throw new Error('Invalid API key. Check MF_API_KEY in .env');
        }
        if (res.status === 429) {
          lastError = new Error('Rate limit exceeded on /auth/exchange. Wait and retry.');
          if (attempt < EXCHANGE_MAX_RETRIES) {
            await this.sleep(60000);
            continue;
          }
          throw lastError;
        }
        if (res.status >= 500) {
          lastError = new Error(`Auth server error: ${res.status}`);
          if (attempt < EXCHANGE_MAX_RETRIES) {
            const backoff = EXCHANGE_RETRY_BACKOFF_MS * Math.pow(2, attempt);
            await this.sleep(backoff);
            continue;
          }
          throw lastError;
        }
        throw new Error(`Unexpected auth response: ${res.status}`);
      } catch (err) {
        if (axios.isAxiosError(err) && err.code === 'ECONNABORTED') {
          lastError = new Error('Auth exchange request timed out');
          if (attempt < EXCHANGE_MAX_RETRIES) {
            await this.sleep(EXCHANGE_RETRY_BACKOFF_MS * Math.pow(2, attempt));
            continue;
          }
        }
        throw err;
      }
    }
    if (lastError) throw lastError;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async getAccessToken(): Promise<string> {
    if (this.isTokenValid()) return this._accessToken!;
    if (this._tokenPromise) {
      await this._tokenPromise;
      return this._accessToken!;
    }
    this._tokenPromise = this.exchangeApiKey()
      .then(() => {
        this._tokenPromise = null;
        return this._accessToken!;
      })
      .catch((err) => {
        this._tokenPromise = null;
        throw err;
      });
    return this._tokenPromise;
  }

  /**
   * Call a Money Forward API using the given base URL and path.
   * Automatically adds Bearer token and sends JSON where applicable.
   * On 401 (e.g. INACTIVE_TOKEN), clears cached token and retries once.
   */
  async callApi<T = unknown>(options: CallApiOptions, retrying = false): Promise<AxiosResponse<T>> {
    const token = await this.getAccessToken();
    const path = options.path.startsWith('/') ? options.path : `/${options.path}`;
    const url = `${options.baseUrl}${path}`;

    const axiosConfig: AxiosRequestConfig = {
      method: options.method,
      url,
      params: options.params,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      validateStatus: () => true,
    };
    if (options.body !== undefined) {
      axiosConfig.data = options.body;
    }

    const response = await axios.request<T>(axiosConfig);

    if (response.status >= 400) {
      if (response.status === 401 && !retrying) {
        this.clearAccessToken();
        return this.callApi<T>(options, true);
      }
      const errBody = typeof response.data === 'object' && response.data !== null
        ? JSON.stringify(response.data)
        : response.data;
      throw new Error(
        `API ${options.method} ${path} failed: ${response.status} - ${errBody}`
      );
    }
    return response;
  }

  /** Call auth/tenant API (uses baseUrl). */
  async callAuthApi<T = unknown>(
    method: CallApiOptions['method'],
    path: string,
    opts?: { params?: CallApiOptions['params']; body?: unknown }
  ): Promise<AxiosResponse<T>> {
    return this.callApi<T>({
      method,
      baseUrl: this.baseUrl,
      path,
      params: opts?.params,
      body: opts?.body,
    });
  }

  /** Call invoice API v3 (uses invoiceBaseUrl). */
  async callInvoiceApi<T = unknown>(
    method: CallApiOptions['method'],
    path: string,
    opts?: { params?: CallApiOptions['params']; body?: unknown }
  ): Promise<AxiosResponse<T>> {
    return this.callApi<T>({
      method,
      baseUrl: this.invoiceBaseUrl,
      path,
      params: opts?.params,
      body: opts?.body,
    });
  }

  /** Call expense API (uses expenseBaseUrl). */
  async callExpenseApi<T = unknown>(
    method: CallApiOptions['method'],
    path: string,
    opts?: { params?: CallApiOptions['params']; body?: unknown }
  ): Promise<AxiosResponse<T>> {
    return this.callApi<T>({
      method,
      baseUrl: this.expenseBaseUrl,
      path,
      params: opts?.params,
      body: opts?.body,
    });
  }
}

export function createClient(cfg: Config): MoneyForwardClient {
  return new MoneyForwardClient({
    apiKey: cfg.apiKey,
    baseUrl: cfg.baseUrl,
    invoiceBaseUrl: cfg.invoiceBaseUrl,
    expenseBaseUrl: cfg.expenseBaseUrl,
  });
}
