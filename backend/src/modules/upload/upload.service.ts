import fs from 'fs/promises';
import path from 'path';
import { pipeline } from 'stream/promises';
import { createWriteStream } from 'fs';
import { MultipartFile } from '@fastify/multipart';
import { config } from '../../config/index.js';
import { AppError, ErrorCodes } from '../../middleware/error.middleware.js';
import { generateRandomId } from '../../utils/hash.js';

export class UploadService {
  async uploadFile(file: MultipartFile): Promise<{ url: string }> {
    // Validate mime type
    if (!config.upload.allowedMimeTypes.includes(file.mimetype as any)) {
      throw new AppError(
        ErrorCodes.INVALID_FILE_TYPE,
        `Invalid file type. Allowed: ${config.upload.allowedMimeTypes.join(', ')}`,
        400
      );
    }

    // Generate unique filename
    const ext = path.extname(file.filename) || '.jpg';
    const filename = `${generateRandomId(16)}${ext}`;
    const uploadDir = path.resolve(config.upload.dir);
    const filepath = path.join(uploadDir, filename);

    // Ensure upload directory exists
    await fs.mkdir(uploadDir, { recursive: true });

    // Save file
    await pipeline(file.file, createWriteStream(filepath));

    // Check if file was fully uploaded
    if (file.file.truncated) {
      // Remove partial file
      await fs.unlink(filepath).catch(() => {});
      throw new AppError(
        ErrorCodes.FILE_TOO_LARGE,
        `File too large. Maximum size: ${config.upload.maxFileSize / 1024 / 1024}MB`,
        400
      );
    }

    return {
      url: `/uploads/${filename}`,
    };
  }

  async deleteFile(filename: string): Promise<void> {
    const filepath = path.join(path.resolve(config.upload.dir), filename);
    await fs.unlink(filepath).catch(() => {});
  }
}
