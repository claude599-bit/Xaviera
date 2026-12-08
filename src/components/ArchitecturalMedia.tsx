import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ArchitecturalMediaProps {
  src?: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  zoomOnHover?: boolean;
  label?: string;
  sublabel?: string;
  sizes?: string;
  demoCaption?: string;
}

function deriveResponsiveSrcSet(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('/assets/demo/') && src.endsWith('.webp') && !src.endsWith('-sm.webp')) {
    const smallUrl = src.replace(/\.webp$/, '-sm.webp');
    return `${smallUrl} 640w, ${src} 1200w`;
  }
  return undefined;
}

export function ArchitecturalMedia({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = '',
  priority = false,
  zoomOnHover = true,
  label,
  sublabel,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  demoCaption,
}: ArchitecturalMediaProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const showImage = Boolean(src && src.trim().length > 0 && !hasError);
  const srcSet = deriveResponsiveSrcSet(src);

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden bg-[#EFEAE1] ${
          zoomOnHover ? 'media-zoom-hover' : ''
        } ${aspectClass} ${className}`}
      >
        <img
          src={src}
          srcSet={srcSet}
          sizes={srcSet ? sizes : undefined}
          alt={alt}
          width={1200}
          height={900}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onLoad={() => setLoaded(true)}
          onError={() => setHasError(true)}
          className={`w-full h-full object-cover transition-opacity duration-700 ease-out ${
            loaded ? 'opacity-100' : 'opacity-90'
          } ${imgClassName}`}
        />
        {demoCaption && (
          <span className="absolute bottom-2.5 left-2.5 bg-[#14110F]/80 text-[#FAF7F2] px-2.5 py-1 text-[10px] font-medium tracking-wide pointer-events-none">
            {demoCaption}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-[#EFEAE1] border border-black/10 flex flex-col items-center justify-center p-6 text-center select-none ${aspectClass} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 240"
        className="absolute inset-0 w-full h-full opacity-45 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="xaviera-ivory-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAF7F2" />
            <stop offset="100%" stopColor="#E6DDD0" />
          </linearGradient>
        </defs>
        <rect width="320" height="240" fill="url(#xaviera-ivory-grad)" />
        <line x1="0" y1="0" x2="320" y2="240" stroke="#DE9433" strokeWidth="0.75" strokeOpacity="0.45" />
        <line x1="320" y1="0" x2="0" y2="240" stroke="#870B0B" strokeWidth="0.75" strokeOpacity="0.28" />
        <polygon
          points="160,72 198,120 160,168 122,120"
          fill="none"
          stroke="#870B0B"
          strokeWidth="1"
          strokeOpacity="0.35"
        />
        <polygon
          points="160,96 178,120 160,144 142,120"
          fill="#870B0B"
          fillOpacity="0.06"
          stroke="#DE9433"
          strokeWidth="0.8"
          strokeOpacity="0.55"
        />
      </svg>
      <div className="relative z-10 max-w-xs">
        <div className="w-9 h-9 mx-auto mb-3 border border-[#870B0B]/25 bg-white/80 flex items-center justify-center">
          <ImageIcon className="w-4 h-4 text-[#870B0B]" />
        </div>
        <p className="text-xs font-semibold text-[#1E1B18] tracking-wide">
          {label || 'Xaviera Hôtel — Tropicana'}
        </p>
        <p className="text-[11px] text-[#5C554E] mt-1 leading-relaxed">
          {sublabel || 'Photographie officielle ajoutée depuis le back-office'}
        </p>
      </div>
    </div>
  );
}
