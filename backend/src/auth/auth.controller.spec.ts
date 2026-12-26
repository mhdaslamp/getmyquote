import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AllExceptionsFilter } from '../common/filters/all-exceptions.filter';
import { PrismaModule } from '../prisma/prisma.module';
import { PrismaService } from '../prisma/prisma.service';
import { AuthModule } from './auth.module';
import { AuthService } from './auth.service';

describe('Auth API (NestJS Integration Tests)', () => {
  let app: INestApplication;
  let authService: AuthService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [PrismaModule, AuthModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrismaService)
      .compile();

    app = moduleFixture.createNestApplication();
    authService = moduleFixture.get<AuthService>(AuthService);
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

  it('POST /auth/register creates a new user and returns a signed access token', async () => {
    mockPrismaService.user.findUnique.mockResolvedValueOnce(null);
    mockPrismaService.user.create.mockResolvedValueOnce({
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Emirates Tech LLC',
      email: 'founder@emiratestech.ae',
      role: 'BUYER',
    });

    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'Emirates Tech LLC',
        email: 'Founder@EmiratesTech.ae',
        password: 'securePassword123',
      })
      .expect(201);

    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user).toEqual({
      id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      name: 'Emirates Tech LLC',
      email: 'founder@emiratestech.ae',
      role: 'BUYER',
    });
  });

  it('POST /auth/login authenticates valid credentials and returns HTTP 200', async () => {
    const storedHash = authService.hashPassword('demo1234');
    mockPrismaService.user.findUnique.mockResolvedValueOnce({
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'UAE Demo Buyer',
      email: 'buyer@getmyquote.ae',
      passwordHash: storedHash,
      role: 'BUYER',
    });

    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'buyer@getmyquote.ae',
        password: 'demo1234',
      })
      .expect(200);

    expect(response.body.accessToken).toBeDefined();
    expect(response.body.user.email).toBe('buyer@getmyquote.ae');
  });

  it('POST /auth/login rejects invalid password with HTTP 401', async () => {
    const storedHash = authService.hashPassword('demo1234');
    mockPrismaService.user.findUnique.mockResolvedValueOnce({
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'UAE Demo Buyer',
      email: 'buyer@getmyquote.ae',
      passwordHash: storedHash,
      role: 'BUYER',
    });

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'buyer@getmyquote.ae',
        password: 'wrong-password',
      })
      .expect(401);
  });

  it('GET /auth/me requires Bearer token and returns user profile when valid', async () => {
    await request(app.getHttpServer()).get('/auth/me').expect(401);

    const token = authService.signToken({
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'UAE Demo Buyer',
      email: 'buyer@getmyquote.ae',
      role: 'BUYER',
    });

    mockPrismaService.user.findUnique.mockResolvedValueOnce({
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'UAE Demo Buyer',
      email: 'buyer@getmyquote.ae',
      role: 'BUYER',
    });

    const response = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(response.body).toEqual({
      id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      name: 'UAE Demo Buyer',
      email: 'buyer@getmyquote.ae',
      role: 'BUYER',
    });
  });
});
