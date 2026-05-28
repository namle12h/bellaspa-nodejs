export type Role = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface BaseDoc {
  id: string | number;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface UserDoc extends BaseDoc {
  username: string;
  passwordHash: string;
  name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  status?: string;
  address?: string;
  role: Role;
  dob?: string | null;
  totalSpent?: number;
  rankLevel?: string;
  loyaltyPoints?: number;
  notes?: string;
  hireDate?: string | null;
  baseSalary?: number;
  bonus?: number;
  commissionRate?: number;
  staffRank?: string;
  totalRevenue?: number;
}

export interface AppointmentDoc extends BaseDoc {
  startAt: string;
  endAt: string;
  customerId: string | number | null;
  staffId?: string | number | null;
  roomId?: string | number | null;
  serviceId?: string | number | null;
  status: string;
  notes?: string;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
  transactionId?: string;
}

export interface ServiceDoc extends BaseDoc {
  name: string;
  price: number;
  durationMin: number;
  active: boolean;
  description?: string;
  imageUrl?: string;
  sections?: Array<Record<string, unknown>>;
  productUsages?: Array<Record<string, unknown>>;
}

export interface ProductDoc extends BaseDoc {
  name: string;
  sku?: string;
  uom: string;
  category?: string;
  brand?: string;
  description?: string;
  costPrice?: number;
  salePrice?: number;
  stockQty: number;
  reorderLevel?: number | null;
  expDate?: string | null;
  active?: boolean;
  imageUrl?: string;
  createdBy?: string | number | null;
  updatedBy?: string | number | null;
  details?: Record<string, unknown> | null;
  images?: Array<Record<string, unknown>>;
}

export interface InvoiceItemDoc {
  [key: string]: unknown;
}

export interface InvoiceDoc extends BaseDoc {
  total: number;
  status: string;
  appointmentId?: string | number | null;
  customerId?: string | number | null;
  items?: InvoiceItemDoc[];
  subTotal?: number | null;
  vat?: number | null;
  discountAmount?: number | null;
  paymentMethod?: string;
  amountPaid?: number | null;
  changeAmount?: number | null;
  notes?: string;
  transactionId?: string;
  txnRef: string;
  expiredAt?: string | null;
  receiverName?: string;
  receiverPhone?: string;
  addressDetail?: string;
  cityName?: string;
  districtName?: string;
  communeName?: string;
  type?: string;
}

export interface PaymentDoc extends BaseDoc {
  invoiceId?: string | number | null;
  invoiceTxnRef?: string | null;
  method: string;
  amount: number;
  paidAt: string;
}

export interface NotificationDoc extends BaseDoc {
  title: string;
  message: string;
  type: string;
  targetId?: string | number | null;
  entityType?: string;
  entityId?: string | number | null;
  isRead: boolean;
  isDeleted: boolean;
}

export interface ReviewDoc extends BaseDoc {
  customerId?: string | number | null;
  serviceId?: string | number | null;
  rating: number;
  comment?: string;
  status: string;
  imageUrl?: string;
}

export interface RefreshTokenDoc extends BaseDoc {
  email: string;
  token: string;
  expiryDate: string;
  refreshCount: number;
}

export interface OrderDoc extends InvoiceDoc {
  type: string;
}

export interface AuthenticatedRequestUser {
  id: string | number;
  username: string;
  email?: string;
  name?: string;
  phone?: string;
  address?: string;
  role: Role;
  passwordHash?: string;
}

export interface ApiResponse<T = unknown> {
  message?: string;
  error?: string;
  data?: T;
}
