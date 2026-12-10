import React, { useEffect, useRef, useState } from 'react';
import { isPdfSource, renderPdfFirstPageToImage } from '../lib/pdfPreview';
import { trimBlackLetterboxBars } from '../lib/screenshotTrim';
import { UI_COPY, useLanguage } from '../lib/i18n';

interface DocumentPreviewImageProps {
  src?: string;
  previewImageUrl?: string;
  fileName?: string;
  previewType?: 'image' | 'pdf';
  cropHint?: 'screenshot-bars' | 'clean';
  alt: string;
  className?: string;
  onResolvedImage?: (resolvedUrl: string) => void;
}

/**
 * Renders any image or PDF certificate/document visually as a crisp, clean image.
 * - For PDFs: displays stored previewImageUrl or renders page 1 automatically via pdfjs-dist.
 * - For mobile screenshot images with black letterbox bars: trims only the dark bars outward from center.
 */
export const DocumentPreviewImage: React.FC<DocumentPreviewImageProps> = ({
  src,
  previewImageUrl,
  fileName,
  previewType,
  cropHint,
  alt,
  className = 'h-full w-full object-contain',
  onResolvedImage,
}) => {
  const { lang } = useLanguage();
  const renderingText = UI_COPY[lang].portfolio.renderingPreview;

  const isPdf = previewType === 'pdf' || isPdfSource(src, fileName);
  const onResolvedRef = useRef(onResolvedImage);
  onResolvedRef.current = onResolvedImage;

  const initialDisplay = previewImageUrl
    ? previewImageUrl
    : !isPdf && cropHint !== 'screenshot-bars' && src
    ? src
    : null;

  const [displaySrc, setDisplaySrc] = useState<string | null>(initialDisplay);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);

    if (previewImageUrl) {
      setDisplaySrc(previewImageUrl);
      onResolvedRef.current?.(previewImageUrl);
      return;
    }

    if (!src) {
      setDisplaySrc(null);
      return;
    }

    if (isPdf) {
      setDisplaySrc(null);
      renderPdfFirstPageToImage(src)
        .then((imgUrl) => {
          if (!active) return;
          setDisplaySrc(imgUrl);
          onResolvedRef.current?.(imgUrl);
        })
        .catch(() => {
          if (!active) return;
          setFailed(true);
        });
      return () => {
        active = false;
      };
    }

    if (cropHint === 'screenshot-bars') {
      trimBlackLetterboxBars(src)
        .then((trimmed) => {
          if (!active) return;
          setDisplaySrc(trimmed);
          onResolvedRef.current?.(trimmed);
        })
        .catch(() => {
          if (!active) return;
          setDisplaySrc(src);
          onResolvedRef.current?.(src);
        });
      return () => {
        active = false;
      };
    }

    setDisplaySrc(src);
    onResolvedRef.current?.(src);

    return () => {
      active = false;
    };
  }, [src, previewImageUrl, isPdf, cropHint]);

  if (failed || (!src && !previewImageUrl)) {
    return null;
  }

  if (!displaySrc) {
    return (
      <div
        aria-label={`${renderingText} ${alt}`}
        className="flex h-full w-full items-center justify-center bg-[#F0EDFA]/55 text-xs font-medium text-[#202B4A]/65"
      >
        {renderingText}
      </div>
    );
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
};
