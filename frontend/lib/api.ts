import { AUTH_STORAGE_KEY } from '@/lib/constants';
import {
  AcceptedQuoteItem,
  ApiErrorResponse,
  CreateQuotePayload,
  CreateRequestPayload,
  QuoteItem,
  QuoteMessage,
  RequestsStats,
  ServiceRequest,
  ServiceRequestDetail,
} from '@/types/request';

export function getStoredAuthToken(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as { accessToken?: string };
    return typeof parsed.accessToken === 'string' && parsed.accessToken
      ? parsed.accessToken
      : null;
  } catch {
    return null;
  }
}

export function getStoredAuthUserId(): string | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as { user?: { id?: string } };
    return typeof parsed.user?.id === 'string' && parsed.user.id
      ? parsed.user.id
      : null;
  } catch {
    return null;
  }
}

export function clearStoredAuthSession(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
}

function buildAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = getStoredAuthToken();
  return token
    ? { ...extra, Authorization: `Bearer ${token}` }
    : extra;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') ||
  'http://localhost:3001';

export class ApiClientError extends Error {
  statusCode: number;
  details: string[];

  constructor(message: string, statusCode: number, details: string[] = []) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  if (response.status === 401) {
    clearStoredAuthSession();
  }
  try {
    const data = (await response.json()) as Partial<ApiErrorResponse>;
    const messages = Array.isArray(data.message)
      ? data.message
      : data.message
        ? [data.message]
        : [`Request failed with status ${response.status}`];

    return new ApiClientError(
      messages[0] || `Request failed with status ${response.status}`,
      data.statusCode || response.status,
      messages,
    );
  } catch {
    return new ApiClientError(
      `Unable to complete request (HTTP ${response.status}).`,
      response.status,
    );
  }
}

export async function fetchServiceRequests(
  category?: string,
  role?: 'buyer' | 'provider',
): Promise<ServiceRequest[]> {
  const url = new URL(`${API_BASE_URL}/requests`);
  if (category && category !== 'All Categories') {
    url.searchParams.set('category', category);
  }
  if (role) {
    url.searchParams.set('role', role);
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the GetMyQuote API server. Please ensure the backend service is running.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as ServiceRequest[];
}

export async function fetchRequestStats(
  role?: 'buyer' | 'provider',
): Promise<RequestsStats> {
  const url = new URL(`${API_BASE_URL}/requests/stats`);
  if (role) {
    url.searchParams.set('role', role);
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the GetMyQuote API server.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as RequestsStats;
}

export async function createServiceRequest(
  payload: CreateRequestPayload,
): Promise<ServiceRequest> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/requests`, {
      method: 'POST',
      headers: buildAuthHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      'Network error while submitting your request. Please check your connection and try again.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as ServiceRequest;
}

export async function fetchServiceRequestById(
  id: string,
): Promise<ServiceRequestDetail> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/requests/${id}`, {
      method: 'GET',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError(
      'Unable to load quotation details from the server.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as ServiceRequestDetail;
}

export async function acceptQuote(quoteId: string): Promise<QuoteItem> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/quotes/${quoteId}/accept`, {
      method: 'PATCH',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
    });
  } catch {
    throw new ApiClientError(
      'Unable to accept quotation right now. Please try again.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as QuoteItem;
}

export async function fetchAcceptedQuotes(
  role?: 'buyer' | 'provider',
): Promise<AcceptedQuoteItem[]> {
  const url = new URL(`${API_BASE_URL}/quotes/accepted`);
  if (role) {
    url.searchParams.set('role', role);
  }

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: 'GET',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError(
      'Unable to load accepted quotations from the server.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as AcceptedQuoteItem[];
}

export async function createQuote(
  payload: CreateQuotePayload,
): Promise<QuoteItem> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/quotes`, {
      method: 'POST',
      headers: buildAuthHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      'Unable to submit your quotation right now. Please try again.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as QuoteItem;
}

export async function fetchQuoteMessages(
  quoteId: string,
): Promise<QuoteMessage[]> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/quotes/${quoteId}/messages`, {
      method: 'GET',
      headers: buildAuthHeaders({
        Accept: 'application/json',
      }),
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError('Unable to load chat messages.', 0);
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as QuoteMessage[];
}

export async function sendQuoteMessage(
  quoteId: string,
  content: string,
): Promise<QuoteMessage> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/quotes/${quoteId}/messages`, {
      method: 'POST',
      headers: buildAuthHeaders({
        'Content-Type': 'application/json',
        Accept: 'application/json',
      }),
      body: JSON.stringify({ content }),
    });
  } catch {
    throw new ApiClientError('Unable to send message right now.', 0);
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as QuoteMessage;
}

export async function loginUser(payload: LoginPayload): Promise<AuthSession> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the GetMyQuote authentication service.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as AuthSession;
}

export async function registerUser(
  payload: RegisterPayload,
): Promise<AuthSession> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiClientError(
      'Unable to reach the GetMyQuote authentication service.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as AuthSession;
}

export async function fetchCurrentUser(accessToken: string): Promise<AuthUser> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });
  } catch {
    throw new ApiClientError(
      'Unable to verify your session with the server.',
      0,
    );
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as AuthUser;
}
