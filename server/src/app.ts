import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { env } from './config/env.js';

export const createApp = (): Express => {
  const app = express();

  // Ensure uploads directory exists
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Security Middleware with cross-origin resource policy for serving images
  app.use(helmet({ crossOriginResourcePolicy: false }));

  // CORS Configuration
  app.use(
    cors({
      origin: [env.CLIENT_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  // Request Logging
  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'development' ? 'dev' : 'combined'));
  }

  // Static Uploads Serving
  app.use('/uploads', express.static(uploadsDir));

  // Body Parsing Middleware (10mb for image uploads)
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Root Welcome Endpoint
  app.get('/', (req: Request, res: Response) => {
    res.json({
      name: 'GramSetu Rural Delivery Platform API',
      version: '1.0.0',
      description: 'Production-ready backend engineered for rural & village food/essential delivery',
      docs: '/api/v1/health',
      timestamp: new Date().toISOString(),
    });
  });

  // API Routes
  app.use('/api/v1', routes);

  // 404 Route Handler
  app.use('*', (req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `Route '${req.originalUrl}' not found on GramSetu API server`,
      timestamp: new Date().toISOString(),
    });
  });

  // Global Error Handling Middleware
  app.use(errorHandler);

  return app;
};
