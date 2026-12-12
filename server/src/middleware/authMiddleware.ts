import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { UserRole, Language } from '../types/index.js';

export interface AuthUser {
  id: string;
  phoneNumber: string;
  role: UserRole;
  preferredLanguage: Language;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Authentication token required. Please log in.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUser;

      // Verify user exists and is active in database
      const user = await prisma.user.findUnique({
        where: { id: decoded.id },
        select: {
          id: true,
          phoneNumber: true,
          role: true,
          preferredLanguage: true,
          isActive: true,
        },
      });

      if (!user || !user.isActive) {
        res.status(401).json({
          success: false,
          message: 'User account is inactive or no longer exists.',
          timestamp: new Date().toISOString(),
        });
        return;
      }

      req.user = {
        id: user.id,
        phoneNumber: user.phoneNumber,
        role: user.role as UserRole,
        preferredLanguage: user.preferredLanguage as Language,
      };

      next();
    } catch (jwtErr: unknown) {
      const errMsg = jwtErr instanceof Error ? jwtErr.message : 'Invalid token';
      res.status(401).json({
        success: false,
        message: `Authentication failed: ${errMsg}`,
        timestamp: new Date().toISOString(),
      });
      return;
    }
  } catch (error) {
    next(error);
  }
};

export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET) as AuthUser;
        const user = await prisma.user.findUnique({
          where: { id: decoded.id },
          select: {
            id: true,
            phoneNumber: true,
            role: true,
            preferredLanguage: true,
            isActive: true,
          },
        });
        if (user && user.isActive) {
          req.user = {
            id: user.id,
            phoneNumber: user.phoneNumber,
            role: user.role as UserRole,
            preferredLanguage: user.preferredLanguage as Language,
          };
        }
      } catch {
        // Ignore invalid token in optionalAuth
      }
    }
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to roles [${allowedRoles.join(', ')}]. Your role is '${req.user.role}'.`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    next();
  };
};
