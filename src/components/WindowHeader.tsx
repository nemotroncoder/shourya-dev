import type { ReactNode } from 'react';

interface WindowHeaderProps {
  title: string;
  rightContent?: ReactNode;
  className?: string;
}

export function WindowHeader({
  title,
  rightContent,
  className = '',
}: WindowHeaderProps) {
  return (
    <div
      className={`flex min-h-[44px] items-center justify-between gap-3 border-b border-[#E7E0D6] bg-[#FAF7F2] px-4 py-2.5 sm:px-5 ${className}`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full border border-[#D9CBB8] bg-[#E8DDD0]" />
          <span className="h-2.5 w-2.5 rounded-full border border-[#E6C596] bg-[#F4DFBE]" />
          <span className="h-2.5 w-2.5 rounded-full border border-[#D97706]/40 bg-[#FDE68A]" />
        </div>
        <span className="truncate font-mono text-[11px] font-medium tracking-wide text-[#57534E] sm:text-xs">
          {title}
        </span>
      </div>

      {rightContent && (
        <div className="shrink-0 text-right">{rightContent}</div>
      )}
    </div>
  );
}
