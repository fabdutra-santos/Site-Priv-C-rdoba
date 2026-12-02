import React, { useState } from 'react';

interface ArchVizImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackTitle?: string;
  fallbackSubtitle?: string;
}

export const ArchVizImage: React.FC<ArchVizImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'PRIVÊ CÓRDOBA',
  fallbackSubtitle = 'Rivas Monteiro Construtora',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-brand-surface via-white to-brand-surface p-6 text-center select-none overflow-hidden border border-brand-border ${className}`}
      >
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'linear-gradient(to right, #DDE1EC 1px, transparent 1px), linear-gradient(to bottom, #DDE1EC 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <svg
          className="w-10 h-10 text-brand-navy/40 mb-3 relative z-10"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.2}
            d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"
          />
        </svg>
        <span className="text-xs font-display font-medium tracking-widest text-brand-navy uppercase relative z-10">
          {fallbackTitle}
        </span>
        <span className="text-[11px] text-brand-muted mt-1 relative z-10">
          {fallbackSubtitle}
        </span>
      </div>
    );
  }

  return (
    <>
      {!isLoaded && (
        <div className="absolute inset-0 bg-brand-surface animate-pulse pointer-events-none" />
      )}
      <img
        src={src}
        alt={alt || fallbackTitle}
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300 pointer-events-none select-none`}
        {...props}
      />
    </>
  );
};
