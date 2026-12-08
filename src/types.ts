export interface HiSmsOptions {
  baseUrl: string;
  username: string;
  password: string;
}

export interface ErrorModel {
  errorCode: number;
  message: string | null;
  timestamp: number | string | null;
}

export interface SendResponse {
  errorModel: ErrorModel;
  references?: Array<string | null>;
}

export interface OneToManyInput {
  originator: string;
  content: string;
  destinations: readonly string[];
}

export interface ManyToManyInput {
  originator: string;
  contents: readonly string[];
  destinations: readonly string[];
}

export interface OneToOneInput {
  from: string;
  to: string;
  message: string;
}

export interface ParameterizedInput {
  template: string;
  parameters: readonly string[];
  destinations: readonly string[];
}

export interface ReceivedMessageFilters {
  page?: number;
  size?: number;
  afterId?: string;
  /** Unix timestamp in milliseconds. */
  from?: number;
  /** Unix timestamp in milliseconds. */
  to?: number;
  destination?: string;
  originator?: string;
  content?: string;
  serviceTag?: string;
}

export interface ReceivedMessagesResponse {
  errorModel: ErrorModel;
  result?: {
    recordsTotal: number;
    recordsFiltered: number;
    data: Array<{
      id: string;
      content: string;
      destination: string;
      originator: string;
      insertDate: number;
    }>;
  };
}

export interface UserInfoResponse {
  errorModel: ErrorModel;
  userInfo?: { credit: number };
}

export interface MessageStateResponse {
  errorModel: ErrorModel;
  states?: Array<{ id: string | null; state: number | null } | null>;
}
