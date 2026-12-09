import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  AlertTriangle,
  BadgeCheck,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Flag,
  GitCompare,
  Lock,
  MapPin,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { t } from '../i18n/translations';
import {
  LanguageCode,
  OpportunityMatch,
  RegistrationRecord,
  UserProfile,
} from '../types/launchpad';
import {
  downloadOpportunityICS,
  getGoogleCalendarUrl,
  shareOpportunity,
} from '../utils/calendar';
import { formatDeadlineCountdown } from '../utils/matching';
import { MatchRing } from './MatchRing';

interface OpportunityDetailsModalProps {
  match: OpportunityMatch;
  allMatches: OpportunityMatch[];
  profile: UserProfile;
  isSaved: boolean;
  isRegistered: boolean;
  isCompared: boolean;
  isReported: boolean;
  language: LanguageCode;
  reducedMotion: boolean;
  onClose: () => void;
  onSelectOpportunity: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onRegister: (record: RegistrationRecord, spentPointsForPriority: number) => void;
  onReportListing: (id: string, reason: string) => void;
  onShareSuccess?: () => void;
  onToast: (msg: string) => void;
}

export const OpportunityDetailsModal: React.FC<OpportunityDetailsModalProps> = ({
  match,
  allMatches,
  profile,
  isSaved,
  isRegistered,
  isCompared,
  isReported,
  language,
  reducedMotion,
  onClose,
  onSelectOpportunity,
  onToggleSave,
  onToggleCompare,
  onRegister,
  onReportListing,
  onShareSuccess,
  onToast,
}) => {
  const { opportunity, score, breakdown, matchedSkills, missingSkills, distanceKm } = match;
  const catMeta = CATEGORY_MAP[opportunity.category];
  const countdown = formatDeadlineCountdown(opportunity.deadlineISO);

  const [showRegisterFlow, setShowRegisterFlow] = useState(false);
  const [registrationComplete, setRegistrationComplete] = useState(false);
  const [showVerifiedInfo, setShowVerifiedInfo] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportReason, setReportReason] = useState('Misleading details');

  // Privacy-by-Design consent fields initialized from profile privacy toggles
  const [shareEmail, setShareEmail] = useState(!profile.privacy.hideEmail);
  const [sharePhone, setSharePhone] = useState(!profile.privacy.hidePhone);
  const [shareSkills, setShareSkills] = useState(true);
  const [usePriorityBoost, setUsePriorityBoost] = useState(profile.priorityPassBalance > 0);
  const [note, setNote] = useState('');

  const hasDiscountPerk = !opportunity.isFree && profile.redeemedPerks.includes('fee-discount');
  const canUsePriority = profile.priorityPassBalance > 0 || profile.points >= 50;

  const similar = useMemo(() => {
    return allMatches
      .filter(
        (m) =>
          m.opportunity.id !== opportunity.id &&
          (m.opportunity.category === opportunity.category ||
            m.opportunity.city === opportunity.city)
      )
      .slice(0, 3);
  }, [allMatches, opportunity.id, opportunity.category, opportunity.city]);

  const handleConfirmRegister = () => {
    const spentPoints = usePriorityBoost && profile.priorityPassBalance === 0 ? 50 : 0;
    const record: RegistrationRecord = {
      id: `reg-${Date.now()}`,
      opportunityId: opportunity.id,
      opportunityTitle: opportunity.title,
      organiserId: opportunity.organiser.id,
      registeredAtISO: new Date().toISOString(),
      sharedFields: {
        name: profile.name,
        email: shareEmail ? profile.email : null,
        phone: sharePhone ? profile.phone : null,
        city: profile.city,
        skills: shareSkills ? profile.skills : [],
      },
      note: note.trim() || undefined,
      priorityBoosted: usePriorityBoost && canUsePriority,
      discountApplied: hasDiscountPerk,
    };

    onRegister(record, spentPoints);
    setRegistrationComplete(true);

    if (!reducedMotion) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
        colors: ['#7C3AED', '#EC4899', '#2DD4BF', '#FACC15'],
      });
    }
  };

  const handleShare = async () => {
    const result = await shareOpportunity(opportunity);
    onShareSuccess?.();
    onToast(
      result === 'shared'
        ? 'Shared opportunity! (+15 pts)'
        : 'Link copied to clipboard (+15 pts)'
    );
  };

  const eventDateFormatted = new Date(opportunity.dateISO).toLocaleString(
    language === 'hi' ? 'hi-IN' : 'en-IN',
    { dateStyle: 'full', timeStyle: 'short' }
  );

  const spotsLeft = Math.max(0, opportunity.totalSpots - opportunity.registeredCount);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="opp-detail-title"
    >
      <motion.div
        initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-slate-900/15 bg-[#F8FAFC] shadow-2xl dark:border-slate-700/90 dark:bg-[#070B14]"
      >
        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto">
          {/* Parallax-style Hero Cover */}
          <div
            className="relative p-6 sm:p-8 text-white"
            style={{
              background: `linear-gradient(135deg, ${catMeta.gradientFrom} 0%, ${catMeta.gradientTo} 100%)`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/85 via-[#070B14]/30 to-transparent" />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-white/90">
                {opportunity.category} · <span className="capitalize">{opportunity.eventType}</span> · {opportunity.priceLabel}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-md hover:bg-black/50"
                aria-label="Close details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative z-10 mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 id="opp-detail-title" className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                  {opportunity.title}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/90">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FACC15]" />
                    <span className="font-mono-tabular">{countdown.label}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Users className="w-3.5 h-3.5" />
                    {opportunity.registeredCount} {t(language, 'registeredCount')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular text-[#2DD4BF]">{spotsLeft} spots left</span>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-black/35 px-3.5 py-2 backdrop-blur-md shrink-0 self-start sm:self-auto">
                <MatchRing score={score} size={46} reducedMotion={reducedMotion} />
                <div className="text-xs">
                  <div className="font-semibold text-white">Profile Match</div>
                  <div className="text-white/75 font-mono-tabular">
                    {breakdown.interests}I · {breakdown.skills}S · {breakdown.city}C · {breakdown.preferences}P
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Details */}
          <div className="space-y-6 p-5 sm:p-7">
            {/* Quick Action Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSave(opportunity.id)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                  isSaved
                    ? 'border-[#FACC15] bg-[#FACC15]/15 text-[#CA8A04] dark:text-[#FACC15]'
                    : 'border-slate-900/15 bg-white text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? t(language, 'saved') : t(language, 'save')}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(opportunity.id)}
                className={`min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                  isCompared
                    ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#0891B2] dark:text-[#22D3EE]'
                    : 'border-slate-900/15 bg-white text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]'
                }`}
              >
                <GitCompare className="w-4 h-4" />
                <span>{isCompared ? 'In Compare' : t(language, 'compare')}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-slate-900/15 bg-white px-3.5 text-xs font-semibold text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              >
                <Share2 className="w-4 h-4" />
                <span>{t(language, 'share')}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReportForm((v) => !v)}
                className="ml-auto min-h-[42px] inline-flex items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-slate-900/60 hover:text-rose-500 dark:text-[#94A3B8]"
              >
                <Flag className="w-3.5 h-3.5" />
                <span>{isReported ? 'Reported' : 'Report'}</span>
              </button>
            </div>

            {showReportForm && !isReported && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-rose-600 dark:text-rose-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Report this listing for review</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Misleading details', 'Spam or unverified', 'Safety concern'].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setReportReason(r)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        reportReason === r
                          ? 'bg-rose-600 text-white'
                          : 'bg-white/80 text-slate-800 dark:bg-white/10 dark:text-slate-200'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onReportListing(opportunity.id, reportReason);
                    setShowReportForm(false);
                  }}
                  className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Submit Report
                </button>
              </div>
            )}

            {/* Schedule & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-4 dark:border-slate-800/90 dark:bg-slate-900/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900/60 dark:text-[#94A3B8]">
                  <Calendar className="w-4 h-4 text-[#EC4899]" />
                  <span>Date & Time</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {eventDateFormatted}
                </p>
              </div>

              <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-4 dark:border-slate-800/90 dark:bg-slate-900/60">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900/60 dark:text-[#94A3B8]">
                  <MapPin className="w-4 h-4 text-[#2DD4BF]" />
                  <span>Location ({opportunity.mode})</span>
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {opportunity.venue}, {opportunity.city}
                  {distanceKm !== null && opportunity.mode === 'in-person' ? ` · ${distanceKm} km away` : ''}
                </p>
              </div>
            </div>

            {/* Description & Requirements */}
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                About this opportunity
              </h2>
              <p className="text-sm leading-relaxed text-slate-900/80 dark:text-slate-300">
                {opportunity.description}
              </p>
              {opportunity.requirements.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {opportunity.requirements.map((req) => (
                    <li
                      key={req}
                      className="flex items-start gap-2 text-xs text-slate-900/75 dark:text-[#94A3B8]"
                    >
                      <Check className="w-4 h-4 text-[#2DD4BF] shrink-0 mt-0.5" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Skill Gap + Growth Path */}
            <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-4 sm:p-5 dark:border-slate-800/90 dark:bg-slate-900/60">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Skill Fit & Growth Path
                </h2>
                <span className="font-mono-tabular text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                  You have {matchedSkills.length}/{opportunity.requiredSkills.length || 1} required skills
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {matchedSkills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#2DD4BF]/15 px-3 py-1.5 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF]"
                  >
                    <Check className="w-3.5 h-3.5" />
                    {sk}
                  </span>
                ))}
                {missingSkills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#FACC15]/40 bg-[#FACC15]/10 px-3 py-1.5 text-xs font-medium text-[#A16207] dark:text-[#FACC15]"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Learn: {sk}
                  </span>
                ))}
              </div>

              {missingSkills.length > 0 && (
                <div className="mt-3 space-y-1.5 border-t border-slate-200/90 pt-3 dark:border-slate-800/90">
                  <div className="text-xs font-semibold text-slate-900/70 dark:text-[#94A3B8]">
                    Quick prep to qualify:
                  </div>
                  {missingSkills.map((sk) => (
                    <p key={sk} className="text-xs text-slate-900/75 dark:text-slate-300">
                      <span className="font-semibold">{sk}:</span>{' '}
                      {opportunity.learningTips[sk] ||
                        `Complete a short 20-minute starter guide on ${sk} before the event.`}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* Organiser Card */}
            <div className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-4 sm:p-5 dark:border-slate-800/90 dark:bg-slate-900/60">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {opportunity.organiser.name}
                    </h3>
                    {opportunity.organiser.verified ? (
                      <button
                        type="button"
                        onClick={() => setShowVerifiedInfo((v) => !v)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] dark:text-[#2DD4BF] hover:underline"
                      >
                        <BadgeCheck className="w-4 h-4" />
                        <span>Verified Organiser</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#FACC15]">
                        Verification Pending
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-900/75 dark:text-slate-300">
                    {opportunity.organiser.bio}
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono-tabular text-slate-900/75 dark:text-[#94A3B8]">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#FACC15] fill-current" />
                    {opportunity.organiser.rating.toFixed(1)}
                  </span>
                  <span>·</span>
                  <span>{opportunity.organiser.pastEventsCount} past events</span>
                </div>
              </div>

              {showVerifiedInfo && (
                <div className="mt-3 rounded-xl bg-[#2DD4BF]/10 p-3 text-xs text-slate-900/85 dark:text-slate-200">
                  <div className="flex items-center gap-1.5 font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                    <ShieldCheck className="w-4 h-4" />
                    <span>How organisers get verified</span>
                  </div>
                  <p className="mt-1 leading-relaxed">
                    Verified organisers pass identity and domain checks, maintain a 4.5+ participant safety rating, and agree never to sell or spam registrant contact details.
                  </p>
                </div>
              )}
            </div>

            {/* Privacy-by-Design Registration Flow */}
            {showRegisterFlow && !registrationComplete && (
              <div className="rounded-2xl border border-[#7C3AED]/35 bg-[#0284C7] dark:bg-[#0EA5E9]/5 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                    Confirm Registration
                  </h2>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#0D9488] dark:text-[#2DD4BF]">
                    <Lock className="w-3.5 h-3.5" />
                    Privacy Preview
                  </span>
                </div>

                {/* What the organiser will see */}
                <div className="rounded-xl border border-slate-200/90 bg-white/90 p-3.5 text-xs dark:border-slate-800/90 dark:bg-[#070B14]/80 space-y-2">
                  <div className="font-semibold text-slate-900/75 dark:text-[#94A3B8]">
                    What {opportunity.organiser.name} will see:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#0F172A] dark:text-slate-200">
                    <div>Name: <span className="font-semibold">{profile.name}</span></div>
                    <div>City: <span className="font-semibold">{profile.city}</span></div>
                    <div>
                      Email:{' '}
                      <span className="font-semibold">
                        {shareEmail ? profile.email : 'Hidden (Protected)'}
                      </span>
                    </div>
                    <div>
                      Phone:{' '}
                      <span className="font-semibold">
                        {sharePhone ? profile.phone : 'Hidden (Protected)'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareEmail}
                      onChange={(e) => setShareEmail(e.target.checked)}
                      className="h-4 w-4 accent-[#0EA5E9]"
                    />
                    <span>Share email for event updates</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sharePhone}
                      onChange={(e) => setSharePhone(e.target.checked)}
                      className="h-4 w-4 accent-[#0EA5E9]"
                    />
                    <span>Share phone for day-of coordination</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareSkills}
                      onChange={(e) => setShareSkills(e.target.checked)}
                      className="h-4 w-4 accent-[#0EA5E9]"
                    />
                    <span>Share matched skills</span>
                  </label>
                </div>

                {/* Launch Points Perks Toggle on Registration */}
                <div className="rounded-xl border border-[#FACC15]/35 bg-[#FACC15]/10 p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 cursor-pointer font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      <input
                        type="checkbox"
                        disabled={!canUsePriority}
                        checked={usePriorityBoost && canUsePriority}
                        onChange={(e) => setUsePriorityBoost(e.target.checked)}
                        className="h-4 w-4 accent-[#FACC15]"
                      />
                      <span>
                        {profile.priorityPassBalance > 0
                          ? `Apply Priority Registration Pass (${profile.priorityPassBalance} available)`
                          : canUsePriority
                          ? `Use 50 Launch Points for Priority Registration (${profile.points} pts)`
                          : `Priority Registration needs 50 Launch Points (${profile.points}/50)`}
                      </span>
                    </label>
                  </div>
                  {hasDiscountPerk && (
                    <div className="font-semibold text-[#0D9488] dark:text-[#2DD4BF]">
                      20% Paid Event Pass active — Launchpad community discount applied at check-in!
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-note" className="block text-xs font-medium text-slate-900/75 dark:text-[#94A3B8]">
                    Optional short note to organiser
                  </label>
                  <input
                    id="reg-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Excited to collaborate on the UI track!"
                    className="mt-1 w-full rounded-xl border border-slate-900/15 bg-white px-3 py-2 text-sm text-[#0F172A] dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleConfirmRegister}
                    className="aurora-cta-bg min-h-[46px] flex-1 rounded-xl px-5 text-sm font-semibold text-white shadow-md"
                  >
                    Confirm & Reserve Spot
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRegisterFlow(false)}
                    className="min-h-[46px] rounded-xl border border-slate-900/15 px-4 text-xs font-semibold text-[#0F172A] dark:border-slate-700/90 dark:text-[#F8FAFC]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Celebratory Confirmation + Add to Calendar */}
            {(registrationComplete || isRegistered) && (
              <div className="rounded-2xl border border-[#2DD4BF]/40 bg-[#2DD4BF]/10 p-5 space-y-3">
                <div className="flex items-center gap-2 text-base font-bold text-[#0D9488] dark:text-[#2DD4BF]">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>You’re registered! (+40 Launch Points)</span>
                </div>
                <p className="text-xs text-slate-900/80 dark:text-slate-200">
                  Your spot is confirmed. Add this event to your calendar so you don’t miss liftoff.
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => downloadOpportunityICS(opportunity)}
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl bg-[#0D9488] px-4 text-xs font-semibold text-white"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Download .ics Calendar</span>
                  </button>
                  <a
                    href={getGoogleCalendarUrl(opportunity)}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[42px] inline-flex items-center gap-1.5 rounded-xl border border-[#0D9488]/40 bg-white/80 px-4 text-xs font-semibold text-[#0D9488] dark:bg-white/10 dark:text-[#2DD4BF]"
                  >
                    <span>Google Calendar</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Similar Opportunities */}
            {similar.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  Similar opportunities
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {similar.map((sim) => (
                    <button
                      key={sim.opportunity.id}
                      type="button"
                      onClick={() => {
                        setShowRegisterFlow(false);
                        setRegistrationComplete(false);
                        onSelectOpportunity(sim.opportunity.id);
                      }}
                      className="glass-surface rounded-2xl border border-slate-200/90 bg-white/80 p-3.5 text-left transition hover:border-[#22D3EE]/50 dark:border-slate-800/90 dark:bg-slate-900/60"
                    >
                      <div className="text-[11px] font-medium text-[#0284C7] dark:text-[#38BDF8]">
                        {sim.opportunity.category} · {sim.score}% match
                      </div>
                      <div className="mt-1 font-display text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] line-clamp-2">
                        {sim.opportunity.title}
                      </div>
                      <div className="mt-1.5 text-xs text-slate-900/60 dark:text-[#94A3B8]">
                        {sim.opportunity.city}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Bottom CTA Bar */}
        {!isRegistered && !showRegisterFlow && (
          <div className="border-t border-slate-200/90 bg-white/95 p-4 backdrop-blur-md dark:border-slate-800/90 dark:bg-[#070B14]/95 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-900/65 dark:text-[#94A3B8]">Entry</div>
              <div className="font-display text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {opportunity.priceLabel}
                {hasDiscountPerk && (
                  <span className="ml-2 text-xs font-semibold text-[#2DD4BF]">20% Pass Ready</span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRegisterFlow(true)}
              className="aurora-cta-bg min-h-[48px] flex-1 sm:flex-initial sm:min-w-[240px] rounded-2xl px-6 text-sm font-semibold text-white shadow-lg shadow-[#0EA5E9]/25 transition hover:brightness-110"
            >
              {t(language, 'participate')}
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
