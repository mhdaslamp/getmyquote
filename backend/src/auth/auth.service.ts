import * as crypto from 'crypto';
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthenticatedUser;
}

export interface TokenPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
  iat: number;
  exp: number;
}

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private getJwtSecret(): string {
    return process.env.JWT_SECRET || 'getmyquote-dev-secret-change-in-prod';
  }

  hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
    return `${salt}:${derivedKey}`;
  }

  verifyPassword(password: string, storedHash: string): boolean {
    const parts = storedHash.split(':');
    if (parts.length !== 2) {
      return false;
    }
    const [salt, keyHex] = parts;
    if (!salt || !keyHex) {
      return false;
    }
    const expectedBuffer = Buffer.from(keyHex, 'hex');
    const derivedBuffer = crypto.scryptSync(password, salt, 64);
    if (expectedBuffer.length !== derivedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuffer, derivedBuffer);
  }

  signToken(user: AuthenticatedUser): string {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        iat: now,
        exp: now + TOKEN_TTL_SECONDS,
      } satisfies TokenPayload),
    ).toString('base64url');

    const signature = crypto
      .createHmac('sha256', this.getJwtSecret())
      .update(`${header}.${payload}`)
      .digest('base64url');

    return `${header}.${payload}.${signature}`;
  }

  verifyToken(token: string): TokenPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Invalid authentication token.');
    }
    const [header, payload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', this.getJwtSecret())
      .update(`${header}.${payload}`)
      .digest('base64url');

    const actualBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSignature);
    if (
      actualBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(actualBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Invalid authentication token.');
    }

    let decoded: TokenPayload;
    try {
      decoded = JSON.parse(
        Buffer.from(payload, 'base64url').toString('utf8'),
      ) as TokenPayload;
    } catch {
      throw new UnauthorizedException('Malformed authentication token.');
    }

    const now = Math.floor(Date.now() / 1000);
    if (!decoded.sub || !decoded.exp || decoded.exp < now) {
      throw new UnauthorizedException('Authentication token has expired.');
    }

    return decoded;
  }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash: this.hashPassword(dto.password),
        role: 'BUYER',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    return {
      accessToken: this.signToken(user),
      user,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const userRecord = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!userRecord || !this.verifyPassword(dto.password, userRecord.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const user: AuthenticatedUser = {
      id: userRecord.id,
      email: userRecord.email,
      name: userRecord.name,
      role: userRecord.role,
    };

    return {
      accessToken: this.signToken(user),
      user,
    };
  }

  async getProfile(userId: string): Promise<AuthenticatedUser> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User account no longer exists.');
    }

    return user;
  }
}
