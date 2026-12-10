import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const previewCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string>>();

async function sourceToUint8Array(source: File | string): Promise<Uint8Array> {
  if (typeof source !== 'string') {
    const buffer = await source.arrayBuffer();
    return new Uint8Array(buffer);
  }

  if (source.startsWith('data:')) {
    const commaIdx = source.indexOf(',');
    const header = source.slice(0, commaIdx);
    const payload = source.slice(commaIdx + 1);
    if (header.includes(';base64')) {
      const binary = atob(payload);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes;
    }
    const decoded = decodeURIComponent(payload);
    return new TextEncoder().encode(decoded);
  }

  const res = await fetch(source);
  if (!res.ok) {
    throw new Error(`Could not load PDF (${res.status})`);
  }
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

/**
 * Renders the first page of a PDF (File, URL, or data URL) to a high-clarity PNG/JPEG data URL.
 */
export async function renderPdfFirstPageToImage(
  source: File | string,
  targetWidth = 1400
): Promise<string> {
  const cacheKey = typeof source === 'string' ? `${source.slice(0, 120)}::${source.length}::${targetWidth}` : null;
  if (cacheKey) {
    const cached = previewCache.get(cacheKey);
    if (cached) return cached;
    const pending = inFlightCache.get(cacheKey);
    if (pending) return pending;
  }

  const task = (async () => {
    const data = await sourceToUint8Array(source);
    const loadingTask = pdfjsLib.getDocument({ data });
    const pdf = await loadingTask.promise;
    try {
      const page = await pdf.getPage(1);
      const baseViewport = page.getViewport({ scale: 1 });
      const scale = Math.min(2.4, Math.max(1.2, targetWidth / Math.max(baseViewport.width, 1)));
      const viewport = page.getViewport({ scale });

      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas 2D context unavailable');
      }

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        viewport,
        canvas,
      }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      if (cacheKey) {
        previewCache.set(cacheKey, dataUrl);
      }
      return dataUrl;
    } finally {
      await loadingTask.destroy();
    }
  })();

  if (cacheKey) {
    inFlightCache.set(cacheKey, task);
    try {
      return await task;
    } finally {
      inFlightCache.delete(cacheKey);
    }
  }

  return task;
}

export function isPdfSource(url?: string, fileName?: string): boolean {
  if (fileName && fileName.toLowerCase().endsWith('.pdf')) return true;
  if (!url) return false;
  return (
    url.startsWith('data:application/pdf') ||
    url.toLowerCase().split('?')[0].endsWith('.pdf')
  );
}
