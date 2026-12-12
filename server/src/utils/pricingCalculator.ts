import { env } from '../config/env.js';
import { FinancialBreakdownInput, FinancialBreakdownResult } from '../types/index.js';

export function calculateOrderFinancials(
  input: FinancialBreakdownInput
): FinancialBreakdownResult {
  const {
    itemTotal,
    deliveryFee = env.DEFAULT_BASE_DELIVERY_FEE,
    commissionPercentage = env.DEFAULT_PLATFORM_COMMISSION_PERCENT,
    taxesAndCharges = 0,
  } = input;

  // Platform commission calculated on item subtotal
  const rawCommission = (itemTotal * commissionPercentage) / 100;
  const platformCommission = Math.round(rawCommission * 100) / 100;

  // Restaurant earns: Item Total - Platform Commission
  const restaurantEarning = Math.round((itemTotal - platformCommission) * 100) / 100;

  // Delivery partner gets delivery fee (can include future surge/distance bonus)
  const deliveryPartnerEarning = Math.round(deliveryFee * 100) / 100;

  // Total Customer Payment: Item Total + Delivery Fee + Taxes
  const totalAmount = Math.round((itemTotal + deliveryFee + taxesAndCharges) * 100) / 100;

  return {
    itemTotal,
    deliveryFee,
    platformCommission,
    restaurantEarning,
    deliveryPartnerEarning,
    taxesAndCharges,
    totalAmount,
  };
}
