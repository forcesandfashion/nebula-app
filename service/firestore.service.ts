import { db } from '../config/firebase';
import {
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { Connection, ConnectionStatus, Investment, InvestmentStatus } from '@/types';

export class FirestoreService {
  // Connection Methods
  static async sendConnectionRequest(fromUserId: string, toUserId: string, message?: string) {
    try {
      const connectionsRef = collection(db, 'connections');
      const connectionDoc = await addDoc(connectionsRef, {
        fromUserId,
        toUserId,
        message,
        status: 'pending' as ConnectionStatus,
        requestedAt: serverTimestamp(),
      });

      return { success: true, connectionId: connectionDoc.id };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async acceptConnection(connectionId: string) {
    try {
      const connectionRef = doc(db, 'connections', connectionId);
      await updateDoc(connectionRef, {
        status: 'accepted' as ConnectionStatus,
        acceptedAt: serverTimestamp(),
      });

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Investment Methods
  static async createInvestmentRequest(
    investorId: string,
    startupId: string,
    amount: number,
    message?: string
  ) {
    try {
      const investmentsRef = collection(db, 'investments');
      const investmentDoc = await addDoc(investmentsRef, {
        investorId,
        startupId,
        amount,
        message,
        status: 'pending' as InvestmentStatus,
        createdAt: serverTimestamp(),
      });

      return { success: true, investmentId: investmentDoc.id };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  static async updateInvestmentStatus(
    investmentId: string,
    status: InvestmentStatus,
    transactionHash?: string
  ) {
    try {
      const investmentRef = doc(db, 'investments', investmentId);
      const updateData: any = {
        status,
        updatedAt: serverTimestamp(),
      };

      if (transactionHash) {
        updateData.transactionHash = transactionHash;
        updateData.paymentMethod = transactionHash.startsWith('0x') ? 'metamask' : 'paypal';
      }

      await updateDoc(investmentRef, updateData);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}