import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthModule } from '../auth/auth.module';
import { AuthService } from '../auth/auth.service';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { QuotesModule } from '../quotes/quotes.module';
import { RequestsModule } from './requests.module';

describe('Requests API (NestJS Integration Tests)', () => {
  let app: INestApplication;
  let authToken: string;

  const sampleRequests = [
    {
      id: '11111111-1111-4111-8111-111111111111',
      title: 'Website Development for Startup',
      category: 'Software & IT',
      budget: 5000,
      city: 'Dubai',
      createdAt: new Date('2026-12-20T10:00:00.000Z'),
      updatedAt: new Date('2026-12-20T10:00:00.000Z'),
      _count: { quotes: 2 },
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      title: 'Corporate Tax Advisory',
      category: 'Tax & Compliance',
      budget: 7500,
      city: 'Abu Dhabi',
      createdAt: new Date('2026-12-19T09:00:00.000Z'),
      updatedAt: new Date('2026-12-19T09:00:00.000Z'),
      _count: { quotes: 0 },
    },
  ];

  const mockPrismaService = {
    request: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    quote: {
      count: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, AuthModule, QuotesModule, RequestsModule],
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

  it('Test 1: POST /requests creates a request with valid input and returns HTTP 201', async () => {
    const payload = {
      title: 'Website Development for Startup',
      category: 'Software & IT',
      budget: 5000,
      city: 'Dubai',
    };

    const createdRecord = {
      id: '33333333-3333-4333-8333-333333333333',
      ...payload,
      userId: 'test-user-id',
      user: {
        id: 'test-user-id',
        name: 'Test User',
        email: 'testuser@gmail.com',
      },
      createdAt: new Date('2026-12-26T08:00:00.000Z'),
      updatedAt: new Date('2026-12-26T08:00:00.000Z'),
      _count: { quotes: 0 },
    };

    mockPrismaService.request.create.mockResolvedValueOnce(createdRecord);

    const response = await request(app.getHttpServer())
      .post('/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .send(payload)
      .expect(201);

    expect(mockPrismaService.request.create).toHaveBeenCalledWith({
      data: {
        ...payload,
        userId: 'test-user-id',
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
    expect(response.body).toMatchObject({
      id: createdRecord.id,
      title: 'Website Development for Startup',
      category: 'Software & IT',
      budget: 5000,
      city: 'Dubai',
      quotesCount: 0,
      _count: { quotes: 0 },
    });
  });

  it('Test 2: POST /requests with invalid budget returns HTTP 400 with validation error', async () => {
    const negativeBudgetResponse = await request(app.getHttpServer())
      .post('/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'ERP Implementation',
        category: 'Software & IT',
        budget: -500,
        city: 'Dubai',
      })
      .expect(400);

    expect(negativeBudgetResponse.body.statusCode).toBe(400);
    expect(negativeBudgetResponse.body.message).toEqual(
      expect.arrayContaining([
        expect.stringContaining('Budget must be a positive number'),
      ]),
    );

    const zeroBudgetResponse = await request(app.getHttpServer())
      .post('/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'ERP Implementation',
        category: 'Software & IT',
        budget: 0,
        city: 'Dubai',
      })
      .expect(400);

    expect(zeroBudgetResponse.body.statusCode).toBe(400);
    expect(mockPrismaService.request.create).not.toHaveBeenCalled();
  });

  it('Test 3: GET /requests?category=... returns only requests matching the requested category', async () => {
    const targetCategory = 'Software & IT';
    const filteredRecords = sampleRequests.filter(
      (item) => item.category === targetCategory,
    );

    mockPrismaService.request.findMany.mockImplementationOnce(
      async (args: { where?: { category?: string } }) => {
        if (args?.where?.category) {
          return sampleRequests.filter(
            (item) => item.category === args.where?.category,
          );
        }
        return sampleRequests;
      },
    );

    const response = await request(app.getHttpServer())
      .get('/requests')
      .set('Authorization', `Bearer ${authToken}`)
      .query({ category: targetCategory })
      .expect(200);

    expect(mockPrismaService.request.findMany).toHaveBeenCalledWith({
      where: { category: targetCategory, userId: 'test-user-id' },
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
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body).toHaveLength(filteredRecords.length);
    expect(
      response.body.every(
        (item: { category: string }) => item.category === targetCategory,
      ),
    ).toBe(true);
    expect(response.body[0].quotesCount).toBe(2);
  });

  it('Test 4: GET /requests/:id returns 404 when request does not exist', async () => {
    mockPrismaService.request.findUnique.mockResolvedValueOnce(null);

    const response = await request(app.getHttpServer())
      .get('/requests/non-existent-id')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(404);

    expect(response.body.statusCode).toBe(404);
    expect(response.body.message).toContain('not found');
  });

  it('Test 5: Protected /requests endpoints reject unauthenticated requests with HTTP 401', async () => {
    await request(app.getHttpServer()).get('/requests').expect(401);
    await request(app.getHttpServer()).get('/requests/stats').expect(401);
    await request(app.getHttpServer())
      .post('/requests')
      .send({
        title: 'Unauthorized Request',
        category: 'Software & IT',
        budget: 5000,
        city: 'Dubai',
      })
      .expect(401);
  });

  it('Test 6: GET /requests/:id returns request details along with received quotations', async () => {
    const detailedRecord = {
      ...sampleRequests[0],
      quotes: [
        {
          id: 'quote-1',
          requestId: sampleRequests[0].id,
          amount: 4800,
          description: 'Full-stack delivery in 3 weeks.',
          status: 'ACCEPTED',
          createdAt: new Date('2026-12-21T10:00:00.000Z'),
        },
      ],
    };

    mockPrismaService.request.findUnique.mockResolvedValueOnce(detailedRecord);

    const response = await request(app.getHttpServer())
      .get(`/requests/${sampleRequests[0].id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(response.body.id).toBe(sampleRequests[0].id);
    expect(response.body.quotes).toHaveLength(1);
    expect(response.body.quotes[0]).toMatchObject({
      id: 'quote-1',
      amount: 4800,
      description: 'Full-stack delivery in 3 weeks.',
      status: 'ACCEPTED',
    });
  });

  it('Test 7: GET /requests?role=provider excludes requests created by the current user', async () => {
    mockPrismaService.request.findMany.mockResolvedValueOnce([]);

    await request(app.getHttpServer())
      .get('/requests')
      .query({ role: 'provider' })
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(mockPrismaService.request.findMany).toHaveBeenCalledWith({
      where: {
        OR: [{ userId: { not: 'test-user-id' } }, { userId: null }],
      },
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
  });
});
