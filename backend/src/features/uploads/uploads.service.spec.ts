import { BadRequestException } from '@nestjs/common';
import { readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { detectImageExtension } from './image-type';
import { UPLOAD_DIR, UploadsService } from './uploads.service';

const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);
const webp = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.alloc(4),
  Buffer.from('WEBP'),
]);

describe('detectImageExtension', () => {
  it('recognises JPEG, PNG and WebP by their bytes', () => {
    expect(detectImageExtension(jpg)).toBe('jpg');
    expect(detectImageExtension(png)).toBe('png');
    expect(detectImageExtension(webp)).toBe('webp');
    expect(detectImageExtension(Buffer.from('<svg></svg>'))).toBeNull();
    expect(detectImageExtension(Buffer.from('GIF89a'))).toBeNull();
  });
});

describe('UploadsService', () => {
  const service = new UploadsService();

  it('saves an image under a random name and returns its path', async () => {
    const { url } = await service.saveImage({ buffer: png });
    expect(url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    const path = join(UPLOAD_DIR, url.replace('/uploads/', ''));
    expect(await readFile(path)).toEqual(png);
    await rm(path);
  });

  it('rejects a missing file and non-images', async () => {
    await expect(service.saveImage(undefined)).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(
      service.saveImage({ buffer: Buffer.from('<script>alert(1)</script>') }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
