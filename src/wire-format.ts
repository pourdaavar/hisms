import type { ReceivedMessageFilters } from './types.js';

// TypeScript 5.9 does not yet declare Node's JSON.rawJSON.
const { rawJSON } = JSON as JSON & { rawJSON(value: string): object };

function integerLiteral(value: string): object {
  if (!/^\d+$/.test(value)) {
    throw new TypeError('Expected an unsigned decimal integer');
  }
  return rawJSON(value.replace(/^0+(?=\d)/, ''));
}

export function encodeReceivedFilters(filters: ReceivedMessageFilters): object {
  const { afterId, destination, originator, ...otherFilters } = filters;
  return {
    ...otherFilters,
    afterId: afterId === undefined ? undefined : integerLiteral(afterId),
    destination: destination === undefined ? undefined : integerLiteral(destination),
    originator: originator === undefined ? undefined : integerLiteral(originator),
  };
}

export function encodeMessageIds(ids: readonly (string | null)[]): Array<object | null> {
  return ids.map((id) => id === null ? null : integerLiteral(id));
}

export function decodeResponse<T>(body: string): T {
  try {
    return JSON.parse(body, function (this: unknown, key: string, value: unknown, context?: { source: string }) {
      if (typeof value === 'number' && ['id', 'destination', 'originator'].includes(key)) {
        return context!.source;
      }
      // References are the only numeric array in the collection responses.
      if (typeof value === 'number' && Array.isArray(this)) {
        return context!.source;
      }
      return value;
    }) as T;
  } catch {
    throw new Error('HiSMS returned invalid JSON');
  }
}
