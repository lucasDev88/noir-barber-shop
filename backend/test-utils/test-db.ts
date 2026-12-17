import { PrismaClient } from '@prisma/client';
import { execSync } from 'child_process';
import * as path from 'path';
import { createRequire } from 'module';

// Testcontainers will be loaded dynamically only when needed
// Using createRequire to avoid Vite transformation issues
const require = createRequire(import.meta.url);
let PostgreSqlContainerClass: any = null;

function loadPostgreSqlContainer(): any {
  if (!PostgreSqlContainerClass) {
    const testcontainers = require('@testcontainers/postgresql');
    PostgreSqlContainerClass = testcontainers.PostgreSqlContainer;
  }
  return PostgreSqlContainerClass;
}

let container: any = null;
let testPrismaClient: PrismaClient | null = null;
let databaseUrl: string | null = null;

export async function setupTestDatabase(): Promise<{ prisma: PrismaClient; url: string }> {
  if (container && testPrismaClient && databaseUrl) {
    return { prisma: testPrismaClient, url: databaseUrl };
  }

  const PostgreSqlContainer = loadPostgreSqlContainer();

  // Start PostgreSQL container
  container = await new PostgreSqlContainer('postgres:16-alpine')
    .withDatabase('test_db')
    .withUsername('test_user')
    .withPassword('test_password')
    .start();

  databaseUrl = container.getConnectionUri();

  // Set DATABASE_URL for Prisma
  process.env.DATABASE_URL = databaseUrl;

  // Create Prisma client with test database URL
  testPrismaClient = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl,
      },
    },
    log: ['error', 'warn'],
  });

  // Run migrations
  try {
    execSync('npx prisma migrate deploy', {
      cwd: path.resolve(__dirname, '../../'),
      env: { ...process.env, DATABASE_URL: databaseUrl },
      stdio: 'inherit',
    });
  } catch (error) {
    console.error('Failed to run migrations:', error);
    throw error;
  }

  return { prisma: testPrismaClient, url: databaseUrl };
}

export async function teardownTestDatabase(): Promise<void> {
  if (testPrismaClient) {
    await testPrismaClient.$disconnect();
    testPrismaClient = null;
  }

  if (container) {
    await container.stop();
    container = null;
  }

  databaseUrl = null;
}

export function getTestPrismaClient(): PrismaClient | null {
  return testPrismaClient;
}

export function getTestDatabaseUrl(): string | null {
  return databaseUrl;
}

// Helper to clean database between tests using transactions
export async function cleanDatabase(prisma: PrismaClient): Promise<void> {
  const tablenames = await prisma.$queryRaw<Array<{ tablename: string }>>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;

  for (const { tablename } of tablenames) {
    if (tablename !== '_prisma_migrations') {
      try {
        await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${tablename}" CASCADE;`);
      } catch (error) {
        // Table might not exist or have constraints, ignore
      }
    }
  }
}