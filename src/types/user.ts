export type UserRole = 'guest' | 'miner' | 'trader' | 'owner' | 'tenant';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  walletAddress?: string;
  isVerified: boolean;
  profileImage?: string;
  companyName?: string;
  licenseNumber?: string; // For miners
  preferredCurrency?: string;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}