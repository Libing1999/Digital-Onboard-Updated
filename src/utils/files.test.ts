import { describe, expect, it } from 'vitest';

import { detectPreviewableType } from './files';

const blobOf = (bytes: number[] | string, type = ''): Blob =>
  new Blob([typeof bytes === 'string' ? bytes : new Uint8Array(bytes)], { type });

describe('detectPreviewableType', () => {
  it('recognises PNG, JPEG and PDF by content', async () => {
    await expect(
      detectPreviewableType(blobOf([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])),
    ).resolves.toBe('image/png');
    await expect(detectPreviewableType(blobOf([0xff, 0xd8, 0xff, 0xe0]))).resolves.toBe(
      'image/jpeg',
    );
    await expect(detectPreviewableType(blobOf('%PDF-1.7'))).resolves.toBe('application/pdf');
  });

  it('rejects active content even when it claims to be an image or PDF', async () => {
    await expect(
      detectPreviewableType(blobOf('<html><script>alert(1)</script></html>', 'image/png')),
    ).resolves.toBeNull();
    await expect(
      detectPreviewableType(blobOf('<svg onload="alert(1)"/>', 'application/pdf')),
    ).resolves.toBeNull();
    await expect(detectPreviewableType(blobOf(''))).resolves.toBeNull();
  });
});
