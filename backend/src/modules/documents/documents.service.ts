import { prisma } from '../../utils/db.js';
import { notFound } from '../../middleware/error.middleware.js';
import { calculateTrustScore, getVerificationLevel } from '../../utils/trustScore.js';
import { UploadDocumentInput, DocumentOutput } from './documents.schema.js';

export class DocumentsService {
  async uploadDocument(userId: string, input: UploadDocumentInput): Promise<DocumentOutput> {
    // Check if document of this type already exists
    const existing = await prisma.document.findFirst({
      where: { userId, type: input.type },
    });

    let document;
    if (existing) {
      // Update existing document
      document = await prisma.document.update({
        where: { id: existing.id },
        data: {
          fileUrl: input.fileUrl,
          status: 'pending',
          reviewedAt: null,
          reviewNotes: null,
        },
      });
    } else {
      // Create new document
      document = await prisma.document.create({
        data: {
          userId,
          type: input.type,
          fileUrl: input.fileUrl,
          status: 'pending',
        },
      });
    }

    return this.formatDocument(document);
  }

  async getMyDocuments(userId: string): Promise<DocumentOutput[]> {
    const documents = await prisma.document.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return documents.map((doc) => this.formatDocument(doc));
  }

  async getDocumentById(documentId: string): Promise<DocumentOutput> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      notFound('Document not found');
    }

    return this.formatDocument(document!);
  }

  async approveDocument(documentId: string): Promise<DocumentOutput> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      notFound('Document not found');
    }

    // Update document status
    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'approved',
        reviewedAt: new Date(),
      },
    });

    // Update user verification status based on document type
    const updateData: Record<string, boolean> = {};
    if (['passport', 'id_card', 'driver_license'].includes(document!.type)) {
      updateData.identityVerified = true;
    } else if (['utility_bill', 'bank_statement'].includes(document!.type)) {
      updateData.addressVerified = true;
    }

    if (Object.keys(updateData).length > 0) {
      const user = await prisma.user.update({
        where: { id: document!.userId },
        data: updateData,
      });

      // Recalculate trust score
      const trustScore = calculateTrustScore({
        walletConnected: user.walletConnected,
        telegramVerified: user.telegramVerified,
        identityVerified: user.identityVerified,
        addressVerified: user.addressVerified,
        bankLinked: user.bankLinked,
        dealsCompleted: user.dealsCompleted,
        rating: Number(user.rating),
      });

      const verificationLevel = getVerificationLevel(trustScore);

      await prisma.user.update({
        where: { id: document!.userId },
        data: { trustScore, verificationLevel },
      });
    }

    return this.formatDocument(updatedDocument);
  }

  async rejectDocument(documentId: string, notes?: string): Promise<DocumentOutput> {
    const document = await prisma.document.findUnique({
      where: { id: documentId },
    });

    if (!document) {
      notFound('Document not found');
    }

    const updatedDocument = await prisma.document.update({
      where: { id: documentId },
      data: {
        status: 'rejected',
        reviewedAt: new Date(),
        reviewNotes: notes || null,
      },
    });

    return this.formatDocument(updatedDocument);
  }

  async getPendingDocuments(): Promise<DocumentOutput[]> {
    const documents = await prisma.document.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'asc' },
    });

    return documents.map((doc) => this.formatDocument(doc));
  }

  private formatDocument(document: any): DocumentOutput {
    return {
      id: document.id,
      userId: document.userId,
      type: document.type,
      status: document.status,
      fileUrl: document.fileUrl,
      reviewedAt: document.reviewedAt?.toISOString() || null,
      reviewNotes: document.reviewNotes,
      createdAt: document.createdAt.toISOString(),
      updatedAt: document.updatedAt.toISOString(),
    };
  }
}
