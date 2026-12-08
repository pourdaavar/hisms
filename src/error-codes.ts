/** System codes documented by HiSMS. Delivery state codes are separate. */
export const HI_SMS_ERROR_CODES = {
  0: { key: 'SUCCESS', message: 'Operation completed successfully' },
  [-101]: { key: 'AUTHENTICATION_FAILED', message: 'Authentication failed' },
  [-103]: { key: 'INVALID_ORIGINATOR', message: 'Invalid sender number' },
  [-104]: { key: 'INSUFFICIENT_CREDIT', message: 'Insufficient credit' },
  [-105]: { key: 'MALFORMED_REQUEST', message: 'Malformed request' },
  [-107]: { key: 'INVALID_DESTINATION', message: 'Invalid recipient number' },
  [-110]: { key: 'IP_NOT_REGISTERED', message: 'IP address is not registered' },
  [-119]: { key: 'WEB_SERVICE_INACTIVE', message: 'Web service is not enabled for this account' },
  [-160]: { key: 'INVALID_TEMPLATE', message: 'Problem with the selected message template' },
  [-161]: { key: 'INVALID_TEMPLATE_PARAMETERS', message: 'Invalid message template parameters' },
  [-201]: { key: 'INTERNAL_SYSTEM_ERROR', message: 'Internal system error' },
} as const;

export type HiSmsErrorCode = keyof typeof HI_SMS_ERROR_CODES;
export type HiSmsErrorDetails = (typeof HI_SMS_ERROR_CODES)[HiSmsErrorCode];

/** Returns the documented meaning of an errorModel code, if known. */
export function getHiSmsErrorDetails(code: number): HiSmsErrorDetails | undefined {
  if (Object.hasOwn(HI_SMS_ERROR_CODES, code)) {
    return HI_SMS_ERROR_CODES[code as HiSmsErrorCode];
  }
  return undefined;
}
