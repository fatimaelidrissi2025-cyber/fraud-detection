// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface DashboardStats {
  totalTransactions: number;
  fraudRate: number;
  activeAlerts: number;
  modelAccuracy: number;
  fraudRateDelta: number;
  totalTransactionsDelta: number;
}

export interface VolumePoint {
  label: string;
  normal: number;
  fraud: number;
}

export interface VolumeResponse {
  data: VolumePoint[];
}

export interface StatusDistribution {
  normal: number;
  fraud: number;
  fraudPercent: number;
}

// ─── Transaction ──────────────────────────────────────────────────────────────

export type TransactionStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'FLAGGED';
export type TransactionType   = 'TRANSFER' | 'PAYMENT' | 'WITHDRAWAL' | 'DEPOSIT';

export interface Transaction {
  amount: number
  status: string
  createdAt: string
  id: number;
  accountIdentifier: number;
  action: string;
  mlPrediction: number; // 🔥 ajouter ça
  fraudScore: number; // 🔥 AJOUT
  review_status:string;
}

export interface TransactionRequest {
  amount: number;
  type: TransactionType;
  senderAccount: string;
  receiverAccount: string;
  description: string;
  mlPrediction: number; // 🔥 ajouter ça

}

export interface FraudAnalysisResult {
  transactionRef: string;
  fraudScore: number;
  isFraud: boolean;
  reason: string;
  mlPrediction: number; // 🔥 ajouter ça

}

// ─── Alert ────────────────────────────────────────────────────────────────────

export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertStatus   = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'DISMISSED';

export interface Alert {
  id: number;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  transactionId: number | null;
  createdAt: string;
  resolvedAt: string | null;
}

// ─── API Response ─────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
