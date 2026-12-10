/**
 * Validates external navigation URLs (only http:, https:, or safe relative paths).
 * Blocks javascript:, data:, vbscript:, and malformed schemes.
 */
export function sanitizeExternalUrl(url?: string): string {
  const raw = (url ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Validates image/document media and download sources:
 * permits safe relative paths (/assets/...), http(s), and image/PDF data URLs.
 */
export function sanitizeMediaOrDownloadUrl(url?: string): string {
  const raw = (url ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('/')) return raw;
  if (/^data:(image\/(png|jpe?g|webp|gif|svg\+xml)|application\/pdf);base64,/i.test(raw)) {
    return raw;
  }
  return sanitizeExternalUrl(raw);
}
