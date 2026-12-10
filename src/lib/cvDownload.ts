import { INITIAL_PORTFOLIO_DATA } from '../data/initialPortfolio';
import { sanitizeMediaOrDownloadUrl } from './urlSafety';

export interface PdfDownloadResult {
  ok: boolean;
  error?: string;
}

function isPdfMagicBytes(bytes: Uint8Array): boolean {
  // "%PDF-" in ASCII: 0x25 0x50 0x44 0x46 0x2D
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

function decodeBase64DataUrl(dataUrl: string): Uint8Array | null {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUrl.slice(0, commaIdx).toLowerCase();
  const payload = dataUrl.slice(commaIdx + 1);
  if (!header.includes('application/pdf') && !header.includes('application/octet-stream')) {
    return null;
  }
  try {
    if (header.includes(';base64')) {
      const binary = atob(payload);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    const decoded = decodeURIComponent(payload);
    const bytes = new Uint8Array(decoded.length);
    for (let i = 0; i < decoded.length; i++) {
      bytes[i] = decoded.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

async function resolvePdfBytes(src: string): Promise<Uint8Array | null> {
  if (!src) return null;

  if (src.startsWith('data:')) {
    const bytes = decodeBase64DataUrl(src);
    return bytes && isPdfMagicBytes(bytes) ? bytes : null;
  }

  try {
    const response = await fetch(src, { cache: 'no-store' });
    if (!response.ok) return null;
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    // Guard against static SPA fallbacks returning index.html with 200 OK
    if (contentType.includes('text/html')) return null;
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (!isPdfMagicBytes(bytes)) return null;
    return bytes;
  } catch {
    return null;
  }
}

function triggerBlobDownload(bytes: Uint8Array, fileName: string, mimeType = 'application/pdf'): void {
  const safeBytes = new Uint8Array(bytes.byteLength);
  safeBytes.set(bytes);
  const blob = new Blob([safeBytes], { type: mimeType });
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = fileName;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
}

/**
 * Verifies real %PDF bytes (avoiding static-host HTML fallback bugs and browser
 * data:-URI size limits) and triggers a reliable file download.
 */
export async function downloadVerifiedPdf(
  primaryUrl: string | undefined,
  fileName?: string,
  fallbackUrl: string = INITIAL_PORTFOLIO_DATA.contact.cvUrl
): Promise<PdfDownloadResult> {
  const safePrimary = sanitizeMediaOrDownloadUrl(primaryUrl);
  const safeFallback = sanitizeMediaOrDownloadUrl(fallbackUrl);
  const targetName = (fileName || 'Maryam_Khalid_Hawwash_CV 2.pdf').trim();
  const normalizedName = targetName.toLowerCase().endsWith('.pdf')
    ? targetName
    : `${targetName}.pdf`;

  let bytes = await resolvePdfBytes(safePrimary);
  if (!bytes && safeFallback && safeFallback !== safePrimary) {
    bytes = await resolvePdfBytes(safeFallback);
  }

  if (!bytes) {
    return {
      ok: false,
      error: 'PDF file could not be verified.',
    };
  }

  triggerBlobDownload(bytes, normalizedName, 'application/pdf');
  return { ok: true };
}

/**
 * Downloads a general attachment (PDF, image, text, or external URL) safely.
 */
export async function downloadSafeFile(
  url: string | undefined,
  fileName: string
): Promise<boolean> {
  const safeUrl = sanitizeMediaOrDownloadUrl(url);
  if (!safeUrl) return false;

  if (safeUrl.toLowerCase().includes('.pdf') || safeUrl.startsWith('data:application/pdf')) {
    const res = await downloadVerifiedPdf(safeUrl, fileName, '');
    return res.ok;
  }

  try {
    if (safeUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = safeUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    }

    const res = await fetch(safeUrl, { cache: 'no-store' });
    if (!res.ok) return false;
    const blob = await res.blob();
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(blobUrl), 30000);
    return true;
  } catch {
    return false;
  }
}
