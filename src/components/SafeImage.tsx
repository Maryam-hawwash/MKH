import React, { useState } from 'react';
import { Layers } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClass?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  aspectClass = 'aspect-[4/3]',
}) => {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F0EDFA] via-[#F8F8FC] to-[#D8C8FA]/50 text-[#111A32] border border-[#111A32]/10 ${aspectClass} ${className}`}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 25%, #9565E8 1px, transparent 1px), radial-gradient(circle at 75% 75%, #38C9C3 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <Layers className="w-7 h-7 mb-2 text-[#9565E8] relative z-10" strokeWidth={1.5} />
        <span className="relative z-10 px-4 text-center text-xs font-medium text-[#202B4A]/75 max-w-xs truncate">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
      loading="lazy"
    />
  );
};
