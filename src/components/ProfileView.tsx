import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Compass,
  Copy,
  Download,
  EyeOff,
  Flame,
  Globe,
  Lock,
  Moon,
  Plus,
  Rocket,
  ShieldCheck,
  Sparkles,
  Sun,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import {
  BADGE_DEFINITIONS,
  CITIES,
  EVENT_TYPES,
  INTEREST_CATEGORIES,
} from '../data/categories';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { t } from '../i18n/translations';
import {
  AccessibilitySettings,
  EventType,
  InterestCategory,
  LanguageCode,
  OpportunityMatch,
  RegistrationRecord,
  UserProfile,
} from '../types/launchpad';

interface ProfileViewProps {
  profile: UserProfile;
  allMatches: OpportunityMatch[];
  registrations: RegistrationRecord[];
  savedCount: number;
  theme: 'dark' | 'light';
  language: LanguageCode;
  accessibility: AccessibilitySettings;
  onUpdateProfile: (next: UserProfile) => void;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onUpdateAccessibility: (next: AccessibilitySettings) => void;
  onSelectOpportunity: (id: string) => void;
  onOpenSafetySheet: () => void;
  onOpenOrganiserStudio: () => void;
  onOpenPerks: () => void;
  onRerunOnboarding: () => void;
  onReferralCopied?: () => void;
  onToast: (msg: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  allMatches,
  registrations,
  savedCount,
  theme,
  language,
  accessibility,
  onUpdateProfile,
  onToggleTheme,
  onChangeLanguage,
  onUpdateAccessibility,
  onSelectOpportunity,
  onOpenSafetySheet,
  onOpenOrganiserStudio,
  onOpenPerks,
  onRerunOnboarding,
  onReferralCopied,
  onToast,
}) => {
  const [newSkill, setNewSkill] = useState('');
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const level = Math.floor(profile.points / 100) + 1;
  const levelProgress = profile.points % 100;

  // Next best opportunities to level up: 1-2 missing skills away from 90%+ match
  const growthOpportunities = useMemo(() => {
    return allMatches
      .filter((m) => m.missingSkills.length > 0 && m.missingSkills.length <= 2)
      .slice(0, 3);
  }, [allMatches]);

  const toggleInterest = (cat: InterestCategory) => {
    const exists = profile.interests.includes(cat);
    const next = exists
      ? profile.interests.filter((c) => c !== cat)
      : [...profile.interests, cat];
    onUpdateProfile({ ...profile, interests: next });
  };

  const addSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!profile.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      onUpdateProfile({ ...profile, skills: [...profile.skills, trimmed] });
    }
    setNewSkill('');
  };

  const removeSkill = (skill: string) => {
    onUpdateProfile({
      ...profile,
      skills: profile.skills.filter((s) => s !== skill),
    });
  };

  const toggleEventType = (type: EventType) => {
    const exists = profile.preferences.eventTypes.includes(type);
    const next = exists
      ? profile.preferences.eventTypes.filter((e) => e !== type)
      : [...profile.preferences.eventTypes, type];
    onUpdateProfile({
      ...profile,
      preferences: { ...profile.preferences, eventTypes: next },
    });
  };

  const copyReferral = async () => {
    const link = `${window.location.origin}/?ref=${profile.referralCode}`;
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      // Fallback ignored
    }
    onReferralCopied?.();
    onToast('Referral invite link copied! (+25 pts)');
  };

  return (
    <div className="space-y-7 pb-10">
      {/* Header Summary + Gamification Level Bar */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-7 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {profile.name}
            </h1>
            <p className="mt-1 text-sm text-slate-900/70 dark:text-[#94A3B8]">
              {profile.city} · {registrations.length} registered · {savedCount} saved
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenOrganiserStudio}
              className="aurora-cta-bg min-h-[44px] rounded-xl px-4 text-xs font-semibold text-white shadow-sm whitespace-nowrap"
            >
              {t(language, 'organiserStudio')}
            </button>

            <button
              type="button"
              onClick={onRerunOnboarding}
              className="min-h-[44px] rounded-xl border border-slate-900/15 bg-white px-3.5 text-xs font-semibold text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC] whitespace-nowrap"
            >
              Re-run Onboarding
            </button>
          </div>
        </div>

        {/* Launch Points & Streak Bar */}
        <div className="mt-6 rounded-2xl border border-slate-200/90 bg-slate-900/[0.03] p-4 dark:border-slate-800/90 dark:bg-white/[0.04]">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-3">
              <span className="font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Level {level} Explorer
              </span>
              <span className="inline-flex items-center gap-1 font-mono-tabular font-semibold text-[#F97316]">
                <Flame className="w-3.5 h-3.5" />
                {profile.streakDays} day streak
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono-tabular font-semibold text-[#CA8A04] dark:text-[#FACC15]">
                {profile.points} Launch Points ({100 - levelProgress} pts to Level {level + 1})
              </span>
              <button
                type="button"
                onClick={onOpenPerks}
                className="rounded-lg bg-[#0284C7] dark:bg-[#0EA5E9] px-3 py-1 text-xs font-semibold text-white hover:brightness-110"
              >
                Redeem Perks ({profile.redeemedPerks.length + profile.priorityPassBalance} active)
              </button>
            </div>
          </div>

          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div
              className="aurora-cta-bg h-full rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>

          {/* Badges */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {BADGE_DEFINITIONS.map((badge) => {
              const unlocked =
                profile.unlockedBadges.includes(badge.id) || profile.points >= badge.pointsRequired;
              return (
                <div
                  key={badge.id}
                  className={`rounded-xl border p-2.5 text-xs transition ${
                    unlocked
                      ? 'border-[#2DD4BF]/40 bg-[#2DD4BF]/10 text-[#0F172A] dark:text-[#F8FAFC]'
                      : 'border-slate-200/90 bg-white/40 opacity-50 dark:border-slate-800/90 dark:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Award
                      className={`w-4 h-4 ${
                        unlocked ? 'text-[#FACC15]' : 'text-slate-900/40 dark:text-[#94A3B8]'
                      }`}
                    />
                    {unlocked && <Check className="w-3.5 h-3.5 text-[#2DD4BF]" />}
                  </div>
                  <div className="mt-1.5 font-semibold truncate">
                    {language === 'hi' ? badge.nameHi : badge.name}
                  </div>
                  <div className="mt-0.5 text-[11px] opacity-75 line-clamp-2">
                    {language === 'hi' ? badge.descriptionHi : badge.description}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Growth Path Roadmap */}
      {growthOpportunities.length > 0 && (
        <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#2DD4BF]" />
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t(language, 'growthPathTitle')}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
            Picking up 1–2 missing skills unlocks these high-impact matches.
          </p>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {growthOpportunities.map((m) => (
              <button
                key={m.opportunity.id}
                type="button"
                onClick={() => onSelectOpportunity(m.opportunity.id)}
                className="rounded-2xl border border-slate-200/90 bg-white/80 p-4 text-left transition hover:border-[#22D3EE] dark:border-slate-800/90 dark:bg-white/[0.04]"
              >
                <div className="font-mono-tabular text-xs font-semibold text-[#0284C7] dark:text-[#38BDF8]">
                  {m.score}% match · +{m.missingSkills.length} skill to master
                </div>
                <div className="mt-1 font-display text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] line-clamp-2">
                  {m.opportunity.title}
                </div>
                <div className="mt-2 flex items-center gap-1 text-xs text-[#A16207] dark:text-[#FACC15]">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Learn: {m.missingSkills.join(', ')}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Privacy by Design Section */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-[#2DD4BF]" />
            <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t(language, 'privacySectionTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSafetySheet}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:underline"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{t(language, 'safetyTitle')}</span>
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
          Your details stay on your device. Organisers only see what you explicitly approve at registration.
        </p>

        <div className="mt-4 divide-y divide-slate-900/10 dark:divide-white/10">
          {(
            [
              {
                key: 'hideEmail',
                label: 'Hide email address by default',
                desc: 'Keep your email hidden unless you opt in on an event registration.',
              },
              {
                key: 'hidePhone',
                label: 'Hide phone number by default',
                desc: 'Organisers never receive your phone number without per-event consent.',
              },
              {
                key: 'anonymousBrowsing',
                label: 'Anonymous discovery browsing',
                desc: 'Organisers cannot see who viewed their listing before registering.',
              },
            ] as const
          ).map((item) => {
            const active = profile.privacy[item.key];
            return (
              <div key={item.key} className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    <EyeOff className="w-3.5 h-3.5 text-[#2DD4BF]" />
                    <span>{item.label}</span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-900/65 dark:text-[#94A3B8]">
                    {item.desc}
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() =>
                    onUpdateProfile({
                      ...profile,
                      privacy: { ...profile.privacy, [item.key]: !active },
                    })
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    active ? 'bg-[#2DD4BF]' : 'bg-slate-900/20 dark:bg-white/20'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                      active ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Edit Interests, Skills, City, Preferences */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70 space-y-5">
        <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
          Personalization & Preferences
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
          </div>

          <div>
            <label htmlFor="prof-city" className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              Home City
            </label>
            <select
              id="prof-city"
              value={profile.city}
              onChange={(e) => onUpdateProfile({ ...profile, city: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            >
              {CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
              Email (Private by default)
            </label>
            <input
              id="prof-email"
              type="email"
              value={profile.email}
              onChange={(e) => onUpdateProfile({ ...profile, email: e.target.value })}
              className="mt-1.5 w-full min-h-[42px] rounded-xl border border-slate-900/15 bg-white px-3 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
          </div>
        </div>

        {/* Interests */}
        <div>
          <div className="text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
            Interests
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTEREST_CATEGORIES.map((cat) => {
              const active = profile.interests.includes(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleInterest(cat.id)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition ${
                    active
                      ? 'border-transparent text-white'
                      : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
                  }`}
                  style={
                    active
                      ? { background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})` }
                      : undefined
                  }
                >
                  {language === 'hi' ? cat.labelHi : cat.id}
                </button>
              );
            })}
          </div>
        </div>

        {/* Skills */}
        <div>
          <div className="text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
            Skills
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {profile.skills.map((skill) => (
              <button
                key={skill}
                type="button"
                onClick={() => removeSkill(skill)}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-[#2DD4BF]/15 px-3 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF]"
              >
                <span>{skill}</span>
                <X className="w-3 h-3" />
              </button>
            ))}
          </div>
          <div className="mt-2.5 flex gap-2 max-w-sm">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add another skill..."
              className="min-h-[40px] flex-1 rounded-xl border border-slate-900/15 bg-white px-3 text-xs text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
            <button
              type="button"
              onClick={addSkill}
              className="min-h-[40px] rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] px-3.5 text-xs font-semibold text-white"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Preferred event types */}
        <div>
          <div className="text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
            Preferred Formats
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {EVENT_TYPES.map((et) => {
              const active = profile.preferences.eventTypes.includes(et.id);
              return (
                <button
                  key={et.id}
                  type="button"
                  onClick={() => toggleEventType(et.id)}
                  className={`min-h-[38px] rounded-xl border px-3 text-xs font-semibold transition ${
                    active
                      ? 'border-transparent aurora-cta-bg text-white'
                      : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
                  }`}
                >
                  {language === 'hi' ? et.labelHi : et.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Invite a Friend + Display/Accessibility/Language/PWA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invite Referral Card */}
        <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#EC4899]" />
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Invite a Friend
              </h2>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-900/70 dark:text-[#94A3B8]">
              Share Launchpad with teammates or classmates. Both of you earn +50 Launch Points when they complete onboarding.
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-slate-900/[0.03] px-3.5 py-2.5 dark:border-slate-800/90 dark:bg-white/[0.04]">
            <span className="font-mono-tabular text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
              {profile.referralCode}
            </span>
            <button
              type="button"
              onClick={copyReferral}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] dark:bg-[#0EA5E9] px-3.5 text-xs font-semibold text-white"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Invite</span>
            </button>
          </div>
        </section>

        {/* Accessibility, Theme, Language & PWA Install */}
        <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-5 sm:p-6 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t(language, 'accessibilityTitle')}
          </h2>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <button
              type="button"
              onClick={onToggleTheme}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900/15 bg-white font-semibold text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-[#FACC15]" /> : <Moon className="w-4 h-4" />}
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeLanguage(language === 'en' ? 'hi' : 'en')}
              className="min-h-[42px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900/15 bg-white font-semibold text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            >
              <Globe className="w-4 h-4 text-[#22D3EE]" />
              <span>{language === 'en' ? 'Switch to हिंदी' : 'Switch to English'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-900/75 dark:text-[#94A3B8]">Text Size</span>
            <div className="inline-flex rounded-xl bg-slate-900/5 p-1 dark:bg-white/5">
              {(['normal', 'large', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateAccessibility({ ...accessibility, textSize: sz })}
                  className={`min-h-[34px] rounded-lg px-3 font-semibold uppercase ${
                    accessibility.textSize === sz
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-[#0EA5E9] dark:text-white'
                      : 'text-slate-900/65 dark:text-[#94A3B8]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={accessibility.reducedMotion}
                onChange={(e) =>
                  onUpdateAccessibility({ ...accessibility, reducedMotion: e.target.checked })
                }
                className="h-4 w-4 accent-[#0EA5E9]"
              />
              <span>Reduced motion</span>
            </label>

            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={accessibility.highContrast}
                onChange={(e) =>
                  onUpdateAccessibility({ ...accessibility, highContrast: e.target.checked })
                }
                className="h-4 w-4 accent-[#0EA5E9]"
              />
              <span>High contrast</span>
            </label>
          </div>

          {/* PWA Install Button */}
          {!isInstalled && (isInstallable || isIOS) && (
            <div className="pt-1">
              {isInstallable ? (
                <button
                  type="button"
                  onClick={install}
                  className="aurora-cta-bg w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl text-xs font-semibold text-white"
                >
                  <Download className="w-4 h-4" />
                  <span>Install Launchpad App (PWA)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowIOSGuide((v) => !v)}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-slate-900/15 bg-white text-xs font-semibold text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
                >
                  <Rocket className="w-4 h-4 text-[#EC4899]" />
                  <span>Install on iPhone / iPad</span>
                </button>
              )}
              {showIOSGuide && (
                <p className="mt-2 text-xs text-slate-900/75 dark:text-[#94A3B8]">
                  Tap the Safari <strong>Share</strong> icon, then choose <strong>Add to Home Screen</strong>.
                </p>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
