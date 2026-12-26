import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { CreateQuoteDto } from './dto/create-quote.dto';

export interface QuoteUserSummary {
  id: string;
  name: string;
  email: string;
}

export interface AcceptedQuoteResponse {
  id: string;
  requestId: string;
  userId: string | null;
  provider?: QuoteUserSummary | null;
  amount: number;
  description: string | null;
  status: string;
  createdAt: Date;
}

export interface AcceptedQuoteWithRequestResponse extends AcceptedQuoteResponse {
  request: {
    id: string;
    title: string;
    category: string;
    budget: number;
    city: string;
  };
}

export interface QuoteMessageResponse {
  id: string;
  quoteId: string;
  senderId: string;
  sender: QuoteUserSummary;
  content: string;
  createdAt: Date;
}

@Injectable()
export class QuotesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns the total number of quotations across all requests.
   */
  async countAll(): Promise<number> {
    return this.prisma.quote.count();
  }

  /**
   * Returns the number of accepted quotations across all requests.
   */
  async countAccepted(): Promise<number> {
    return this.prisma.quote.count({
      where: { status: 'ACCEPTED' },
    });
  }

  async countForBuyer(userId: string): Promise<number> {
    return this.prisma.quote.count({
      where: { request: { userId } },
    });
  }

  async countAcceptedForBuyer(userId: string): Promise<number> {
    return this.prisma.quote.count({
      where: { status: 'ACCEPTED', request: { userId } },
    });
  }

  async countByProvider(userId: string): Promise<number> {
    return this.prisma.quote.count({
      where: { userId },
    });
  }

  async countAcceptedByProvider(userId: string): Promise<number> {
    return this.prisma.quote.count({
      where: { status: 'ACCEPTED', userId },
    });
  }

  /**
   * Returns the number of quotations associated with a specific request.
   */
  async countByRequestId(requestId: string): Promise<number> {
    return this.prisma.quote.count({
      where: { requestId },
    });
  }

  /**
   * Creates a new quotation submitted by an authenticated service provider.
   */
  async createQuote(
    dto: CreateQuoteDto,
    userId: string,
  ): Promise<AcceptedQuoteResponse> {
    const parentRequest = await this.prisma.request.findUnique({
      where: { id: dto.requestId },
    });

    if (!parentRequest) {
      throw new NotFoundException(
        `Service request with ID "${dto.requestId}" not found.`,
      );
    }

    if (parentRequest.userId && parentRequest.userId === userId) {
      throw new ForbiddenException(
        'You cannot submit a quotation for your own service request.',
      );
    }

    const created = await this.prisma.quote.create({
      data: {
        requestId: dto.requestId,
        userId,
        amount: dto.amount,
        description: dto.description || null,
        status: 'PENDING',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return {
      id: created.id,
      requestId: created.requestId,
      userId: created.userId ?? null,
      provider: created.user ?? null,
      amount: Number(created.amount),
      description: created.description,
      status: created.status,
      createdAt: created.createdAt,
    };
  }

  /**
   * Returns accepted quotations for the active role (buyer's requests or provider's submitted quotes).
   */
  async findAccepted(
    role?: string,
    currentUserId?: string,
  ): Promise<AcceptedQuoteWithRequestResponse[]> {
    const quotes = await this.prisma.quote.findMany({
      where: {
        status: 'ACCEPTED',
        ...(role === 'provider' && currentUserId
          ? { userId: currentUserId }
          : currentUserId
            ? { request: { userId: currentUserId } }
            : {}),
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        request: {
          select: {
            id: true,
            title: true,
            category: true,
            budget: true,
            city: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return quotes.map((quote) => ({
      id: quote.id,
      requestId: quote.requestId,
      userId: quote.userId ?? null,
      provider: quote.user ?? null,
      amount: Number(quote.amount),
      description: quote.description,
      status: quote.status,
      createdAt: quote.createdAt,
      request: {
        id: quote.request.id,
        title: quote.request.title,
        category: quote.request.category,
        budget: Number(quote.request.budget),
        city: quote.request.city,
      },
    }));
  }

  private async verifyChatParticipant(
    quoteId: string,
    currentUserId: string,
  ): Promise<void> {
    const quote = await this.prisma.quote.findUnique({
      where: { id: quoteId },
      include: {
        request: {
          select: { userId: true },
        },
      },
    });

    if (!quote) {
      throw new NotFoundException(`Quotation with ID "${quoteId}" not found.`);
    }

    if (quote.status !== 'ACCEPTED') {
      throw new BadRequestException(
        'Chat is only available for accepted quotations.',
      );
    }

    const isParticipant =
      quote.userId === currentUserId || quote.request.userId === currentUserId;
    if (!isParticipant) {
      throw new ForbiddenException(
        'You do not have permission to access this quotation chat.',
      );
    }
  }

  /**
   * Lists chat messages for an accepted quotation.
   */
  async getMessages(
    quoteId: string,
    currentUserId: string,
  ): Promise<QuoteMessageResponse[]> {
    await this.verifyChatParticipant(quoteId, currentUserId);

    const messages = await this.prisma.message.findMany({
      where: { quoteId },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return messages.map((msg) => ({
      id: msg.id,
      quoteId: msg.quoteId,
      senderId: msg.senderId,
      sender: msg.sender,
      content: msg.content,
      createdAt: msg.createdAt,
    }));
  }

  /**
   * Persists a new chat message on an accepted quotation.
   */
  async sendMessage(
    quoteId: string,
    currentUserId: string,
    dto: CreateMessageDto,
  ): Promise<QuoteMessageResponse> {
    await this.verifyChatParticipant(quoteId, currentUserId);

    const created = await this.prisma.message.create({
      data: {
        quoteId,
        senderId: currentUserId,
        content: dto.content,
      },
      include: {
        sender: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return {
      id: created.id,
      quoteId: created.quoteId,
      senderId: created.senderId,
      sender: created.sender,
      content: created.content,
      createdAt: created.createdAt,
    };
  }

  /**
   * Marks a quotation as ACCEPTED (only by the owner of the parent request).
   */
  async acceptQuote(
    id: string,
    currentUserId?: string,
  ): Promise<AcceptedQuoteResponse> {
    const existing = await this.prisma.quote.findUnique({
      where: { id },
      include: {
        request: {
          select: { userId: true },
        },
      },
    });
    if (!existing) {
      throw new NotFoundException(`Quotation with ID "${id}" not found.`);
    }

    if (currentUserId && existing.userId === currentUserId) {
      throw new ForbiddenException(
        'You cannot accept a quotation you submitted yourself.',
      );
    }

    if (
      currentUserId &&
      existing.request.userId &&
      existing.request.userId !== currentUserId
    ) {
      throw new ForbiddenException(
        'Only the request creator can accept quotations for this request.',
      );
    }

    const updated = await this.prisma.quote.update({
      where: { id },
      data: { status: 'ACCEPTED' },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return {
      id: updated.id,
      requestId: updated.requestId,
      userId: updated.userId ?? null,
      provider: updated.user ?? null,
      amount: Number(updated.amount),
      description: updated.description,
      status: updated.status,
      createdAt: updated.createdAt,
    };
  }
}
