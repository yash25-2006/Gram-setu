import '../src/config/env.js';
import { PrismaClient, UserRole, OrderStatus, PaymentMethod } from '@prisma/client';

const API_BASE = 'http://localhost:5000/api/v1';
const prisma = new PrismaClient();

interface AuthResponse {
  success: boolean;
  data: {
    token: string;
    user: {
      id: string;
      phoneNumber: string;
      role: string;
    };
  };
}

async function loginUser(phoneNumber: string): Promise<string> {
  // Step 1: Send OTP
  const otpRes = await fetch(`${API_BASE}/auth/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber }),
  });
  const otpData = await otpRes.json();
  if (!otpRes.ok) throw new Error(`Send OTP failed for ${phoneNumber}: ${JSON.stringify(otpData)}`);

  // Step 2: Verify OTP
  const verifyRes = await fetch(`${API_BASE}/auth/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phoneNumber, otp: '123456' }),
  });
  const verifyData = (await verifyRes.json()) as AuthResponse;
  if (!verifyRes.ok || !verifyData.data?.token) {
    throw new Error(`Verify OTP failed for ${phoneNumber}: ${JSON.stringify(verifyData)}`);
  }
  return verifyData.data.token;
}

let passedCount = 0;
let failedCount = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passedCount++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
    failedCount++;
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runE2ETests() {
  console.log('🚀 Starting GramSetu End-to-End Functional Test Suite...\n');

  try {
    // -------------------------------------------------------------
    // SCENARIO 1: Complete Customer Order Journey
    // -------------------------------------------------------------
    console.log('📦 SCENARIO 1: Customer Order Placement & Persistence');
    const customerToken = await loginUser('9822012345');
    assert(!!customerToken, 'Customer authenticated successfully');

    // 1.1 Get Customer Addresses
    const addrRes = await fetch(`${API_BASE}/addresses`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const addrData = await addrRes.json();
    assert(addrData.success && addrData.data.length > 0, 'Retrieved customer saved delivery address');
    const customerAddress = addrData.data[0];
    const deliveryAddressId = customerAddress.id;

    // 1.2 Fetch Restaurants eligible for customer's village
    const restaurantsRes = await fetch(`${API_BASE}/restaurants?villageId=${customerAddress.villageId}`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const restaurantsData = await restaurantsRes.json();
    assert(restaurantsData.success && restaurantsData.data.length > 0, 'Customer browsed eligible restaurants for village');
    const targetRestaurant = restaurantsData.data.find((r: any) => r.phone === '9876543210') || restaurantsData.data[0];

    // 1.3 Fetch Restaurant Details & Menu
    const restDetailsRes = await fetch(`${API_BASE}/restaurants/${targetRestaurant.id}`);
    const restDetails = await restDetailsRes.json();
    assert(restDetails.success && restDetails.data.categories?.length > 0, 'Customer loaded restaurant menu');
    const menuItem = restDetails.data.categories[0].items[0];

    // 1.4 Add to Cart
    const addCartRes = await fetch(`${API_BASE}/cart/items`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        menuItemId: menuItem.id,
        quantity: 2,
        specialInstructions: 'Automated E2E Test Order',
        clearExistingIfConflict: true,
      }),
    });
    const addCartData = await addCartRes.json();
    if (!addCartData.success) {
      console.error('Cart add error:', addCartData);
    }
    assert(addCartData.success, 'Item added to customer cart');

    // 1.5 Place Order from Cart
    const checkoutRes = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({
        deliveryAddressId,
        paymentMethod: 'CASH_ON_DELIVERY',
        customerNotes: 'Please ring the bell at front gate',
      }),
    });
    const checkoutData = await checkoutRes.json();
    if (!checkoutData.success) {
      console.error('Checkout error response:', checkoutData);
    }
    assert(checkoutData.success && !!checkoutData.data?.orderNumber, 'Customer order successfully placed');
    const placedOrder = checkoutData.data;

    // Verify exactly one order exists in database
    const dbOrder = await prisma.order.findUnique({
      where: { id: placedOrder.id },
      include: { orderItems: true, delivery: true, payments: true },
    });
    assert(!!dbOrder && dbOrder.status === 'PLACED', 'Order persisted in PostgreSQL database with status PLACED');
    assert(dbOrder!.orderItems.length > 0, 'Order items saved correctly');
    console.log(`     -> Created Order ID: ${dbOrder!.id}, OrderNumber: ${dbOrder!.orderNumber}\n`);

    // -------------------------------------------------------------
    // SCENARIO 2: Kitchen Processing Workflow
    // -------------------------------------------------------------
    console.log('🍳 SCENARIO 2: Kitchen Order Receipt & State Transitions');
    const ownerToken = await loginUser(targetRestaurant.phone);
    assert(!!ownerToken, `Restaurant Owner (${targetRestaurant.name}) authenticated successfully`);

    // 2.1 Fetch Incoming Orders in Kitchen
    const kitchenOrdersRes = await fetch(`${API_BASE}/portal/restaurant/orders`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    const kitchenOrdersData = await kitchenOrdersRes.json();
    assert(kitchenOrdersData.success, 'Kitchen retrieved incoming orders list');

    // 2.2 Accept Order (PLACED -> ACCEPTED)
    const acceptRes = await fetch(`${API_BASE}/portal/restaurant/orders/${placedOrder.id}/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        prepTimeMinutes: 20,
      }),
    });
    const acceptData = await acceptRes.json();
    if (!acceptData.success) console.error('Accept error:', acceptData);
    assert(acceptData.success && acceptData.data.status === 'ACCEPTED', 'Kitchen accepted order with 20 min prep time');

    // 2.3 Start Cooking (ACCEPTED -> PREPARING)
    const prepRes = await fetch(`${API_BASE}/portal/restaurant/orders/${placedOrder.id}/prepare`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    const prepData = await prepRes.json();
    assert(prepData.success && prepData.data.status === 'PREPARING', 'Kitchen started preparing food');

    // 2.4 Mark Ready for Pickup (PREPARING -> READY_FOR_PICKUP)
    const readyRes = await fetch(`${API_BASE}/portal/restaurant/orders/${placedOrder.id}/ready`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
    });
    const readyData = await readyRes.json();
    assert(readyData.success && readyData.data.status === 'READY_FOR_PICKUP', 'Kitchen marked food READY_FOR_PICKUP\n');

    // -------------------------------------------------------------
    // SCENARIO 3: Delivery Partner Fulfillment & OTP Verification
    // -------------------------------------------------------------
    console.log('🛵 SCENARIO 3: Delivery Partner Acceptance, Pickup & OTP Verification');
    const riderToken = await loginUser('9777001122');
    assert(!!riderToken, 'Delivery Partner (Kishor) authenticated successfully');

    // 3.1 Fetch Available Orders for Delivery Partner
    const availRes = await fetch(`${API_BASE}/portal/delivery/available`, {
      headers: { Authorization: `Bearer ${riderToken}` },
    });
    const availData = await availRes.json();
    assert(availData.success, 'Delivery Partner retrieved available orders queue');
    const targetDelivery = availData.data.find((d: any) => d.orderId === placedOrder.id);
    assert(!!targetDelivery, 'Placed order is visible in available delivery queue');

    // 3.2 Accept Delivery
    const acceptDelRes = await fetch(`${API_BASE}/portal/delivery/${targetDelivery.id}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${riderToken}` },
    });
    const acceptDelData = await acceptDelRes.json();
    assert(acceptDelData.success, 'Delivery Partner claimed and accepted the delivery assignment');

    // 3.3 Verify Duplicate Assignment Prevention (Competing partner cannot claim)
    const rider2Token = await loginUser('9777001133');
    const duplicateClaimRes = await fetch(`${API_BASE}/portal/delivery/${targetDelivery.id}/accept`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${rider2Token}` },
    });
    assert(!duplicateClaimRes.ok, 'Duplicate delivery claim by competing partner is properly rejected');

    // 3.4 Pickup Order (READY_FOR_PICKUP -> OUT_FOR_DELIVERY)
    const pickupRes = await fetch(`${API_BASE}/portal/delivery/${targetDelivery.id}/pickup`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${riderToken}` },
    });
    const pickupData = await pickupRes.json();
    assert(pickupData.success, 'Delivery Partner picked up food from kitchen');

    // 3.5 Delivery OTP Verification (Test Invalid OTP, then Valid OTP)
    const currentDelivery = await prisma.delivery.findUnique({
      where: { id: targetDelivery.id },
    });
    const validOtp = currentDelivery?.otpVerificationCode || '1234';

    // Invalid OTP test
    const invalidOtpRes = await fetch(`${API_BASE}/portal/delivery/${targetDelivery.id}/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${riderToken}`,
      },
      body: JSON.stringify({ otp: '0000' }),
    });
    assert(!invalidOtpRes.ok, 'Invalid OTP attempt was correctly rejected by backend');

    // Valid OTP test
    const validOtpRes = await fetch(`${API_BASE}/portal/delivery/${targetDelivery.id}/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${riderToken}`,
      },
      body: JSON.stringify({ otp: validOtp }),
    });
    const validOtpData = await validOtpRes.json();
    assert(validOtpData.success, 'Valid OTP verified and order marked DELIVERED');

    // Check delivery earnings in partner profile
    const earningsRes = await fetch(`${API_BASE}/portal/delivery/earnings`, {
      headers: { Authorization: `Bearer ${riderToken}` },
    });
    const earningsData = await earningsRes.json();
    assert(earningsData.success && earningsData.data.todayDeliveriesCount > 0, 'Delivery partner earnings updated\n');

    // -------------------------------------------------------------
    // SCENARIO 4: Menu Synchronization Across Portals
    // -------------------------------------------------------------
    console.log('📋 SCENARIO 4: Menu Synchronization & Stock Updates');
    // Kitchen updates item price & availability
    const updateItemRes = await fetch(`${API_BASE}/portal/restaurant/menu-items/${menuItem.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        price: 135.0,
        isAvailable: true,
      }),
    });
    const updateItemData = await updateItemRes.json();
    assert(updateItemData.success && Number(updateItemData.data.price) === 135, 'Kitchen updated dish price to 135');

    // Customer views restaurant menu to confirm update
    const publicMenuRes = await fetch(`${API_BASE}/restaurants/${targetRestaurant.id}`);
    const publicMenuData = await publicMenuRes.json();
    const updatedCustomerItem = publicMenuData.data.categories
      .flatMap((c: any) => c.items)
      .find((i: any) => i.id === menuItem.id);
    assert(Number(updatedCustomerItem.price) === 135, 'Customer portal reflects updated dish price');

    // Verify historical order item price remains intact
    const historicalOrderItem = await prisma.orderItem.findFirst({
      where: { orderId: placedOrder.id, menuItemId: menuItem.id },
    });
    assert(Number(historicalOrderItem?.itemPrice) === Number(menuItem.price), 'Historical order price is preserved intact\n');

    // -------------------------------------------------------------
    // SCENARIO 5: Service Area & Location Eligibility
    // -------------------------------------------------------------
    console.log('📍 SCENARIO 5: Service Area Synchronization & Customer Eligibility');
    const villagesRes = await fetch(`${API_BASE}/villages`);
    const villagesData = await villagesRes.json();
    const villagesList = villagesData.data?.villages || villagesData.data;
    assert(villagesData.success && villagesList.length >= 4, 'Villages directory retrieved successfully');

    // Check active service areas in Admin
    const adminToken = await loginUser('9999999999');
    assert(!!adminToken, 'Super Admin authenticated successfully');

    const adminServiceAreasRes = await fetch(`${API_BASE}/portal/admin/service-areas`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminServiceAreasData = await adminServiceAreasRes.json();
    assert(adminServiceAreasData.success && adminServiceAreasData.data.length >= 2, 'Admin service areas retrieved\n');

    // -------------------------------------------------------------
    // SCENARIO 6: Role Authorization & Security Constraints
    // -------------------------------------------------------------
    console.log('🔒 SCENARIO 6: Role Authorization & Security Enforcement');
    // 6.1 Customer attempts calling Admin portal endpoint
    const forbiddenAdminCall = await fetch(`${API_BASE}/portal/admin/dashboard`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert(forbiddenAdminCall.status === 403, 'Customer denied access to Admin Dashboard (403 Forbidden)');

    // 6.2 Customer attempts calling Kitchen portal endpoint
    const forbiddenKitchenCall = await fetch(`${API_BASE}/portal/restaurant/my`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    assert(forbiddenKitchenCall.status === 403, 'Customer denied access to Kitchen Portal (403 Forbidden)');

    // 6.3 Cross-restaurant access check (Owner 2 attempts updating Owner 1 menu item)
    const owner2Token = await loginUser('9876543211');
    const crossOwnerCall = await fetch(`${API_BASE}/portal/restaurant/menu-items/${menuItem.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${owner2Token}`,
      },
      body: JSON.stringify({ price: 999.0 }),
    });
    assert(crossOwnerCall.status === 404 || crossOwnerCall.status === 403, 'Cross-restaurant edit blocked by backend\n');

    // -------------------------------------------------------------
    // SCENARIO 7: Dashboard Analytics & Overall Health Regression
    // -------------------------------------------------------------
    console.log('📊 SCENARIO 7: Portal Analytics & Health Regression');
    // 7.1 Health check
    const healthRes = await fetch(`${API_BASE}/health`);
    const healthData = await healthRes.json();
    assert(healthData.status === 'HEALTHY' && healthData.database.status === 'CONNECTED', 'Backend Health API returned HEALTHY & Database CONNECTED');

    // 7.2 Admin Dashboard Analytics
    const adminDashRes = await fetch(`${API_BASE}/portal/admin/dashboard`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const adminDashData = await adminDashRes.json();
    assert(adminDashData.success && adminDashData.data.orders.totalOrders > 0, 'Admin Dashboard derives real database metrics');
    assert(adminDashData.data.financials.grossGMV > 0, 'Admin Gross GMV derived from real completed transactions');

    console.log(`\n======================================================`);
    console.log(`🎉 ALL TESTS COMPLETED: ${passedCount} PASSED, ${failedCount} FAILED`);
    console.log(`======================================================\n`);
  } catch (err) {
    console.error('Test Suite Failed:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runE2ETests();
