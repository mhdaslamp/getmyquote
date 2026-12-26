import { ServiceCategory } from '@/lib/constants';

export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface QuoteItem {
  id: string;
  requestId: string;
  userId?: string | null;
  provider?: UserSummary | null;
  amount: number;
  description: string | null;
  status: 'PENDING' | 'ACCEPTED' | string;
  createdAt: string;
}

export interface AcceptedQuoteItem extends QuoteItem {
  request: {
    id: string;
    title: string;
    category: ServiceCategory | string;
    budget: number;
    city: string;
  };
}

export interface QuoteMessage {
  id: string;
  quoteId: string;
  senderId: string;
  sender: UserSummary;
  content: string;
  createdAt: string;
}

export interface ServiceRequest {
  id: string;
  title: string;
  category: ServiceCategory | string;
  budget: number;
  city: string;
  userId?: string | null;
  user?: UserSummary | null;
  quotesCount: number;
  _count?: {
    quotes: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ServiceRequestDetail extends ServiceRequest {
  quotes: QuoteItem[];
}

export interface CreateRequestPayload {
  title: string;
  category: string;
  budget: number;
  city: string;
}

export interface CreateQuotePayload {
  requestId: string;
  amount: number;
  description?: string;
}

export interface RequestsStats {
  totalRequests: number;
  totalQuotations: number;
  acceptedQuotations: number;
}

export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
}
