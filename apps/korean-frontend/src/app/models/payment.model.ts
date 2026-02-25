export interface PaymentRequest {
  transaction_id: string;
  amount: number;
}

export interface PaymentResponse {
  message: string;
  payment_verified: boolean;
  user_updated: boolean;
}

export interface PaymentStatus {
  is_premium: boolean;
  payment_date?: string;
  expiry_date?: string;
}