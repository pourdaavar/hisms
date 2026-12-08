# HiSMS API reference

## Client configuration

Import `HiSmsClient` and its TypeScript types from `@rineex/hi-sms`. The client requires Node.js 22 or later and takes a `HiSmsOptions` object.

| Option | Type | Meaning |
| --- | --- | --- |
| `baseUrl` | `string` | Service base URL before the `/webservice/rest` prefix. A trailing slash is optional. |
| `username` | `string` | HiSMS account username. |
| `password` | `string` | HiSMS account password. |

Use HTTPS and keep credentials in environment variables or a secret store. GET operations carry credentials in query parameters. Keep full URLs for these requests out of application, proxy, and tracing logs.

## Operations

Paths in this table are relative to `/webservice/rest/`. Every method returns a promise for the listed response type.

| Method | HTTP route | Input | Response |
| --- | --- | --- | --- |
| `sendOneToMany` | `POST sendMessageOneToMany` | `OneToManyInput` | `SendResponse` |
| `sendManyToMany` | `POST sendMessageManyToMany` | `ManyToManyInput` | `SendResponse` |
| `sendOneToOne` | `GET sendOneToOne` | `OneToOneInput` | `SendResponse` |
| `sendParameterized` | `POST sendParameterizedMessage` | `ParameterizedInput` | `SendResponse` |
| `sendParameterizedV2` | `GET v2/sendParameterizedMessage` | `ParameterizedInput` | `SendResponse` |
| `getReceivedMessages` | `POST getReceivedMessages` | Optional `ReceivedMessageFilters` | `ReceivedMessagesResponse` |
| `getReceivedMessagesViaGet` | `GET getReceivedMessages` | Optional `ReceivedMessageFilters` | `ReceivedMessagesResponse` |
| `getUserInfo` | `POST getUserInfo` | No arguments | `UserInfoResponse` |
| `getUserInfoViaGet` | `GET getUserInfo` | No arguments | `UserInfoResponse` |
| `getMessageState` | `POST getMessageState` | Readonly array of decimal strings or `null` entries | `MessageStateResponse` |

### Send inputs

| Type | Fields |
| --- | --- |
| `OneToManyInput` | String `originator`, string `content`, and readonly string array `destinations`. |
| `ManyToManyInput` | String `originator`, readonly string array `contents`, and readonly string array `destinations`. Provide message text and recipient in corresponding positions. |
| `OneToOneInput` | String `from`, `to`, and `message`. |
| `ParameterizedInput` | String `template` and readonly string arrays `parameters` and `destinations`. |

The v2 parameterized GET route joins destinations with commas and template parameters with carets before URL encoding. The POST route sends both as JSON arrays.

### Incoming message filters

All fields are optional. The provider defaults to page `0` and size `100`. The SDK omits undefined fields and preserves explicit zeros.

| Filter | Type | Meaning |
| --- | --- | --- |
| `page` | `number` | Zero-based page index. |
| `size` | `number` | Page size. |
| `afterId` | `string` | Return messages after this decimal message ID. |
| `from`, `to` | `number` | Unix timestamps in milliseconds. |
| `destination` | `string` | Receiving number. |
| `originator` | `string` | Sending number. |
| `content` | `string` | Substring to match in the message. |
| `serviceTag` | `string` | Filter by service tag. |

For POST, supply decimal digits for `afterId`, `destination`, and `originator`. The SDK sends these as JSON integers and normalizes leading zeros. GET preserves their string representation in the query.

### Response types

Every response contains an `errorModel` with a numeric `errorCode`, a string or null `message`, and a numeric, string, or null `timestamp`. Code `0` indicates success. Check the code before reading the optional result fields.

| Type | Result fields |
| --- | --- |
| `SendResponse` | `references` holds decimal strings or null entries. Pass these strings directly to `getMessageState`. |
| `ReceivedMessagesResponse` | `result` contains `recordsTotal`, `recordsFiltered`, and `data`. Each item contains string `id`, `content`, `destination`, and `originator`, plus numeric `insertDate`. |
| `UserInfoResponse` | `userInfo.credit` is the numeric credit returned by HiSMS. |
| `MessageStateResponse` | `states` contains null entries or objects with a string or null `id` and a numeric or null `state`. |

Keep references and IDs as strings to preserve values beyond JavaScript’s safe integer range.

| State | Meaning |
| --- | --- |
| `-100` | Reference not found |
| `0` | Scheduled |
| `1` | Sent |
| `2` | Delivered |
| `3` | Not delivered |
| `4` | Unknown |
| `5` | Ready |
| `6` | Canceled |

### Errors and retries

Provider errors in an HTTP success response are returned in `errorModel`. Network and response-read failures reject with `HiSMS request failed`. Non-success HTTP statuses reject with `HiSMS request failed (HTTP <status>)`. Empty and malformed JSON reject with `HiSMS returned invalid JSON`. Invalid decimal inputs to POST filters or state lookup throw a `TypeError` before dispatch.

The SDK disables retries and redirect following. When a send fails after dispatch, the provider may already have accepted it. Check the provider before repeating the send.

### System codes

Use `getHiSmsErrorDetails(errorModel.errorCode)` to retrieve the stable `key` and English `message`. The lookup returns `undefined` for unknown codes. The response still carries the provider's original code and message.

| Code | Key | Meaning |
| --- | --- | --- |
| `0` | `SUCCESS` | Operation completed successfully |
| `-101` | `AUTHENTICATION_FAILED` | Authentication failed |
| `-103` | `INVALID_ORIGINATOR` | Invalid sender number |
| `-104` | `INSUFFICIENT_CREDIT` | Insufficient credit |
| `-105` | `MALFORMED_REQUEST` | Malformed request |
| `-107` | `INVALID_DESTINATION` | Invalid recipient number |
| `-110` | `IP_NOT_REGISTERED` | IP address is not registered |
| `-119` | `WEB_SERVICE_INACTIVE` | Web service is not enabled for this account |
| `-160` | `INVALID_TEMPLATE` | Problem with the selected message template |
| `-161` | `INVALID_TEMPLATE_PARAMETERS` | Invalid message template parameters |
| `-201` | `INTERNAL_SYSTEM_ERROR` | Internal system error |

```ts
import { getHiSmsErrorDetails } from '@rineex/hi-sms';

const { errorModel } = await sms.getUserInfo();
if (errorModel.errorCode !== 0) {
  const details = getHiSmsErrorDetails(errorModel.errorCode);
  console.error(details?.message ?? errorModel.message ?? errorModel.errorCode);
}
```

## Example

```ts
const sent = await sms.sendParameterized({
  template: 'verification',
  parameters: ['123456'],
  destinations: ['09112223344'],
});

if (sent.errorModel.errorCode === 0 && sent.references?.length) {
  const delivery = await sms.getMessageState(sent.references);
  if (delivery.errorModel.errorCode === 0) {
    console.log(delivery.states);
  }
}

const inbox = await sms.getReceivedMessages({ page: 0, size: 20 });
if (inbox.errorModel.errorCode === 0) {
  console.log(inbox.result?.data);
}
```
