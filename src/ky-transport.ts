import ky from 'ky';
import type { HiSmsOptions } from './types.js';
import { decodeResponse } from './wire-format.js';

export class KyTransport {
  private readonly http = ky.create({
    retry: 0,
    redirect: 'manual',
    throwHttpErrors: false,
    stringifyJson: JSON.stringify,
  });

  private readonly baseUrl: string;
  private readonly credentials: { username: string; password: string };

  constructor({ baseUrl, username, password }: HiSmsOptions) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
    this.credentials = { username, password };
  }

  async request<T>(method: 'GET' | 'POST', path: string, fields: object = {}): Promise<T> {
    const payload = { ...fields, ...this.credentials };
    let response: Response;
    let body: string;
    try {
      response = await this.http(`${this.baseUrl}/webservice/rest/${path}`, {
        method,
        ...(method === 'POST' ? { json: payload } : {
          searchParams: Object.entries(payload)
            .filter(([, value]) => value !== undefined)
            .map(([key, value]) => [key, String(value)]),
        }),
      });
      if (!response.ok) {
        await response.body?.cancel().catch(() => {});
      }
      body = response.ok ? await response.text() : '';
    } catch {
      throw new Error('HiSMS request failed');
    }

    if (!response.ok) {
      throw new Error(`HiSMS request failed (HTTP ${response.status})`);
    }

    return decodeResponse<T>(body);
  }
}
