import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  datasources: {
    db: {
      url: process.env.DATABASE_URL,
    },
  },
  // Enhanced connection configuration for better stability
  errorFormat: 'pretty',
})

// Connection pool management
let connectionCount = 0;
const MAX_CONNECTIONS = 5; // Reduce max connections to prevent pool exhaustion
let isConnecting = false;
let connectionPromise: Promise<void> | null = null;

// Enhanced connection management with pool monitoring
export async function connectWithRetry(maxRetries = 5) {
  // Prevent multiple simultaneous connection attempts
  if (isConnecting && connectionPromise) {
    await connectionPromise;
    return true;
  }

  isConnecting = true;
  connectionPromise = (async () => {
    for (let i = 0; i < maxRetries; i++) {
      try {
        if (connectionCount >= MAX_CONNECTIONS) {
          console.warn(`⚠️ Connection pool near limit (${connectionCount}/${MAX_CONNECTIONS})`);
          await new Promise(resolve => setTimeout(resolve, 2000)); // Wait longer for connections to free up
        }

        await prisma.$connect()
        connectionCount++
        console.log(`✅ Database connected successfully (${connectionCount}/${MAX_CONNECTIONS})`)
        return
      } catch (error) {
        console.error(`❌ Database connection attempt ${i + 1} failed:`, error)
        if (i === maxRetries - 1) {
          throw error
        }
        // Wait before retrying (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000))
      }
    }
  })();

  try {
    await connectionPromise;
    return true;
  } finally {
    isConnecting = false;
    connectionPromise = null;
  }
}

// Enhanced query execution with retry logic and proper connection validation
export async function executeWithRetry<T>(
  operation: () => Promise<T>,
  operationName: string = 'Database operation',
  maxRetries = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      // Always validate connection state before operation
      await validateConnection();

      return await operation()
    } catch (error: any) {
      console.error(`${operationName} attempt ${i + 1} failed:`, error?.message || error)

      // Check if it's a connection-related error
      const isConnectionError =
        error?.code === 'P2024' ||
        error?.code === 'P1017' ||
        error?.code === 'P2028' ||
        error?.code === 'GenericFailure' ||
        error?.message?.includes('Engine is not yet connected') ||
        error?.message?.includes('connection') ||
        error?.message?.includes('Connection reset') ||
        error?.message?.includes('connection pool') ||
        error?.message?.includes('Response from the Engine was empty') ||
        error?.message?.includes('is_panic');

      if (isConnectionError) {
        if (i === maxRetries - 1) {
          throw error
        }

        console.log(`🔄 Connection error detected for ${operationName}, attempting to reset engine (attempt ${i + 1}/${maxRetries})...`);

        try {
          // Force engine restart
          await forceEngineRestart()

          // Wait before retrying (progressive delay)
          await new Promise(resolve => setTimeout(resolve, (i + 1) * 1000))

          console.log(`🔄 Engine restart successful, retrying ${operationName}...`)
        } catch (reconnectError) {
          console.error('Failed to restart engine:', reconnectError)
          if (i === maxRetries - 1) {
            throw error // Throw original error if restart fails on last attempt
          }
        }
      } else {
        // Not a connection error, don't retry
        throw error
      }
    }
  }
  throw new Error('Max retries exceeded')
}

// Add the global assignment after connection management setup
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Graceful shutdown with connection count management
process.on('beforeExit', async () => {
  try {
    await prisma.$disconnect()
    connectionCount = 0
    console.log('🔌 Database disconnected on process exit')
  } catch (error) {
    console.error('Error during graceful shutdown:', error)
  }
})

process.on('SIGINT', async () => {
  try {
    await prisma.$disconnect()
    connectionCount = 0
    console.log('🔌 Database disconnected on SIGINT')
    process.exit(0)
  } catch (error) {
    console.error('Error during SIGINT shutdown:', error)
    process.exit(1)
  }
})

process.on('SIGTERM', async () => {
  try {
    await prisma.$disconnect()
    connectionCount = 0
    console.log('🔌 Database disconnected on SIGTERM')
    process.exit(0)
  } catch (error) {
    console.error('Error during SIGTERM shutdown:', error)
    process.exit(1)
  }
})

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency: number;
  details: any;
}> {
  const startTime = Date.now();

  try {
    // Simple query to test connection
    await executeWithRetry(() => prisma.user.count({ take: 1 }));

    const latency = Date.now() - startTime;

    return {
      status: latency < 1000 ? 'healthy' : 'degraded',
      latency,
      details: {
        timestamp: new Date().toISOString(),
        connectionPool: getConnectionStatus()
      }
    };
  } catch (error: any) {
    return {
      status: 'unhealthy',
      latency: Date.now() - startTime,
      details: {
        error: error.message,
        timestamp: new Date().toISOString(),
        connectionPool: getConnectionStatus()
      }
    };
  }
}

// Enhanced connection validation and engine management
export async function validateConnection(): Promise<void> {
  try {
    // Quick validation query
    await prisma.$queryRaw`SELECT 1`;
  } catch (error: any) {
    console.warn('Connection validation failed, attempting reconnect:', error?.message);
    await forceEngineRestart();
  }
}

export async function forceEngineRestart(): Promise<void> {
  try {
    console.log('🔄 Forcing Prisma engine restart...');

    // Disconnect current engine
    await prisma.$disconnect();
    connectionCount = 0;

    // Small delay to ensure clean disconnect
    await new Promise(resolve => setTimeout(resolve, 500));

    // Reconnect with fresh engine
    await prisma.$connect();
    connectionCount = 1;

    console.log('✅ Prisma engine restarted successfully');
  } catch (error) {
    console.error('❌ Failed to restart Prisma engine:', error);
    throw error;
  }
}

// Connection pool monitoring
export function getConnectionStatus() {
  return {
    active: connectionCount,
    max: MAX_CONNECTIONS,
    available: MAX_CONNECTIONS - connectionCount,
    utilization: Math.round((connectionCount / MAX_CONNECTIONS) * 100)
  }
}

// Prevent manual disconnections that break the pool
export const managedPrisma = new Proxy(prisma, {
  get(target, prop) {
    if (prop === '$disconnect') {
      console.warn('⚠️ Manual $disconnect() blocked - use centralized connection management');
      return () => Promise.resolve(); // Return no-op function
    }
    return target[prop as keyof typeof target];
  }
});
