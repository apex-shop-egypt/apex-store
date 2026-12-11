import { cn } from '@/utils/cn';

interface ApexLogoMarkProps {
  className?: string;
  variant?: 'dark' | 'light';
}

export function ApexLogoMark({ className, variant = 'dark' }: ApexLogoMarkProps) {
  const textColor = variant === 'light' ? 'text-bg-commerce' : 'text-ink-primary';

  return (
    <span className={cn('inline-flex items-center gap-2 select-none', textColor, className)}>
      <svg
        width="22"
        height="18"
        viewBox="0 0 28 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path d="M14 2L26 22H20.4L14 11.2L7.6 22H2L14 2Z" fill="url(#apexGoldLogoGrad)" />
        <path d="M14 14.5L18.2 22H9.8L14 14.5Z" fill="#D4AF37" fillOpacity="0.45" />
        <defs>
          <linearGradient
            id="apexGoldLogoGrad"
            x1="2"
            y1="2"
            x2="26"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#EAC85B" />
            <stop offset="0.5" stopColor="#D4AF37" />
            <stop offset="1" stopColor="#A6801B" />
          </linearGradient>
        </defs>
      </svg>
      <span className="text-xs sm:text-[13px] font-semibold tracking-[0.24em] uppercase font-sans">
        A P E X
      </span>
    </span>
  );
}
