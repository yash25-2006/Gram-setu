import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';

export const getAllVillages = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { district, taluka } = req.query;

    const whereClause: { district?: string; taluka?: string; isActive: boolean } = {
      isActive: true,
    };

    if (district && typeof district === 'string') {
      whereClause.district = district;
    }
    if (taluka && typeof taluka === 'string') {
      whereClause.taluka = taluka;
    }

    const villages = await prisma.village.findMany({
      where: whereClause,
      include: {
        serviceAreaVillages: {
          include: {
            serviceArea: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      message: 'Villages retrieved successfully',
      data: {
        total: villages.length,
        villages,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const getVillageById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id) {
      res.status(400).json({
        success: false,
        message: 'Village ID is required',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const village = await prisma.village.findUnique({
      where: { id },
      include: {
        restaurants: {
          where: { isOpen: true, isApproved: true },
          select: {
            id: true,
            name: true,
            businessType: true,
            pureVeg: true,
            landmarkAddress: true,
          },
        },
        serviceAreaVillages: {
          include: {
            serviceArea: true,
          },
        },
      },
    });

    if (!village) {
      res.status(404).json({
        success: false,
        message: `Village with ID '${id}' not found`,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    res.json({
      success: true,
      message: 'Village details retrieved',
      data: village,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
