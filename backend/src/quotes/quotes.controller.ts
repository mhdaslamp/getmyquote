import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/auth.guard';
import { CreateMessageDto } from './dto/create-message.dto';
import { CreateQuoteDto } from './dto/create-quote.dto';
import {
  AcceptedQuoteResponse,
  AcceptedQuoteWithRequestResponse,
  QuoteMessageResponse,
  QuotesService,
} from './quotes.service';

@Controller('quotes')
@UseGuards(AuthGuard)
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createQuote(
    @Body() dto: CreateQuoteDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<AcceptedQuoteResponse> {
    return this.quotesService.createQuote(dto, req.user!.sub);
  }

  @Get('summary')
  async getSummary(): Promise<{ totalQuotations: number }> {
    const totalQuotations = await this.quotesService.countAll();
    return { totalQuotations };
  }

  @Get('accepted')
  async findAccepted(
    @Query('role') role: string | undefined,
    @Req() req: AuthenticatedRequest,
  ): Promise<AcceptedQuoteWithRequestResponse[]> {
    return this.quotesService.findAccepted(role, req.user?.sub);
  }

  @Patch(':id/accept')
  async acceptQuote(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<AcceptedQuoteResponse> {
    return this.quotesService.acceptQuote(id, req.user?.sub);
  }

  @Get(':id/messages')
  async getMessages(
    @Param('id') id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<QuoteMessageResponse[]> {
    return this.quotesService.getMessages(id, req.user!.sub);
  }

  @Post(':id/messages')
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(
    @Param('id') id: string,
    @Body() dto: CreateMessageDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<QuoteMessageResponse> {
    return this.quotesService.sendMessage(id, req.user!.sub, dto);
  }
}
