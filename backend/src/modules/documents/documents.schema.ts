import { z } from 'zod';

export const uploadDocumentSchema = z.object({
  type: z.enum(['passport', 'id_card', 'driver_license', 'utility_bill', 'bank_statement']),
  fileUrl: z.string().min(1),
});

export const rejectDocumentSchema = z.object({
  notes: z.string().optional(),
});

export type UploadDocumentInput = z.infer<typeof uploadDocumentSchema>;
export type RejectDocumentInput = z.infer<typeof rejectDocumentSchema>;

export interface DocumentOutput {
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
