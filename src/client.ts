import { KyTransport } from './ky-transport.js';
import type {
  HiSmsOptions,
  ManyToManyInput,
  MessageStateResponse,
  OneToManyInput,
  OneToOneInput,
  ParameterizedInput,
  ReceivedMessageFilters,
  ReceivedMessagesResponse,
  SendResponse,
  UserInfoResponse,
} from './types.js';
import { encodeMessageIds, encodeReceivedFilters } from './wire-format.js';

/** Client for the HiSMS REST web service. */
export class HiSmsClient {
  private readonly transport: KyTransport;

  constructor(options: HiSmsOptions) {
    this.transport = new KyTransport(options);
  }

  sendOneToMany(input: OneToManyInput): Promise<SendResponse> {
    return this.transport.request('POST', 'sendMessageOneToMany', input);
  }

  sendManyToMany(input: ManyToManyInput): Promise<SendResponse> {
    return this.transport.request('POST', 'sendMessageManyToMany', input);
  }

  sendOneToOne(input: OneToOneInput): Promise<SendResponse> {
    return this.transport.request('GET', 'sendOneToOne', input);
  }

  sendParameterized(input: ParameterizedInput): Promise<SendResponse> {
    return this.transport.request('POST', 'sendParameterizedMessage', input);
  }

  sendParameterizedV2(input: ParameterizedInput): Promise<SendResponse> {
    return this.transport.request('GET', 'v2/sendParameterizedMessage', {
      template: input.template,
      destinations: input.destinations.join(','),
      parameters: input.parameters.join('^'),
    });
  }

  getReceivedMessages(filters: ReceivedMessageFilters = {}): Promise<ReceivedMessagesResponse> {
    return this.transport.request('POST', 'getReceivedMessages', encodeReceivedFilters(filters));
  }

  getReceivedMessagesViaGet(filters: ReceivedMessageFilters = {}): Promise<ReceivedMessagesResponse> {
    return this.transport.request('GET', 'getReceivedMessages', filters);
  }

  getUserInfo(): Promise<UserInfoResponse> {
    return this.transport.request('POST', 'getUserInfo');
  }

  getUserInfoViaGet(): Promise<UserInfoResponse> {
    return this.transport.request('GET', 'getUserInfo');
  }

  getMessageState(ids: readonly (string | null)[]): Promise<MessageStateResponse> {
    return this.transport.request('POST', 'getMessageState', {
      ids: encodeMessageIds(ids),
    });
  }
}
