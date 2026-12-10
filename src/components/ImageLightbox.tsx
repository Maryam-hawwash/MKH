import React, { useEffect } from 'react';
import { Download, ExternalLink, X } from 'lucide-react';
import { UI_COPY, useLanguage } from '../lib/i18n';
import { sanitizeExternalUrl, sanitizeMediaOrDownloadUrl } from '../lib/urlSafety';
import { downloadSafeFile } from '../lib/cvDownload';

export interface LightboxPayload {
  title: string;
  subtitle?: string;
  imageUrl: string;
  originalUrl?: string;
  downloadUrl?: string;
  downloadName?: string;
  externalUrl?: string;
}

interface ImageLightboxProps {
  item: LightboxPayload | null;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ item, onClose }) => {
  const { lang } = useLanguage();
  const t = UI_COPY[lang].lightbox;
  const verifyLabel = UI_COPY[lang].portfolio.verify;
  const [showOriginal, setShowOriginal] = React.useState(false);

  useEffect(() => {
    setShowOriginal(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const activeSource = showOriginal && item.originalUrl ? item.originalUrl : item.imageUrl;
  const safeImageUrl = sanitizeMediaOrDownloadUrl(activeSource);
  const safeOriginalUrl = sanitizeMediaOrDownloadUrl(item.originalUrl);
  const safeDownloadUrl = sanitizeMediaOrDownloadUrl(item.downloadUrl || item.originalUrl || item.imageUrl);
  const safeExternalUrl = sanitizeExternalUrl(item.externalUrl);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111A32]/85 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#D8C8FA]/30 bg-[#FFFFFF] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#111A32] px-5 py-4 text-[#FFFFFF]">
          <div className="min-w-0">
            <h4 className="font-display text-base font-semibold text-[#FFFFFF] truncate">
              {item.title}
            </h4>
            {item.subtitle && (
              <p className="text-xs text-[#D8C8FA] truncate">{item.subtitle}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {safeOriginalUrl && safeOriginalUrl !== sanitizeMediaOrDownloadUrl(item.imageUrl) && (
              <button
                type="button"
                onClick={() => setShowOriginal((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <span>{showOriginal ? item.title.slice(0, 12) + '…' : t.openOriginal}</span>
              </button>
            )}
            {safeDownloadUrl && (
              <button
                type="button"
                onClick={() =>
                  void downloadSafeFile(safeDownloadUrl, item.downloadName || 'certificate')
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-[#38C9C3]" />
                <span>{t.downloadSource}</span>
              </button>
            )}
            {safeExternalUrl && (
              <a
                href={safeExternalUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-[#FFFFFF] hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <span>{verifyLabel}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#62BDEB]" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="rounded-full p-1.5 text-[#D8C8FA] hover:bg-white/15 hover:text-[#FFFFFF] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center bg-[#F0EDFA]/65 p-4 sm:p-6 max-h-[80vh] overflow-auto">
          {safeImageUrl && (
            <img
              src={safeImageUrl}
              alt={item.title}
              referrerPolicy="no-referrer"
              className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain bg-[#FFFFFF] shadow-sm"
            />
          )}
        </div>
      </div>
    </div>
  );
};
