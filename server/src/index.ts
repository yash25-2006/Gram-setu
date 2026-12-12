import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma, checkDatabaseConnection } from './config/prisma.js';

const app = createApp();

const server = app.listen(env.PORT, async () => {
  console.log(`====================================================`);
  console.log(`🌾 GramSetu Rural Delivery Platform Backend`);
  console.log(`🚀 Server running in [${env.NODE_ENV}] mode on port ${env.PORT}`);
  console.log(`🔗 API Base: http://localhost:${env.PORT}/api/v1`);
  console.log(`🩺 Health check: http://localhost:${env.PORT}/api/v1/health`);
  console.log(`====================================================`);

  const dbStatus = await checkDatabaseConnection();
  if (dbStatus.isConnected) {
    console.log(`✅ PostgreSQL database connected successfully.`);
  } else {
    console.warn(`⚠️ PostgreSQL connection status: Not reachable yet (${dbStatus.error}).`);
    console.warn(`👉 To start PostgreSQL or run migrations: configure DATABASE_URL in root .env`);
  }
});

// Graceful Shutdown
const handleGracefulShutdown = async (signal: string) => {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
  server.close(async () => {
    console.log('🚪 HTTP server closed.');
    await prisma.$disconnect();
    console.log('🔌 Database connection closed.');
    process.exit(0);
  });

  // Force close after 10s if hanging
  setTimeout(() => {
    console.error('⚠️ Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => handleGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => handleGracefulShutdown('SIGINT'));
