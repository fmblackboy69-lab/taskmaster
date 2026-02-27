export interface UserData {
  uid: string;
  email: string;
  displayName: string;
  balance: number;
  totalTasks: number;
  totalReferrals: number;
  referralBonus: number;
  referralCode: string;
  referredBy?: string;
  isActivated: boolean;
  activePackageId?: string;
  packageExpiry?: number; // timestamp
  role: 'user' | 'admin';
  createdAt: number;
}

export interface Package {
  id: string;
  name: string;
  price: number;
  duration: number; // in days
  features: string[];
  color: string;
  icon: string;
  isActive: boolean;
}

export interface Task {
  id: string;
  type: 'math' | 'offer';
  title: string;
  description: string;
  reward: number;
  packageId: string; // 'free' or specific package ID
  isActive: boolean;
  // Offer specific
  link?: string;
  imageUrl?: string;
  proofType?: 'screenshot' | 'text' | 'both';
  textFieldLabel?: string;
  deadline?: number;
  totalSlots?: number;
  usedSlots?: number;
  // Math specific
  mathType?: 'add' | 'sub' | 'mul' | 'div' | 'random';
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  userId: string;
  userEmail: string;
  proofText?: string;
  proofImage?: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  reward: number;
  submittedAt: number;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userEmail: string;
  amount: number;
  method: 'bKash' | 'Nagad';
  accountNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: number;
}

export interface ActivationRequest {
  id: string;
  userId: string;
  userEmail: string;
  method: 'bKash' | 'Nagad';
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: number;
}

export interface PackagePurchase {
  id: string;
  userId: string;
  userEmail: string;
  packageId: string;
  packageName: string;
  amount: number;
  method: 'bKash' | 'Nagad';
  transactionId: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: number;
}

export interface AppSettings {
  activationFee: number;
  bkashNumber: string;
  nagadNumber: string;
  referralBonus: number;
  minWithdrawal: number;
  dailyBonusAmount: number;
  telegramLink: string;
}
