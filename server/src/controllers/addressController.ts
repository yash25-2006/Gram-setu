import { Request, Response, NextFunction } from 'express';
import { prisma } from '../config/prisma.js';

export const getAddresses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const addresses = await prisma.address.findMany({
      where: { userId },
      include: {
        village: {
          select: {
            id: true,
            name: true,
            localName: true,
            taluka: true,
            district: true,
            pincode: true,
          },
        },
      },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    res.json({
      success: true,
      message: 'Addresses retrieved successfully',
      data: addresses,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const createAddress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const {
      villageId,
      landmark,
      directions,
      houseIdentifier,
      contactPersonName,
      contactPhoneNumber,
      addressType = 'HOME',
      isDefault = false,
    } = req.body;

    // Verify village exists
    const village = await prisma.village.findUnique({
      where: { id: villageId },
    });

    if (!village) {
      res.status(404).json({
        success: false,
        message: 'Selected village does not exist',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // If setting as default, unset other addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    // Check if this is the user's first address, make it default automatically
    const count = await prisma.address.count({ where: { userId } });
    const shouldBeDefault = isDefault || count === 0;

    const address = await prisma.address.create({
      data: {
        userId,
        villageId,
        landmark,
        directions,
        houseIdentifier,
        contactPersonName,
        contactPhoneNumber,
        addressType,
        isDefault: shouldBeDefault,
      },
      include: {
        village: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Rural landmark address saved successfully',
      data: address,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const updateAddress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id) {
      res.status(400).json({ success: false, message: 'Address ID is required', timestamp: new Date().toISOString() });
      return;
    }

    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });

    if (!existingAddress || existingAddress.userId !== userId) {
      res.status(404).json({
        success: false,
        message: 'Address not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    const {
      landmark,
      directions,
      houseIdentifier,
      contactPersonName,
      contactPhoneNumber,
      addressType,
      isDefault,
    } = req.body;

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const updatedAddress = await prisma.address.update({
      where: { id },
      data: {
        landmark: landmark ?? undefined,
        directions: directions ?? undefined,
        houseIdentifier: houseIdentifier ?? undefined,
        contactPersonName: contactPersonName ?? undefined,
        contactPhoneNumber: contactPhoneNumber ?? undefined,
        addressType: addressType ?? undefined,
        isDefault: isDefault ?? undefined,
      },
      include: {
        village: true,
      },
    });

    res.json({
      success: true,
      message: 'Address updated successfully',
      data: updatedAddress,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAddress = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

    if (!id) {
      res.status(400).json({ success: false, message: 'Address ID is required', timestamp: new Date().toISOString() });
      return;
    }

    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });

    if (!existingAddress || existingAddress.userId !== userId) {
      res.status(404).json({
        success: false,
        message: 'Address not found',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    await prisma.address.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Address deleted successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
