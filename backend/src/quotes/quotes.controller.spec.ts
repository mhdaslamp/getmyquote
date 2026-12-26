import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthModule } from '../auth/auth.module';
import { AuthService } from '../auth/auth.service';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { QuotesModule } from './quotes.module';

describe('Quotes API (NestJS Integration Tests)', () => {
  let app: INestApplication;
  let authToken: string;

  const mockPrismaService = {
    request: {
      findUnique: jest.fn(),
    },
    quote: {
      count: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    message: {
      findMany: jest.fn(),
      create: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, AuthModule, QuotesModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    const authService = moduleFixture.get<AuthService>(AuthService);
    authToken = authService.signToken({
      id: 'test-user-id',
      email: 'testuser@gmail.com',
      name: 'Test User',
      role: 'BUYER',
    });

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('GET /quotes/accepted requires authentication and returns accepted quotes with request info', async () => {
    await request(app.getHttpServer()).get('/quotes/accepted').expect(401);

    mockPrismaService.quote.findMany.mockResolvedValueOnce([
      {
        id: 'quote-1',
        requestId: 'req-1',
        amount: 13200,
        description: 'Full DED mainland setup package.',
        status: 'ACCEPTED',
        createdAt: new Date('2026-12-26T08:00:00.000Z'),
        request: {
          id: 'req-1',
          title: 'Mainland LLC Company Formation',
          category: 'PRO Services & Company Setup',
          budget: 14500,
          city: 'Dubai',
        },
      },
    ]);

    const response = await request(app.getHttpServer())
      .get('/quotes/accepted')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toMatchObject({
      id: 'quote-1',
      amount: 13200,
      status: 'ACCEPTED',
      request: {
        id: 'req-1',
        title: 'Mainland LLC Company Formation',
        city: 'Dubai',
      },
    });
  });

  it('POST /quotes creates a quotation linked to current user and rejects quoting own request', async () => {
    mockPrismaService.request.findUnique.mockResolvedValueOnce({
      id: 'req-1',
      userId: 'other-user-id',
      title: 'Mainland LLC Company Formation',
    });
    mockPrismaService.quote.create.mockResolvedValueOnce({
      id: 'quote-new',
      requestId: 'req-1',
      userId: 'test-user-id',
      user: {
        id: 'test-user-id',
        name: 'Test User',
        email: 'testuser@gmail.com',
      },
      amount: 12500,
      description: 'Complete PRO setup within 5 working days.',
      status: 'PENDING',
      createdAt: new Date('2026-12-26T10:00:00.000Z'),
    });

    const response = await request(app.getHttpServer())
      .post('/quotes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        requestId: 'req-1',
        amount: 12500,
        description: 'Complete PRO setup within 5 working days.',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      id: 'quote-new',
      requestId: 'req-1',
      userId: 'test-user-id',
      amount: 12500,
      status: 'PENDING',
    });

    mockPrismaService.request.findUnique.mockResolvedValueOnce({
      id: 'req-own',
      userId: 'test-user-id',
      title: 'Own Request',
    });

    await request(app.getHttpServer())
      .post('/quotes')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        requestId: 'req-own',
        amount: 5000,
      })
      .expect(403);
  });

  it('GET & POST /quotes/:id/messages enforce participant access and persist chat messages', async () => {
    mockPrismaService.quote.findUnique.mockResolvedValueOnce({
      id: 'quote-1',
      userId: 'other-provider',
      status: 'ACCEPTED',
      request: { userId: 'another-buyer' },
    });

    await request(app.getHttpServer())
      .get('/quotes/quote-1/messages')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(403);

    mockPrismaService.quote.findUnique.mockResolvedValueOnce({
      id: 'quote-1',
      userId: 'other-provider',
      status: 'ACCEPTED',
      request: { userId: 'test-user-id' },
    });
    mockPrismaService.message.findMany.mockResolvedValueOnce([
      {
        id: 'msg-1',
        quoteId: 'quote-1',
        senderId: 'other-provider',
        sender: {
          id: 'other-provider',
          name: 'Provider LLC',
          email: 'provider@getmyquote.ae',
        },
        content: 'Hello, ready to start.',
        createdAt: new Date('2026-12-26T10:00:00.000Z'),
      },
    ]);

    const listRes = await request(app.getHttpServer())
      .get('/quotes/quote-1/messages')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(listRes.body).toHaveLength(1);
    expect(listRes.body[0].content).toBe('Hello, ready to start.');

    mockPrismaService.quote.findUnique.mockResolvedValueOnce({
      id: 'quote-1',
      userId: 'other-provider',
      status: 'ACCEPTED',
      request: { userId: 'test-user-id' },
    });
    mockPrismaService.message.create.mockResolvedValueOnce({
      id: 'msg-2',
      quoteId: 'quote-1',
      senderId: 'test-user-id',
      sender: {
        id: 'test-user-id',
        name: 'Test User',
        email: 'testuser@gmail.com',
      },
      content: 'Great, let us begin on Monday.',
      createdAt: new Date('2026-12-26T10:05:00.000Z'),
    });

    const createRes = await request(app.getHttpServer())
      .post('/quotes/quote-1/messages')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ content: 'Great, let us begin on Monday.' })
      .expect(201);

    expect(createRes.body).toMatchObject({
      id: 'msg-2',
      senderId: 'test-user-id',
      content: 'Great, let us begin on Monday.',
    });
  });
});
