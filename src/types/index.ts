export interface Certificate {
  id: string;
  rfc: string;
  certificatePath: string;
  privateKeyPath: string;
  uploadedAt: string;
}

export interface DownloadRequest {
  requestId: string;
  rfc: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  dateFrom: string;
  dateTo: string;
  documentType: 'issued' | 'received';
  requestType: 'cfdi' | 'metadata';
  totalDocuments?: number;
  processedDocuments?: number;
  progress?: number;
  downloadUrl?: string;
  createdAt: string;
  completedAt?: string;
  error?: string;
}

export interface DownloadFilters {
  dateFrom: string;
  dateTo: string;
  documentType: 'issued' | 'received';
  requestType: 'cfdi' | 'metadata';
  rfcIssuer?: string;
  rfcReceiver?: string;
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}