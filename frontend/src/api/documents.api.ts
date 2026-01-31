import { apiClient } from './client';

export interface Document {
  id: string;
  userId: string;
  type: string;
  status: string;
  fileUrl: string;
  reviewedAt: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export type DocumentType = 'passport' | 'id_card' | 'driver_license' | 'utility_bill' | 'bank_statement';

export const documentsApi = {
  async upload(type: DocumentType, fileUrl: string): Promise<Document> {
    return apiClient.post<Document>('/documents', { type, fileUrl });
  },

  async getMyDocuments(): Promise<Document[]> {
    return apiClient.get<Document[]>('/documents/my');
  },

  async getDocumentById(id: string): Promise<Document> {
    return apiClient.get<Document>(`/documents/${id}`);
  },

  // Admin methods
  async getPendingDocuments(): Promise<Document[]> {
    return apiClient.get<Document[]>('/documents/pending');
  },

  async approveDocument(id: string): Promise<Document> {
    return apiClient.post<Document>(`/documents/${id}/approve`);
  },

  async rejectDocument(id: string, notes?: string): Promise<Document> {
    return apiClient.post<Document>(`/documents/${id}/reject`, { notes });
  },
};
