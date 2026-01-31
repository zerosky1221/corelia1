import { z } from 'zod';

export const messageTypeSchema = z.enum(['TEXT', 'SYSTEM', 'PROOF']);

export const createMessageSchema = z.object({
  message: z.string().min(1).max(2000),
  type: messageTypeSchema.optional().default('TEXT'),
  attachments: z.array(z.string().url()).optional().default([]),
});

export const messagesQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('50'),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type MessagesQuery = z.infer<typeof messagesQuerySchema>;
