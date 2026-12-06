import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { detectImageExtension } from './image-type';

/** Files live on the local disk (in Docker: bind-mounted to backend/uploads on the host). */
export const UPLOAD_DIR = join(process.cwd(), 'uploads');
export const UPLOAD_URL_PREFIX = '/uploads/';
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

@Injectable()
export class UploadsService {
  /** Saves a JPEG / PNG / WebP under a random name and returns its public path. */
  async saveImage(
    file: { buffer: Buffer } | undefined,
  ): Promise<{ url: string }> {
    if (!file?.buffer?.length)
      throw new BadRequestException('No file uploaded');
    const ext = detectImageExtension(file.buffer);
    if (!ext) {
      throw new BadRequestException(
        'Only JPEG, PNG or WebP images are allowed',
      );
    }
    const name = `${randomUUID()}.${ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(join(UPLOAD_DIR, name), file.buffer);
    return { url: `${UPLOAD_URL_PREFIX}${name}` };
  }
}
