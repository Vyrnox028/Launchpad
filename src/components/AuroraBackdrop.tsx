import React from 'react';

export const AuroraBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#F8FAFC] dark:bg-gradient-to-b dark:from-[#070B14] dark:via-[#090F1D] dark:to-[#0C1426] transition-colors duration-300"
    >
      {/* Subtle architectural coordinate dot grid masked toward horizon */}
      <div
        className="absolute inset-0 noise-overlay opacity-45 dark:opacity-55"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 65% at 50% 10%, black 35%, transparent 90%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 65% at 50% 10%, black 35%, transparent 90%)',
        }}
      />

      {/* Top Boreal Aurora Horizon Veil */}
      <div
        className="animate-orb-a absolute -top-44 left-[8%] h-[420px] w-[620px] rounded-full blur-[130px] opacity-20 dark:opacity-30"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(79, 70, 229, 0.75) 0%, rgba(14, 165, 233, 0.4) 45%, transparent 75%)',
        }}
      />
      <div
        className="animate-orb-b absolute -top-32 right-[4%] h-[380px] w-[540px] rounded-full blur-[130px] opacity-18 dark:opacity-25"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(20, 184, 166, 0.75) 0%, rgba(56, 189, 248, 0.35) 50%, transparent 75%)',
        }}
      />

      {/* Crisp hairline horizon glow in dark mode */}
      <div
        className="hidden dark:block absolute top-0 left-0 right-0 h-px opacity-45"
        style={{
          background:
            'linear-gradient(90deg, transparent 5%, rgba(56, 189, 248, 0.5) 35%, rgba(45, 212, 191, 0.55) 65%, transparent 95%)',
        }}
      />
    </div>
  );
};
