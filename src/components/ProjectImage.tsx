import { useState } from 'react';
import { ImagePlus } from 'lucide-react';

interface ProjectImageProps {
  src: string;
  alt: string;
  title?: string;
  className?: string;
  compact?: boolean;
}

export function ProjectImage({
  src,
  alt,
  title,
  className = '',
  compact = false,
}: ProjectImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center border border-dashed border-[#D6CCC0] bg-[#F5F0E8] text-center ${
          compact ? 'p-2' : 'p-6'
        } ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className={`flex items-center justify-center rounded-lg border border-[#E7E0D6] bg-white text-[#B45309] shadow-sm ${
            compact ? 'h-7 w-7' : 'mb-3 h-11 w-11'
          }`}
        >
          <ImagePlus className={compact ? 'h-3.5 w-3.5' : 'h-5 w-5'} aria-hidden="true" />
        </div>
        {!compact && (
          <>
            <p className="text-sm font-medium text-[#1C1917]">{title || alt}</p>
            <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[#57534E]">
              {hasError
                ? 'Image failed to load — check URL in /admin or src/data/projects.ts'
                : 'Add screenshot URL via /admin or src/data/projects.ts'}
            </p>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
