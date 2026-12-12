import '../src/config/env.js';
import {
  PrismaClient,
  UserRole,
  Language,
  BusinessType,
  AddressType,
  VehicleType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PaymentCollector,
  ComplaintCategory,
  ComplaintStatus,
} from '@prisma/client';
import { sampleDataLoader } from '../src/utils/sampleDataLoader';

const prisma = new PrismaClient();

async function main() {
  console.log('🌾 Seeding GramSetu rural database from canonical sample JSON files...');

  // 1. Platform Configurations
  const platformConfigs = sampleDataLoader.getPlatformConfigs();
  for (const config of platformConfigs) {
    await prisma.platformConfig.upsert({
      where: { key: config.key },
      update: {
        value: config.value,
        description: config.description,
      },
      create: {
        key: config.key,
        value: config.value,
        description: config.description,
      },
    });
  }
  console.log(`✅ Loaded ${platformConfigs.length} platform configurations.`);

  // 2. Rural Villages
  const villages = sampleDataLoader.getVillages();
  const villageMap = new Map<string, string>(); // JSON id -> DB id

  for (const v of villages) {
    const upserted = await prisma.village.upsert({
      where: {
        name_taluka_district: {
          name: v.name,
          taluka: v.taluka,
          district: v.district,
        },
      },
      update: {
        localName: v.localName,
        pincode: v.pincode,
        latitude: v.latitude,
        longitude: v.longitude,
        isActive: v.isActive,
      },
      create: {
        id: v.id,
        name: v.name,
        localName: v.localName,
        taluka: v.taluka,
        district: v.district,
        state: v.state,
        pincode: v.pincode,
        latitude: v.latitude,
        longitude: v.longitude,
        isActive: v.isActive,
      },
    });
    villageMap.set(v.id, upserted.id);
  }
  console.log(`✅ Loaded ${villages.length} rural villages.`);

  // 3. Service Areas & Village Mappings
  const serviceAreas = sampleDataLoader.getServiceAreas();
  const serviceAreaMap = new Map<string, string>(); // JSON id -> DB id

  for (const sa of serviceAreas) {
    const area = await prisma.serviceArea.upsert({
      where: { id: sa.id },
      update: {
        name: sa.name,
        description: sa.description,
        isActive: sa.isActive,
      },
      create: {
        id: sa.id,
        name: sa.name,
        description: sa.description,
        isActive: sa.isActive,
      },
    });
    serviceAreaMap.set(sa.id, area.id);

    // Link villages
    for (const vId of sa.villageIds) {
      const dbVillageId = villageMap.get(vId) || vId;
      await prisma.serviceAreaVillage.upsert({
        where: {
          serviceAreaId_villageId: {
            serviceAreaId: area.id,
            villageId: dbVillageId,
          },
        },
        update: {},
        create: {
          serviceAreaId: area.id,
          villageId: dbVillageId,
        },
      });
    }
  }
  console.log(`✅ Loaded ${serviceAreas.length} service areas and linked villages.`);

  // 4. Users (Admin, Kitchens, Riders, Customers)
  const users = sampleDataLoader.getUsers();
  const userMap = new Map<string, string>(); // Phone -> DB id
  const addressMap = new Map<string, string>(); // JSON address id -> DB id

  for (const u of users) {
    const dbUser = await prisma.user.upsert({
      where: { phoneNumber: u.phoneNumber },
      update: {
        role: u.role as UserRole,
        preferredLanguage: u.preferredLanguage as Language,
        isVerified: u.isVerified,
      },
      create: {
        id: u.id,
        phoneNumber: u.phoneNumber,
        role: u.role as UserRole,
        preferredLanguage: u.preferredLanguage as Language,
        isVerified: u.isVerified,
      },
    });
    userMap.set(u.phoneNumber, dbUser.id);

    // Customer / User Profile
    await prisma.customerProfile.upsert({
      where: { userId: dbUser.id },
      update: {
        fullName: u.fullName,
        email: u.email,
      },
      create: {
        userId: dbUser.id,
        fullName: u.fullName,
        email: u.email,
      },
    });

    // Delivery Partner profile if applicable
    if (u.deliveryPartner) {
      const dpAreaId = serviceAreaMap.get(u.deliveryPartner.currentServiceAreaId) || u.deliveryPartner.currentServiceAreaId;
      await prisma.deliveryPartner.upsert({
        where: { userId: dbUser.id },
        update: {
          vehicleType: u.deliveryPartner.vehicleType as VehicleType,
          vehicleNumber: u.deliveryPartner.vehicleNumber,
          drivingLicenseNumber: u.deliveryPartner.drivingLicenseNumber,
          isOnline: u.deliveryPartner.isOnline,
          isApproved: u.deliveryPartner.isApproved,
          currentServiceAreaId: dpAreaId,
          rating: u.deliveryPartner.rating,
          totalDeliveries: u.deliveryPartner.totalDeliveries,
        },
        create: {
          userId: dbUser.id,
          vehicleType: u.deliveryPartner.vehicleType as VehicleType,
          vehicleNumber: u.deliveryPartner.vehicleNumber,
          drivingLicenseNumber: u.deliveryPartner.drivingLicenseNumber,
          isOnline: u.deliveryPartner.isOnline,
          isApproved: u.deliveryPartner.isApproved,
          currentServiceAreaId: dpAreaId,
          rating: u.deliveryPartner.rating,
          totalDeliveries: u.deliveryPartner.totalDeliveries,
        },
      });
    }

    // Default Customer Address if applicable
    if (u.defaultAddress) {
      const dbVillageId = villageMap.get(u.defaultAddress.villageId) || u.defaultAddress.villageId;
      const addr = await prisma.address.upsert({
        where: { id: u.defaultAddress.id },
        update: {
          landmark: u.defaultAddress.landmark,
          directions: u.defaultAddress.directions,
          houseIdentifier: u.defaultAddress.houseIdentifier,
          contactPersonName: u.defaultAddress.contactPersonName,
          contactPhoneNumber: u.defaultAddress.contactPhoneNumber,
          isDefault: u.defaultAddress.isDefault,
          addressType: u.defaultAddress.addressType as AddressType,
        },
        create: {
          id: u.defaultAddress.id,
          userId: dbUser.id,
          villageId: dbVillageId,
          landmark: u.defaultAddress.landmark,
          directions: u.defaultAddress.directions,
          houseIdentifier: u.defaultAddress.houseIdentifier,
          contactPersonName: u.defaultAddress.contactPersonName,
          contactPhoneNumber: u.defaultAddress.contactPhoneNumber,
          isDefault: u.defaultAddress.isDefault,
          addressType: u.defaultAddress.addressType as AddressType,
        },
      });
      addressMap.set(u.defaultAddress.id, addr.id);
    }
  }
  console.log(`✅ Loaded ${users.length} users and their profiles/addresses.`);

  // 5. Restaurants & Kitchens
  const restaurants = sampleDataLoader.getRestaurants();
  const restaurantMap = new Map<string, string>(); // JSON id -> DB id

  for (const r of restaurants) {
    const ownerId = userMap.get(r.ownerPhone);
    if (!ownerId) {
      console.warn(`Owner with phone ${r.ownerPhone} not found for restaurant ${r.name}`);
      continue;
    }
    const dbVillageId = villageMap.get(r.villageId) || r.villageId;

    const rest = await prisma.restaurant.upsert({
      where: { id: r.id },
      update: {
        name: r.name,
        businessType: r.businessType as BusinessType,
        description: r.description,
        phone: r.phone,
        ownerId: ownerId,
        villageId: dbVillageId,
        landmarkAddress: r.landmarkAddress,
        isOpen: r.isOpen,
        isApproved: r.isApproved,
        commissionPercentage: r.commissionPercentage,
        pureVeg: r.pureVeg,
        openingTime: r.openingTime,
        closingTime: r.closingTime,
      },
      create: {
        id: r.id,
        name: r.name,
        businessType: r.businessType as BusinessType,
        description: r.description,
        phone: r.phone,
        ownerId: ownerId,
        villageId: dbVillageId,
        landmarkAddress: r.landmarkAddress,
        isOpen: r.isOpen,
        isApproved: r.isApproved,
        commissionPercentage: r.commissionPercentage,
        pureVeg: r.pureVeg,
        openingTime: r.openingTime,
        closingTime: r.closingTime,
      },
    });
    restaurantMap.set(r.id, rest.id);

    // Service area mapping for restaurant
    if (r.serviceAreas) {
      for (const sa of r.serviceAreas) {
        const areaId = serviceAreaMap.get(sa.serviceAreaId) || sa.serviceAreaId;
        await prisma.restaurantServiceArea.upsert({
          where: {
            restaurantId_serviceAreaId: {
              restaurantId: rest.id,
              serviceAreaId: areaId,
            },
          },
          update: {
            estimatedDeliveryMinutes: sa.estimatedDeliveryMinutes,
            minOrderAmount: sa.minOrderAmount,
            deliveryFeeOverride: sa.deliveryFeeOverride,
          },
          create: {
            restaurantId: rest.id,
            serviceAreaId: areaId,
            estimatedDeliveryMinutes: sa.estimatedDeliveryMinutes,
            minOrderAmount: sa.minOrderAmount,
            deliveryFeeOverride: sa.deliveryFeeOverride,
          },
        });
      }
    }
  }
  console.log(`✅ Loaded ${restaurants.length} rural kitchens and restaurants.`);

  // 6. Menu Categories
  const categories = sampleDataLoader.getMenuCategories();
  const categoryMap = new Map<string, string>();

  for (const c of categories) {
    const rId = restaurantMap.get(c.restaurantId) || c.restaurantId;
    const cat = await prisma.menuCategory.upsert({
      where: { id: c.id },
      update: {
        restaurantId: rId,
        name: c.name,
        localName: c.localName,
        displayOrder: c.displayOrder,
        isActive: c.isActive,
      },
      create: {
        id: c.id,
        restaurantId: rId,
        name: c.name,
        localName: c.localName,
        displayOrder: c.displayOrder,
        isActive: c.isActive,
      },
    });
    categoryMap.set(c.id, cat.id);
  }
  console.log(`✅ Loaded ${categories.length} menu categories.`);

  // 7. Menu Items
  const items = sampleDataLoader.getMenuItems();
  for (const item of items) {
    const rId = restaurantMap.get(item.restaurantId) || item.restaurantId;
    const cId = categoryMap.get(item.categoryId) || item.categoryId;

    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: {
        restaurantId: rId,
        categoryId: cId,
        name: item.name,
        localName: item.localName,
        description: item.description,
        price: item.price,
        isVeg: item.isVeg,
        isAvailable: item.isAvailable,
        isTiffinEligible: item.isTiffinEligible,
        prepTimeMinutes: item.prepTimeMinutes,
      },
      create: {
        id: item.id,
        restaurantId: rId,
        categoryId: cId,
        name: item.name,
        localName: item.localName,
        description: item.description,
        price: item.price,
        isVeg: item.isVeg,
        isAvailable: item.isAvailable,
        isTiffinEligible: item.isTiffinEligible,
        prepTimeMinutes: item.prepTimeMinutes,
      },
    });
  }
  console.log(`✅ Loaded ${items.length} menu items.`);

  // 8. Orders & Deliveries
  const orders = sampleDataLoader.getOrders();
  for (const ord of orders) {
    const customerId = userMap.get(ord.customerPhone);
    const rId = restaurantMap.get(ord.restaurantId) || ord.restaurantId;
    const addrId = addressMap.get(ord.addressId) || ord.addressId;

    if (!customerId) {
      console.warn(`Customer phone ${ord.customerPhone} not found for order ${ord.orderNumber}`);
      continue;
    }

    const createdOrder = await prisma.order.upsert({
      where: { id: ord.id },
      update: {
        status: ord.status as OrderStatus,
        itemTotal: ord.itemTotal,
        deliveryFee: ord.deliveryFee,
        platformCommission: ord.platformCommission,
        restaurantEarning: ord.restaurantEarning,
        deliveryPartnerEarning: ord.deliveryPartnerEarning,
        taxesAndCharges: ord.taxesAndCharges,
        totalAmount: ord.totalAmount,
        paymentMethod: ord.paymentMethod as PaymentMethod,
        paymentStatus: ord.paymentStatus as PaymentStatus,
        customerNotes: ord.customerNotes,
      },
      create: {
        id: ord.id,
        orderNumber: ord.orderNumber,
        customerId: customerId,
        restaurantId: rId,
        deliveryAddressId: addrId,
        status: ord.status as OrderStatus,
        itemTotal: ord.itemTotal,
        deliveryFee: ord.deliveryFee,
        platformCommission: ord.platformCommission,
        restaurantEarning: ord.restaurantEarning,
        deliveryPartnerEarning: ord.deliveryPartnerEarning,
        taxesAndCharges: ord.taxesAndCharges,
        totalAmount: ord.totalAmount,
        paymentMethod: ord.paymentMethod as PaymentMethod,
        paymentStatus: ord.paymentStatus as PaymentStatus,
        customerNotes: ord.customerNotes,
      },
    });

    // Order Items
    for (const oi of ord.items) {
      await prisma.orderItem.upsert({
        where: { id: `oi-${ord.id}-${oi.menuItemId}` },
        update: {
          itemName: oi.itemName,
          itemPrice: oi.itemPrice,
          quantity: oi.quantity,
          subtotal: oi.subtotal,
        },
        create: {
          id: `oi-${ord.id}-${oi.menuItemId}`,
          orderId: createdOrder.id,
          menuItemId: oi.menuItemId,
          itemName: oi.itemName,
          itemPrice: oi.itemPrice,
          quantity: oi.quantity,
          subtotal: oi.subtotal,
        },
      });
    }

    // Delivery details
    if (ord.delivery) {
      const riderUserId = ord.delivery.riderPhone ? userMap.get(ord.delivery.riderPhone) : undefined;
      const partner = riderUserId
        ? await prisma.deliveryPartner.findUnique({ where: { userId: riderUserId } })
        : null;

      await prisma.delivery.upsert({
        where: { orderId: createdOrder.id },
        update: {
          deliveryPartnerId: partner?.id,
          otpVerificationCode: ord.delivery.otpCode,
        },
        create: {
          orderId: createdOrder.id,
          deliveryPartnerId: partner?.id,
          otpVerificationCode: ord.delivery.otpCode,
        },
      });
    }

    // Payment
    await prisma.payment.upsert({
      where: { id: `pay-${ord.id}` },
      update: {
        amount: ord.totalAmount,
        method: ord.paymentMethod as PaymentMethod,
        status: ord.paymentStatus as PaymentStatus,
      },
      create: {
        id: `pay-${ord.id}`,
        orderId: createdOrder.id,
        amount: ord.totalAmount,
        method: ord.paymentMethod as PaymentMethod,
        status: ord.paymentStatus as PaymentStatus,
        collectedBy: ord.paymentMethod === 'CASH_ON_DELIVERY' ? PaymentCollector.DELIVERY_PARTNER : PaymentCollector.UPI_GATEWAY,
      },
    });
  }
  console.log(`✅ Loaded ${orders.length} sample orders, items, and payments.`);

  // 9. Complaints
  const complaints = sampleDataLoader.getComplaints();
  for (const comp of complaints) {
    const cUserId = userMap.get(comp.customerPhone);
    if (!cUserId) continue;

    await prisma.complaint.upsert({
      where: { id: comp.id },
      update: {
        category: comp.category as ComplaintCategory,
        description: comp.description,
        status: comp.status as ComplaintStatus,
        resolutionNotes: comp.resolutionNotes,
      },
      create: {
        id: comp.id,
        userId: cUserId,
        orderId: comp.orderId || '',
        category: comp.category as ComplaintCategory,
        description: comp.description,
        status: comp.status as ComplaintStatus,
        resolutionNotes: comp.resolutionNotes,
      },
    });
  }
  console.log(`✅ Loaded ${complaints.length} customer complaints.`);

  console.log('🌾 GramSetu database seed successfully populated from JSON sample dataset.');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
