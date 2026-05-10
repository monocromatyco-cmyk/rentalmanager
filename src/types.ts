export type RentalPeriod = 'diario' | 'semanal' | 'quincenal' | 'mensual';

export interface Payment {
  id: string;
  amount: number;
  date: string; // ISO date string
  periodCovered: string; // description of period covered
  notes: string;
  receiptNumber: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  email: string;
  roomNumber: number;
  rentalPeriod: RentalPeriod;
  rentAmount: number;
  contractStartDate: string; // ISO date string
  deposit: number;
  notes: string;
  payments: Payment[];
  active: boolean;
  createdAt: string;
}

export interface Room {
  number: number;
  tenant: Tenant | null;
}

export type View = 'dashboard' | 'room-detail' | 'add-tenant' | 'edit-tenant' | 'payment-history' | 'add-payment' | 'receipt';
