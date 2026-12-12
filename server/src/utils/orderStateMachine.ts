import { OrderStatus } from '../types/index.js';

export { OrderStatus };

export const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PLACED: ['ACCEPTED', 'REJECTED', 'CANCELLED'],
  ACCEPTED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY_FOR_PICKUP', 'CANCELLED'],
  READY_FOR_PICKUP: ['PICKED_UP', 'CANCELLED'],
  PICKED_UP: ['OUT_FOR_DELIVERY', 'FAILED'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'FAILED'],
  DELIVERED: [], // Terminal state
  CANCELLED: [], // Terminal state
  REJECTED: [],  // Terminal state
  FAILED: [],    // Terminal state
};

export class OrderStateTransitionError extends Error {
  constructor(currentStatus: OrderStatus, targetStatus: OrderStatus) {
    const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || [];
    super(
      `Invalid order state transition from '${currentStatus}' to '${targetStatus}'. Allowed transitions: [${validTransitions.join(', ')}]`
    );
    this.name = 'OrderStateTransitionError';
  }
}

export function validateOrderTransition(
  currentStatus: OrderStatus,
  targetStatus: OrderStatus
): boolean {
  if (currentStatus === targetStatus) return true;
  const allowed = VALID_STATUS_TRANSITIONS[currentStatus];
  if (!allowed || !allowed.includes(targetStatus)) {
    throw new OrderStateTransitionError(currentStatus, targetStatus);
  }
  return true;
}

export function isOrderTerminal(status: OrderStatus): boolean {
  return VALID_STATUS_TRANSITIONS[status]?.length === 0;
}
