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
## npm releases

Semantic-release runs on `main` after tests and the TypeScript build pass. It uses Conventional Commits since the last release tag to choose the next version. A `fix:` produces a patch, a `feat:` produces a minor release, and a breaking change produces a major release. The workflow stages the new package on npm, then creates the Git tag and GitHub release notes. The version is set in CI for the package upload.

The npm Trusted Publisher for `@rineex/hi-sms` uses owner `pourdaavar`, repository `hisms`, workflow `publish.yml`, and permission `npm stage publish`. An npm maintainer approves each staged version with 2FA in **Staged Packages** on npmjs.com or with `npm stage approve <stage-id>`. [npm staged publishing](https://docs.npmjs.com/staged-publishing/)

If staging fails, rerun **Semantic release** on `main`. If npm accepted a stage but GitHub failed before creating the tag, review the existing stage and reject it before retrying the workflow for that version.

## License

[Apache License 2.0](LICENSE)
