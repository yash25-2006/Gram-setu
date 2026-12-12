import { LoginRoleType } from '../types/index.ts';
import demoAccountsJson from '../../../data/sample/demoAccounts.json';

/**
 * Authentication Configuration for GramSetu
 * Used for development / demo OTP verification flow
 */

export const DEMO_OTP = (import.meta.env.VITE_DEMO_OTP as string) || '123456';
export const IS_DEMO_OTP_MODE = true;

export const DEMO_OTP_HINT = `Demo OTP: ${DEMO_OTP}`;
export const INVALID_OTP_MESSAGE = 'Invalid OTP. Please enter the demo OTP (123456).';
export const ENTER_DEMO_OTP_SUBTITLE = 'Enter the 6-digit demo OTP';

export interface DemoAccount {
  phone: string;
  name: string;
  role: string;
  roleType: LoginRoleType;
  label: string;
  subLabel?: string;
  restaurantName?: string;
}

export const DEMO_ROLE_ACCOUNTS: Record<LoginRoleType, DemoAccount[]> =
  demoAccountsJson as unknown as Record<LoginRoleType, DemoAccount[]>;
