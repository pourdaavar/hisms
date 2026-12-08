import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HiSmsClient } from '../src/index.js';

const credentials = { username: 'test+user', password: 'test&password' };
const baseUrl = 'https://sms.example.test';
const errorModel = { errorCode: 0, message: null, timestamp: null };
const reference = '987654321123456789';
const originator = '50004123456789';
const destination = '09112223344';
const content = 'سلام & + ? #';
const fetchMock = vi.fn<(request: Request) => Promise<Response>>();
let client: HiSmsClient;

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockImplementation(async () => Response.json({ errorModel }));
  vi.stubGlobal('fetch', (request: Request) => fetchMock(request.clone()));
  client = new HiSmsClient({ baseUrl: baseUrl + '/', ...credentials });
});

afterEach(() => vi.unstubAllGlobals());

const oneToMany = { originator, content, destinations: [destination] };
const manyToMany = { originator, contents: [content], destinations: [destination] };
const oneToOne = { from: originator, to: destination, message: content };
const parameterized = { template: 'code+1', parameters: [content, '2'], destinations: [destination, '9120000000'] };
const filters = { afterId: reference, originator: destination, destination: originator, page: 0, size: 100, from: 0, to: 1, content, serviceTag: 'tag' };

describe('collection routes', () => {
  it.each([
    ['sendMessageOneToMany', () => client.sendOneToMany(oneToMany), oneToMany],
    ['sendMessageManyToMany', () => client.sendManyToMany(manyToMany), manyToMany],
    ['sendParameterizedMessage', () => client.sendParameterized(parameterized), parameterized],
    ['getReceivedMessages', () => client.getReceivedMessages(), {}],
    ['getUserInfo', () => client.getUserInfo(), {}],
    ['getMessageState', () => client.getMessageState(['42', null]), { ids: [42, null] }],
  ] as const)('POST %s', async (path, call, body) => {
    await call();
    const request = fetchMock.mock.calls[0][0];
    expect(request.method).toBe('POST');
    expect(request.url).toBe(`${baseUrl}/webservice/rest/${path}`);
    expect(request.headers.get('content-type')).toContain('application/json');
    expect(await request.json()).toEqual({ ...credentials, ...body });
  });

  it.each([
    ['sendOneToOne', () => client.sendOneToOne(oneToOne), oneToOne],
    ['v2/sendParameterizedMessage', () => client.sendParameterizedV2(parameterized), {
      template: parameterized.template, parameters: parameterized.parameters.join('^'),
      destinations: parameterized.destinations.join(','),
    }],
    ['getReceivedMessages', () => client.getReceivedMessagesViaGet(filters),
      Object.fromEntries(Object.entries(filters).map(([key, value]) => [key, String(value)]))],
    ['getUserInfo', () => client.getUserInfoViaGet(), {}],
  ] as const)('GET %s', async (path, call, query) => {
    await call();
    const request = fetchMock.mock.calls[0][0];
    const url = new URL(request.url);
    expect(request.method).toBe('GET');
    expect(url.origin + url.pathname).toBe(`${baseUrl}/webservice/rest/${path}`);
    expect(Object.fromEntries(url.searchParams)).toEqual({ ...credentials, ...query });
    expect(request.body).toBeNull();
  });
});

it('preserves exact references and serializes them as integer literals in state requests', async () => {
  fetchMock.mockResolvedValueOnce(new Response(`{"references":[${reference}],"errorModel":${JSON.stringify(errorModel)}}`));
  const sent = await client.sendOneToMany(oneToMany);
  expect(sent.references).toEqual([reference]);

  fetchMock.mockResolvedValueOnce(new Response(`{"states":[{"id":${reference},"state":-100},null,{"id":null,"state":null}]}`));
  const states = await client.getMessageState([sent.references![0], null]);
  expect(states.states).toEqual([{ id: reference, state: -100 }, null, { id: null, state: null }]);
  expect(await fetchMock.mock.calls[1][0].text()).toContain(`"ids":[${reference},null]`);
});

it('preserves exact received-message IDs and POST filter wire types', async () => {
  fetchMock.mockResolvedValueOnce(new Response(`{"result":{"data":[{"id":${reference},"destination":${originator},"originator":9112223344}]}}`));
  const response = await client.getReceivedMessages(filters);
  expect(response.result?.data[0]).toEqual({ id: reference, destination: originator, originator: '9112223344' });
  const body = await fetchMock.mock.calls[0][0].text();
  expect(body).toContain(`"afterId":${reference}`);
  expect(body).toContain(`"destination":${originator}`);
  expect(body).toContain('"originator":9112223344');
  expect(JSON.parse(body)).toMatchObject({ page: 0, from: 0, size: 100, to: 1, content, serviceTag: 'tag' });
});

it('omits unset GET filters', async () => {
  await client.getReceivedMessagesViaGet();
  expect(Object.fromEntries(new URL(fetchMock.mock.calls[0][0].url).searchParams)).toEqual(credentials);
});

it('returns a provider error envelope', async () => {
  const failure = { errorModel: { errorCode: 17, message: 'Rejected', timestamp: null } };
  fetchMock.mockResolvedValueOnce(Response.json(failure));
  await expect(client.getUserInfo()).resolves.toEqual(failure);
});

it('reports an HTTP error without retrying a GET send or exposing its query', async () => {
  fetchMock.mockResolvedValue(new Response(credentials.password, { status: 503 }));
  await expect(client.sendOneToOne(oneToOne)).rejects.toThrow(/^HiSMS request failed \(HTTP 503\)$/);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('sanitizes transport errors', async () => {
  fetchMock.mockRejectedValueOnce(new Error(credentials.password));
  await expect(client.getUserInfoViaGet()).rejects.toThrow(/^HiSMS request failed$/);
});

it.each(['{', ''])('rejects malformed or empty JSON (%j)', async (body) => {
  fetchMock.mockResolvedValueOnce(new Response(body));
  await expect(client.getUserInfo()).rejects.toThrow(/^HiSMS returned invalid JSON$/);
});
