import { User } from "./user.types";

export type InvestmentStatus = 'pending' | 'approved' | 'completed' | 'rejected';
export type PaymentMethod = 'paypal' | 'metamask' | 'bank_transfer';

export interface Investment {
  id: string;
  investorId: string;
  startupId: string;
  amount: number;
  equityPercentage?: number;
  status: InvestmentStatus;
  paymentMethod: PaymentMethod;
  transactionHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvestmentRequest {
  id: string;
  investor: User;
  startup: User;
  amount: number;
  message?: string;
  status: InvestmentStatus;
}