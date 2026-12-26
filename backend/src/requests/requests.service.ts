import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { QuotesService } from '../quotes/quotes.service';
import { CreateRequestDto } from './dto/create-request.dto';

export interface UserSummary {
  id: string;
  name: string;
  email: string;
}

export interface QuoteResponse {
  id: string;
  requestId: string;
  userId: string | null;
  provider?: UserSummary | null;
  amount: number;
  description: string | null;
  status: string;
  createdAt: Date;
}

export interface RequestResponse {
  id: string;
  title: string;
  category: string;
  budget: number;
  city: string;
  userId: string | null;
  user?: UserSummary | null;
  quotesCount: number;
  _count: {
    quotes: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface RequestDetailResponse extends RequestResponse {
  quotes: QuoteResponse[];
}

export interface RequestsStatsResponse {
  totalRequests: number;
  totalQuotations: number;
  acceptedQuotations: number;
}

type RequestWithRelations = Prisma.RequestGetPayload<{
  include: {
    _count: {
      select: { quotes: true };
    };
    user: {
      select: { id: true; name: true; email: true };
    };
  };
}>;

@Injectable()
export class RequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly quotesService: QuotesService,
  ) {}

  private formatRequest(record: RequestWithRelations): RequestResponse {
    const quotesCount = record._count?.quotes ?? 0;

    return {
      id: record.id,
      title: record.title,
      category: record.category,
      budget: Number(record.budget),
      city: record.city,
      userId: record.userId ?? null,
      user: record.user ?? null,
      quotesCount,
      _count: {
        quotes: quotesCount,
      },
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
  }

  /**
   * Creates a new B2B service request linked to the authenticated user.
   */
  async create(dto: CreateRequestDto, userId: string): Promise<RequestResponse> {
    const created = await this.prisma.request.create({
      data: {
        title: dto.title,
        category: dto.category,
        budget: dto.budget,
        city: dto.city,
        userId,
      },
      include: {
        _count: {
          select: { quotes: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return this.formatRequest(created);
  }

  /**
   * Returns service requests, optionally filtered by category and excluding own requests in provider mode.
   */
  async findAll(
    category?: string,
    role?: 'buyer' | 'provider',
    currentUserId?: string,
  ): Promise<RequestResponse[]> {
    const normalizedCategory =
      category && category !== 'All Categories' ? category.trim() : undefined;

    const where: Prisma.RequestWhereInput = {};
    if (normalizedCategory) {
      where.category = normalizedCategory;
    }
    if (role === 'provider' && currentUserId) {
      where.OR = [{ userId: { not: currentUserId } }, { userId: null }];
    } else if (currentUserId) {
      where.userId = currentUserId;
    }

    const requests = await this.prisma.request.findMany({
      where: Object.keys(where).length > 0 ? where : undefined,
      include: {
        _count: {
          select: { quotes: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return requests.map((req) => this.formatRequest(req));
  }

  /**
   * Returns a single service request by ID along with its quotation count and quote details.
   */
  async findOne(id: string): Promise<RequestDetailResponse> {
    const request = await this.prisma.request.findUnique({
      where: { id },
      include: {
        _count: {
          select: { quotes: true },
        },
        user: {
          select: { id: true, name: true, email: true },
        },
        quotes: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!request) {
      throw new NotFoundException(`Service request with ID "${id}" not found.`);
    }

    const base = this.formatRequest(request);
    return {
      ...base,
      quotes: (request.quotes ?? []).map((quote) => ({
        id: quote.id,
        requestId: quote.requestId,
        userId: quote.userId ?? null,
        provider: quote.user ?? null,
        amount: Number(quote.amount),
        description: quote.description,
        status: quote.status,
        createdAt: quote.createdAt,
      })),
    };
  }

  /**
   * Returns aggregate counts scoped to the current user and active role.
   */
  async getStats(
    role?: 'buyer' | 'provider',
    currentUserId?: string,
  ): Promise<RequestsStatsResponse> {
    if (role === 'provider' && currentUserId) {
      const [totalRequests, totalQuotations, acceptedQuotations] =
        await Promise.all([
          this.prisma.request.count({
            where: {
              OR: [{ userId: { not: currentUserId } }, { userId: null }],
            },
          }),
          this.quotesService.countByProvider(currentUserId),
          this.quotesService.countAcceptedByProvider(currentUserId),
        ]);

      return {
        totalRequests,
        totalQuotations,
        acceptedQuotations,
      };
    }

    if (currentUserId) {
      const [totalRequests, totalQuotations, acceptedQuotations] =
        await Promise.all([
          this.prisma.request.count({
            where: { userId: currentUserId },
          }),
          this.quotesService.countForBuyer(currentUserId),
          this.quotesService.countAcceptedForBuyer(currentUserId),
        ]);

      return {
        totalRequests,
        totalQuotations,
        acceptedQuotations,
      };
    }

    const [totalRequests, totalQuotations, acceptedQuotations] =
      await Promise.all([
        this.prisma.request.count(),
        this.quotesService.countAll(),
        this.quotesService.countAccepted(),
      ]);

    return {
      totalRequests,
      totalQuotations,
      acceptedQuotations,
    };
  }
}
