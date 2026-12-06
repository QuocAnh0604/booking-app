/** Image formats accepted for upload, recognised by their first bytes (the client's MIME type can lie). */
const SIGNATURES = [
  {
    ext: 'jpg',
    test: (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  },
  {
    ext: 'png',
    test: (b: Buffer) =>
      b
        .subarray(0, 8)
        .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    ext: 'webp',
    test: (b: Buffer) =>
      b.subarray(0, 4).toString('ascii') === 'RIFF' &&
      b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
] as const;

/** File extension for a JPEG, PNG or WebP buffer, or null for anything else. */
export function detectImageExtension(buffer: Buffer): string | null {
  return SIGNATURES.find((signature) => signature.test(buffer))?.ext ?? null;
}
