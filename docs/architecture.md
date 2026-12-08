# SDK architecture

| Module | Responsibility |
| --- | --- |
| `src/index.ts` | Package entry point and public exports. |
| `src/client.ts` | **Facade.** `HiSmsClient` exposes typed operations and maps them to provider routes and payloads. |
| `src/ky-transport.ts` | **Adapter.** `KyTransport` configures Ky, applies credentials, sends requests, and normalizes transport and HTTP failures. |
| `src/wire-format.ts` | Pure encoding and decoding for the provider’s numeric identifiers. |
| `src/types.ts` | Public TypeScript contracts shared by the facade and internal modules. |

The facade creates and delegates to one transport instance per client. The transport and facade both use the wire-format functions. Consumers import the facade and types from the package root.

## Request flow

1. The facade selects the HTTP method and provider route and prepares route-specific fields.
2. The transport attaches credentials to the POST body or GET query. Ky sends one request without following redirects.
3. For a successful HTTP response, the transport reads the raw response text. The decoder uses the original JSON number tokens for references and identifiers so large numbers remain exact.
4. The facade returns the typed provider envelope. Callers interpret `errorModel` and any result fields.

The collection’s only numeric response array contains message references. If a future endpoint adds another numeric array, make reference decoding field-specific before adding that endpoint.

## Maintenance and verification

1. Record the method, path, credential placement, and expected response from the provider contract.
2. Add the typed operation in the facade. Add public types to `src/types.ts` and export them in `src/index.ts` when needed.
3. Put provider-specific numeric encoding in the wire-format module and shared HTTP behavior in the transport.
4. Update the API reference and add a Vitest fixture that verifies the outgoing request and the returned response.

Run `npm ci`, `npm test`, and `npm run build` from the repository root. Tests exercise the package entry point with a mocked network boundary while running real Ky request construction. The build emits ESM and TypeScript declarations to `dist/`. Run `npm pack --dry-run` to inspect the published files.
