const trimmedCache = new Map<string, string>();
const trimmedInFlight = new Map<string, Promise<string>>();

/**
 * Trims solid dark top/bottom phone-screenshot letterbox bars while preserving 100% of
 * the actual certificate rectangle (names, logos, dates, and signatures untouched).
 */
export async function trimBlackLetterboxBars(imageUrl: string): Promise<string> {
  const cached = trimmedCache.get(imageUrl);
  if (cached) return cached;

  const pending = trimmedInFlight.get(imageUrl);
  if (pending) return pending;

  const promise = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(imageUrl);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(imageUrl);
          return;
        }

        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, w, h);

        const isDarkRow = (y: number): boolean => {
          let darkPixels = 0;
          const samples = Math.min(w, 120);
          const step = Math.max(1, Math.floor(w / samples));
          let count = 0;
          for (let x = 0; x < w; x += step) {
            const idx = (y * w + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            if (r < 18 && g < 18 && b < 18) darkPixels++;
            count++;
          }
          return count > 0 && darkPixels / count > 0.94;
        };

        // Scan outward from vertical center so top UI pills ("1 من 1") are completely skipped
        const midY = Math.floor(h / 2);
        let topY = 0;
        let darkStreak = 0;
        for (let y = midY; y >= 0; y--) {
          if (isDarkRow(y)) {
            darkStreak++;
            if (darkStreak >= 6) {
              topY = Math.min(midY, y + darkStreak);
              break;
            }
          } else {
            darkStreak = 0;
          }
        }

        let bottomY = h - 1;
        darkStreak = 0;
        for (let y = midY; y < h; y++) {
          if (isDarkRow(y)) {
            darkStreak++;
            if (darkStreak >= 6) {
              bottomY = Math.max(midY, y - darkStreak);
              break;
            }
          } else {
            darkStreak = 0;
          }
        }

        const cropHeight = bottomY - topY + 1;
        // Only trim if meaningful letterbox bars were detected and the cropped area is >= 25% of height
        if (cropHeight < h * 0.25 || cropHeight > h * 0.92) {
          resolve(imageUrl);
          return;
        }

        const outCanvas = document.createElement('canvas');
        outCanvas.width = w;
        outCanvas.height = cropHeight;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          resolve(imageUrl);
          return;
        }
        outCtx.drawImage(canvas, 0, topY, w, cropHeight, 0, 0, w, cropHeight);
        const result = outCanvas.toDataURL('image/jpeg', 0.94);
        trimmedCache.set(imageUrl, result);
        resolve(result);
      } catch {
        resolve(imageUrl);
      }
    };
    img.onerror = () => resolve(imageUrl);
    img.src = imageUrl;
  });

  trimmedInFlight.set(imageUrl, promise);
  try {
    return await promise;
  } finally {
    trimmedInFlight.delete(imageUrl);
  }
}
