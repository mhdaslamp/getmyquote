import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard, AuthenticatedRequest } from '../auth/auth.guard';
import { CreateRequestDto } from './dto/create-request.dto';
import { FilterRequestsDto } from './dto/filter-requests.dto';
import {
  RequestDetailResponse,
  RequestResponse,
  RequestsService,
  RequestsStatsResponse,
} from './requests.service';

@Controller('requests')
@UseGuards(AuthGuard)
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createRequestDto: CreateRequestDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<RequestResponse> {
    return this.requestsService.create(createRequestDto, req.user!.sub);
  }

  @Get('stats')
  async getStats(
    @Query('role') role: 'buyer' | 'provider' | undefined,
    @Req() req: AuthenticatedRequest,
  ): Promise<RequestsStatsResponse> {
    return this.requestsService.getStats(role, req.user?.sub);
  }

  @Get()
  async findAll(
    @Query() query: FilterRequestsDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<RequestResponse[]> {
    return this.requestsService.findAll(
      query.category,
      query.role,
      req.user?.sub,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<RequestDetailResponse> {
    return this.requestsService.findOne(id);
  }
}
