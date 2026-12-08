# HiSMS TypeScript SDK

Send SMS, read incoming messages, check delivery status, and look up account credit with the HiSMS REST API. Supports Node.js 22 or later.

[npm package](https://www.npmjs.com/package/@rineex/hi-sms) · [API reference](docs/api-reference.md) · [GitHub issues](https://github.com/pourdaavar/hisms/issues)

## Install

```sh
npm install @rineex/hi-sms
```

## Quick start

Set `HISMS_USERNAME` and `HISMS_PASSWORD` in your environment and use your HiSMS service base URL.

```ts
import { HiSmsClient } from '@rineex/hi-sms';

const sms = new HiSmsClient({
  baseUrl: 'https://sms.example.com',
  username: process.env.HISMS_USERNAME!,
  password: process.env.HISMS_PASSWORD!,
});

const sent = await sms.sendOneToMany({
  originator: '50004123456789',
  content: 'Hello',
  destinations: ['09112223344'],
});

if (sent.errorModel.errorCode === 0 && sent.references?.length) {
  const delivery = await sms.getMessageState(sent.references);
  console.log(delivery.states);
}
```

The client supports one-to-one, one-to-many, many-to-many, and parameterized sends, plus received messages, user credit, and message states. Use `sendParameterizedV2`, `getReceivedMessagesViaGet`, and `getUserInfoViaGet` for the alternate GET routes.

Message IDs and references are decimal strings. Received-message date filters use Unix timestamps in milliseconds. The SDK returns provider errors in `errorModel` and throws on HTTP, network, and invalid JSON failures. GET routes carry credentials in the query string, so use HTTPS and keep request URLs out of logs.

## Documentation

- [API reference](docs/api-reference.md) covers all ten methods, request fields, response types, and delivery state codes.
- [Architecture and maintenance](docs/architecture.md) explains module responsibilities, request flow, and how to extend and test the SDK.

## Development

```sh
npm ci
npm test
npm run build
```

## GitHub Actions

The CI workflow runs the tests and TypeScript build on pushes to `main` and on pull requests.

## npm releases

The GitHub Actions workflow stages a public release of `@rineex/hi-sms` when a version tag matching `package.json` is pushed. You can also run **Stage npm release** manually with the package version to retry a release. The workflow installs from the lockfile, runs the tests, and builds the SDK before staging it.

Configure npm Trusted Publishing for owner `pourdaavar`, repository `hisms`, workflow `publish.yml`, and permission `npm stage publish`. After CI stages the version, an npm maintainer approves it with 2FA in **Staged Packages** on npmjs.com or with `npm stage approve <stage-id>`. [npm staged publishing](https://docs.npmjs.com/staged-publishing/)
