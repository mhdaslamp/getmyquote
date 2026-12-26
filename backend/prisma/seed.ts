import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';
import { PrismaClient } from '@prisma/client';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function loadEnvIfMissing(): void {
  if (process.env.DATABASE_URL) {
    return;
  }
  const envPath = path.resolve(__dirname, '../.env');
  if (!fs.existsSync(envPath)) {
    return;
  }
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) {
      continue;
    }
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvIfMissing();

const prisma = new PrismaClient();

const SEED_REQUESTS = [
  {
    ownerKey: 'testuser',
    title: 'Mainland LLC Company Formation & Trade License Renewal',
    category: 'PRO Services & Company Setup',
    budget: 14500,
    city: 'Dubai',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3),
    quotes: [
      {
        amount: 13200,
        description: 'Full DED mainland setup including MOA typing and initial approval.',
        status: 'ACCEPTED',
        providerKey: 'provider',
      },
      {
        amount: 14000,
        description: 'End-to-end PRO package with 2 investor visas and trade license.',
        status: 'PENDING',
        providerKey: 'buyer',
      },
      {
        amount: 14800,
        description: 'Fast-track 5-day business licensing and Emirates ID coordination.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'buyer',
    title: 'UAE Corporate Tax Registration & First Year Filing Advisory',
    category: 'Tax & Compliance',
    budget: 6500,
    city: 'Abu Dhabi',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 9),
    quotes: [
      {
        amount: 5800,
        description: 'FTA corporate tax registration plus quarterly VAT reconciliation review.',
        status: 'ACCEPTED',
        providerKey: 'provider',
      },
      {
        amount: 6400,
        description: 'Dedicated tax advisor for ADGM entity compliance and tax return prep.',
        status: 'PENDING',
        providerKey: 'testuser',
      },
    ],
  },
  {
    ownerKey: 'buyer',
    title: 'Monthly Cloud Bookkeeping & Financial Statements (Zoho Books)',
    category: 'Accounts & Bookkeeping',
    budget: 3800,
    city: 'Sharjah',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
    quotes: [
      {
        amount: 3200,
        description: 'Monthly reconciliation, payroll journal entries, and P&L reporting.',
        status: 'PENDING',
        providerKey: 'provider',
      },
      {
        amount: 3600,
        description: 'Full Zoho Books management with FTA audit-ready documentation.',
        status: 'PENDING',
        providerKey: 'testuser',
      },
      {
        amount: 3750,
        description: 'Dedicated senior accountant with weekly cash-flow summaries.',
        status: 'PENDING',
        providerKey: 'provider',
      },
      {
        amount: 4000,
        description: 'Bookkeeping plus year-end external audit preparation.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'testuser',
    title: 'Corporate Multi-Currency Bank Account Opening Assistance',
    category: 'Banking Services',
    budget: 5000,
    city: 'Dubai',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    quotes: [],
  },
  {
    ownerKey: 'buyer',
    title: 'B2B Customer Portal & ERP Integration Development',
    category: 'Software & IT',
    budget: 28000,
    city: 'Dubai',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    quotes: [
      {
        amount: 25500,
        description: 'Next.js customer portal integrated with Odoo APIs and SSO.',
        status: 'ACCEPTED',
        providerKey: 'testuser',
      },
      {
        amount: 27900,
        description: 'Custom web portal with role-based access and 3 months SLA support.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'buyer',
    title: 'LinkedIn Lead Generation & Arabic/English SEO Campaign',
    category: 'Digital Marketing',
    budget: 9500,
    city: 'Abu Dhabi',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4),
    quotes: [
      {
        amount: 8900,
        description: '3-month bilingual SEO + B2B paid search management.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'testuser',
    title: 'Technical Recruitment for 4 Senior Logistics Coordinators',
    category: 'HR & Staffing',
    budget: 18000,
    city: 'Ras Al Khaimah',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    quotes: [],
  },
  {
    ownerKey: 'buyer',
    title: 'Group Medical & Workmen Compensation Insurance for 25 Staff',
    category: 'Insurance',
    budget: 42000,
    city: 'Ajman',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6),
    quotes: [
      {
        amount: 39500,
        description: 'Comprehensive UAE network coverage with dental and optical.',
        status: 'ACCEPTED',
        providerKey: 'provider',
      },
      {
        amount: 41200,
        description: 'DHA/DOH compliant corporate medical policy with zero waiting period.',
        status: 'PENDING',
        providerKey: 'testuser',
      },
      {
        amount: 43000,
        description: 'Enhanced regional coverage including workmen compensation.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'buyer',
    title: 'Commercial Lease Agreement Review & Supplier Contract Drafting',
    category: 'Legal Services',
    budget: 7500,
    city: 'Fujairah',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    quotes: [
      {
        amount: 7200,
        description: 'Bilingual contract review and risk redlining by UAE legal counsel.',
        status: 'PENDING',
        providerKey: 'provider',
      },
    ],
  },
  {
    ownerKey: 'buyer',
    title: 'ISO 9001 Quality Management Certification & Internal Audit',
    category: 'Other Business Services',
    budget: 12000,
    city: 'Umm Al Quwain',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 8),
    quotes: [],
  },
];

async function main(): Promise<void> {
  console.log('Seeding GetMyQuote database...');

  const buyerUser = await prisma.user.upsert({
    where: { email: 'buyer@getmyquote.ae' },
    update: {},
    create: {
      email: 'buyer@getmyquote.ae',
      name: 'UAE Demo Buyer',
      passwordHash: hashPassword('demo1234'),
      role: 'BUYER',
    },
  });

  const testUser = await prisma.user.upsert({
    where: { email: 'testuser@gmail.com' },
    update: {
      passwordHash: hashPassword('test123'),
    },
    create: {
      email: 'testuser@gmail.com',
      name: 'Test User',
      passwordHash: hashPassword('test123'),
      role: 'BUYER',
    },
  });

  const providerUser = await prisma.user.upsert({
    where: { email: 'provider@getmyquote.ae' },
    update: {},
    create: {
      email: 'provider@getmyquote.ae',
      name: 'Emirates Pro Services LLC',
      passwordHash: hashPassword('demo1234'),
      role: 'PROVIDER',
    },
  });

  const usersByKey: Record<string, string> = {
    buyer: buyerUser.id,
    testuser: testUser.id,
    provider: providerUser.id,
  };

  const existingCount = await prisma.request.count();
  if (existingCount > 0) {
    console.log(
      `Database already contains ${existingCount} requests. Clearing existing seed data...`,
    );
    await prisma.message.deleteMany();
    await prisma.quote.deleteMany();
    await prisma.request.deleteMany();
  }

  for (const item of SEED_REQUESTS) {
    const { quotes, ownerKey, ...requestData } = item;
    const createdRequest = await prisma.request.create({
      data: {
        ...requestData,
        userId: usersByKey[ownerKey],
        quotes: {
          create: quotes.map(({ providerKey, ...quoteData }) => ({
            ...quoteData,
            userId: usersByKey[providerKey],
          })),
        },
      },
      include: {
        quotes: true,
      },
    });

    const acceptedQuote = createdRequest.quotes.find(
      (quote) => quote.status === 'ACCEPTED',
    );
    if (acceptedQuote && acceptedQuote.userId && createdRequest.userId) {
      await prisma.message.createMany({
        data: [
          {
            quoteId: acceptedQuote.id,
            senderId: acceptedQuote.userId,
            content:
              'Thank you for accepting our quotation. Please share your trade license copy or preferred kickoff date.',
            createdAt: new Date(Date.now() - 1000 * 60 * 45),
          },
          {
            quoteId: acceptedQuote.id,
            senderId: createdRequest.userId,
            content:
              'Thanks! We are ready to start this week. Please send over the onboarding checklist.',
            createdAt: new Date(Date.now() - 1000 * 60 * 20),
          },
        ],
      });
    }
  }

  const totalRequests = await prisma.request.count();
  const totalQuotes = await prisma.quote.count();
  const totalMessages = await prisma.message.count();

  console.log(
    `Seeding complete: inserted ${totalRequests} requests, ${totalQuotes} quotes, ${totalMessages} messages, and linked demo users.`,
  );
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
