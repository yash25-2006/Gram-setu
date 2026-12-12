import { Request, Response } from 'express';
import { checkDatabaseConnection } from '../config/prisma.js';
import { env } from '../config/env.js';

export const getHealthStatus = async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();
  const dbStatus = await checkDatabaseConnection();
  const responseTimeMs = Date.now() - startTime;

  const healthData = {
    platform: 'GramSetu Rural Delivery Platform API',
    version: '1.0.0',
    status: dbStatus.isConnected ? 'HEALTHY' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: env.NODE_ENV,
    database: {
      status: dbStatus.isConnected ? 'CONNECTED' : 'DISCONNECTED',
      latencyMs: responseTimeMs,
      error: dbStatus.error,
    },
    features: {
      landmarkAddresses: 'SUPPORTED',
      multilingualUI: 'SUPPORTED',
      codAndUPI: 'SUPPORTED',
      orderStateMachine: 'ACTIVE',
      devOtpMode: env.DEV_OTP_MODE ? 'ENABLED' : 'DISABLED',
    },
  };

  const statusCode = dbStatus.isConnected ? 200 : 503;
  res.status(statusCode).json(healthData);
};
