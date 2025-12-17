import { User } from "./user.types";

export type ConnectionStatus = 'pending' | 'accepted' | 'rejected';

export interface Connection {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: ConnectionStatus;
  requestedAt: Date;
  acceptedAt?: Date;
}

export interface ConnectionRequest {
  id: string;
  fromUser: User;
  toUser: User;
  status: ConnectionStatus;
  message?: string;
}