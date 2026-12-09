import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, BadgeCheck, Compass, Lock, Rocket, ShieldCheck, Sparkles, Sun, Moon } from 'lucide-react';
import { t } from '../i18n/translations';
import { LanguageCode } from '../types/launchpad';
import { BrandMark } from './BrandMark';

interface LandingWelcomeProps {
  language: LanguageCode;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  onStartOnboarding: () => void;
  onQuickPreview: () => void;
}

export const LandingWelcome: React.FC<LandingWelcomeProps> = ({
  language,
  theme,
  onToggleTheme,
  onToggleLanguage,
  onStartOnboarding,
  onQuickPreview,
}) => {
  const steps = [
    {
      num: '01',
      title: language === 'hi' ? 'अपनी रुचियाँ चुनें' : 'Share your interests',
      desc:
        language === 'hi'
          ? 'टेक, डिज़ाइन, संगीत, खेल या स्वयंसेवा चुनें।'
          : 'Pick topics, skills, and your city in under 30 seconds.',
      icon: <Sparkles className="w-4 h-4 text-[#EC4899]" />,
    },
    {
      num: '02',
      title: language === 'hi' ? 'पारदर्शी मैच स्कोर' : 'Get matched',
      desc:
        language === 'hi'
          ? 'देखें कि कोई अवसर आपसे क्यों मेल खाता है।'
          : 'See exact match percentages and skill fit breakdowns.',
      icon: <Rocket className="w-4 h-4 text-[#2DD4BF]" />,
    },
    {
      num: '03',
      title: language === 'hi' ? 'शहर और मैप एक्सप्लोर करें' : 'Explore your city',
      desc:
        language === 'hi'
          ? 'फ़िल्टर, मैप व्यू या Launch Copilot का उपयोग करें।'
          : 'Browse curated events on an interactive map or ask Copilot.',
      icon: <Compass className="w-4 h-4 text-[#22D3EE]" />,
    },
    {
      num: '04',
      title: language === 'hi' ? 'नियंत्रित पंजीकरण' : 'Register privately',
      desc:
        language === 'hi'
          ? 'आयोजक केवल वही देखते हैं जिसकी आप अनुमति देते हैं।'
          : 'Preview exactly what organisers see before confirming.',
      icon: <ShieldCheck className="w-4 h-4 text-[#FACC15]" />,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Clean 3-zone top bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-4 py-4 sm:px-6">
        <BrandMark />
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="min-h-[40px] rounded-xl border border-slate-200/90 bg-white/70 px-3 text-xs font-semibold text-[#0F172A] backdrop-blur-md transition hover:bg-white dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC] dark:hover:bg-white/10 whitespace-nowrap"
          >
            {language === 'en' ? 'हिंदी' : 'English'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200/90 bg-white/70 text-[#0F172A] backdrop-blur-md transition hover:bg-white dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC] dark:hover:bg-white/10"
            aria-label="Toggle color theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Hero pitch */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#0D9488] dark:text-[#2DD4BF]">
              <Lock className="w-3.5 h-3.5" />
              <span>{t(language, 'privacyPromise')}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#0F172A] dark:text-[#F8FAFC] [text-wrap:balance]">
              <span className="aurora-gradient-text">
                {t(language, 'onboardingWelcomeTitle')}
              </span>
            </h1>

            <p className="max-w-xl text-base sm:text-lg leading-relaxed text-slate-900/75 dark:text-[#94A3B8]">
              {t(language, 'onboardingWelcomeSubtitle')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={onStartOnboarding}
                className="aurora-cta-bg inline-flex min-h-[48px] items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#0EA5E9]/25 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-[#22D3EE] whitespace-nowrap"
              >
                <span>{t(language, 'startOnboarding')}</span>
                <ArrowRight className="w-4 h-4" />
              </motion.button>

              <button
                type="button"
                onClick={onQuickPreview}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-slate-900/15 bg-white/80 px-5 py-3 text-sm font-semibold text-[#0F172A] backdrop-blur-md transition hover:bg-white dark:border-slate-700/90 dark:bg-slate-900/70 dark:text-[#F8FAFC] dark:hover:bg-white/10 whitespace-nowrap"
              >
                <span>{t(language, 'quickDemo')}</span>
              </button>
            </div>
          </div>

          {/* Animated Product Preview Card */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="glass-surface relative overflow-hidden rounded-3xl border border-slate-200/90 bg-white/85 p-5 shadow-xl backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/75"
            >
              <div
                className="h-28 rounded-2xl p-4 flex flex-col justify-between text-white"
                style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #0EA5E9 55%, #14B8A6 100%)' }}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>Tech · Hackathon</span>
                  <span className="font-mono-tabular text-[#FACC15]">Closes in 1d 14h</span>
                </div>
                <div className="font-display text-lg font-bold">Aurora Builders AI Hackathon</div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#0F172A] dark:text-slate-200">
                    <span>Bengaluru Civic Tech Collective</span>
                    <BadgeCheck className="w-3.5 h-3.5 text-[#2DD4BF]" />
                  </div>
                  <p className="mt-1 text-xs text-slate-900/65 dark:text-[#94A3B8]">
                    Matches your Tech interest + React skill · 3 km away
                  </p>
                </div>
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#2DD4BF] font-mono-tabular text-xs font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                  96%
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200/90 dark:border-slate-800/90 pt-3 flex items-center justify-between text-xs text-slate-900/70 dark:text-[#94A3B8]">
                <span>154 people registered</span>
                <span className="text-[#0D9488] dark:text-[#2DD4BF] font-medium">Email & phone hidden</span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* 4-Step How Launchpad Works Walkthrough */}
        <section className="mt-12 sm:mt-16">
          <h2 className="font-display text-lg font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
            {t(language, 'howItWorks')}
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div
                key={step.num}
                className="glass-surface rounded-2xl border border-slate-200/90 bg-white/75 p-4 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular text-xs font-semibold text-slate-900/50 dark:text-[#94A3B8]">
                    {step.num}
                  </span>
                  {step.icon}
                </div>
                <h3 className="mt-2.5 font-display text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-900/70 dark:text-[#94A3B8]">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};
