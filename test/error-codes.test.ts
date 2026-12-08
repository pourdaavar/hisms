import { expect, it } from 'vitest';
import { getHiSmsErrorDetails, HI_SMS_ERROR_CODES } from '../src/index.js';

it.each([
  [0, 'SUCCESS'],
  [-101, 'AUTHENTICATION_FAILED'],
  [-103, 'INVALID_ORIGINATOR'],
  [-104, 'INSUFFICIENT_CREDIT'],
  [-105, 'MALFORMED_REQUEST'],
  [-107, 'INVALID_DESTINATION'],
  [-110, 'IP_NOT_REGISTERED'],
  [-119, 'WEB_SERVICE_INACTIVE'],
  [-160, 'INVALID_TEMPLATE'],
  [-161, 'INVALID_TEMPLATE_PARAMETERS'],
  [-201, 'INTERNAL_SYSTEM_ERROR'],
])('maps HiSMS code %i to %s', (code, key) => {
  expect(getHiSmsErrorDetails(code)?.key).toBe(key);
});

it('exposes English descriptions and leaves unknown codes to the caller', () => {
  expect(HI_SMS_ERROR_CODES[-104]).toEqual({
    key: 'INSUFFICIENT_CREDIT',
    message: 'Insufficient credit',
  });
  expect(getHiSmsErrorDetails(-999)).toBeUndefined();
});
