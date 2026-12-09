import React from 'react';

interface BrandMarkProps {
  size?: number;
  showWordmark?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ size = 30, showWordmark = true }) => {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="lp-rocket-grad" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="52%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#14B8A6" />
          </linearGradient>
          <linearGradient id="lp-spark-grad" x1="20" y1="6" x2="34" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2DD4BF" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="11" fill="url(#lp-rocket-grad)" fillOpacity="0.14" />
        <path
          d="M28.5 9.5C28.5 9.5 22.8 9.2 18.2 13.8L14.8 17.2L10.6 18L9.2 21.2L13.8 22.6L17.4 26.2L18.8 30.8L22 29.4L22.8 25.2L26.2 21.8C30.8 17.2 30.5 11.5 30.5 11.5C30 10.4 29.5 10 28.5 9.5Z"
          fill="url(#lp-rocket-grad)"
        />
        <circle cx="22.8" cy="17.2" r="2.3" fill="#070B14" />
        <circle cx="22.8" cy="17.2" r="1.4" fill="url(#lp-spark-grad)" />
        <path d="M12.4 24.8C10.5 26.8 9.8 29.8 9.8 29.8C9.8 29.8 12.8 29.1 14.8 27.2L12.4 24.8Z" fill="#FBBF24" />
        <path d="M31 6.5L31.7 8.3L33.5 9L31.7 9.7L31 11.5L30.3 9.7L28.5 9L30.3 8.3L31 6.5Z" fill="#2DD4BF" />
      </svg>
      {showWordmark && (
        <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Launchpad
        </span>
      )}
    </span>
  );
};
