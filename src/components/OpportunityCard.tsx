import React, { useState } from 'react';
import { motion, PanInfo } from 'motion/react';
import {
  BadgeCheck,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock,
  GitCompare,
  Users,
} from 'lucide-react';
import { CATEGORY_MAP } from '../data/categories';
import { t } from '../i18n/translations';
import { LanguageCode, OpportunityMatch } from '../types/launchpad';
import { formatDeadlineCountdown } from '../utils/matching';
import { CategoryIcon } from './CategoryIcon';
import { MatchRing } from './MatchRing';

interface OpportunityCardProps {
  match: OpportunityMatch;
  isSaved: boolean;
  isRegistered: boolean;
  isCompared: boolean;
  language: LanguageCode;
  layout?: 'grid' | 'list';
  enableSwipe?: boolean;
  reducedMotion?: boolean;
  onSelect: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onDismiss?: (id: string) => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  match,
  isSaved,
  isRegistered,
  isCompared,
  language,
  layout = 'grid',
  enableSwipe = false,
  reducedMotion = false,
  onSelect,
  onToggleSave,
  onToggleCompare,
  onDismiss,
}) => {
  const { opportunity, score, breakdown, whyMatches, matchedSkills } = match;
  const [whyOpen, setWhyOpen] = useState(false);
  const [swipeHint, setSwipeHint] = useState<'save' | 'dismiss' | null>(null);

  const catMeta = CATEGORY_MAP[opportunity.category];
  const countdown = formatDeadlineCountdown(opportunity.deadlineISO);
  const spotsRemaining = Math.max(0, opportunity.totalSpots - opportunity.registeredCount);
  const fillPct = Math.min(100, Math.round((opportunity.registeredCount / opportunity.totalSpots) * 100));

  const dateLabel = new Date(opportunity.dateISO).toLocaleDateString(
    language === 'hi' ? 'hi-IN' : 'en-IN',
    { month: 'short', day: 'numeric', weekday: 'short' }
  );

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!enableSwipe) return;
    if (info.offset.x > 65) setSwipeHint('save');
    else if (info.offset.x < -65) setSwipeHint('dismiss');
    else setSwipeHint(null);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!enableSwipe) return;
    setSwipeHint(null);
    if (info.offset.x > 105) {
      onToggleSave(opportunity.id);
    } else if (info.offset.x < -105 && onDismiss) {
      onDismiss(opportunity.id);
    }
  };

  const isList = layout === 'list';

  return (
    <motion.article
      layout={!reducedMotion}
      drag={enableSwipe && !reducedMotion ? 'x' : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.28}
      onDrag={handleDrag}
      onDragEnd={handleDragEnd}
      whileHover={reducedMotion ? undefined : { y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={`glass-surface group relative flex ${
        isList ? 'flex-col sm:flex-row' : 'flex-col'
      } overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 backdrop-blur-xl transition-all hover:border-sky-500/35 dark:border-slate-800/90 dark:bg-slate-900/75 dark:hover:border-sky-400/35`}
    >
      {/* Swipe visual feedback */}
      {swipeHint === 'save' && (
        <div className="pointer-events-none absolute inset-y-0 left-0 z-20 flex items-center bg-[#2DD4BF]/25 px-4 text-xs font-semibold text-[#2DD4BF]">
          Save
        </div>
      )}
      {swipeHint === 'dismiss' && (
        <div className="pointer-events-none absolute inset-y-0 right-0 z-20 flex items-center bg-rose-500/25 px-4 text-xs font-semibold text-rose-300">
          Dismiss
        </div>
      )}

      {/* Cover Gradient & Geometric Artwork */}
      <button
        type="button"
        onClick={() => onSelect(opportunity.id)}
        className={`relative overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-[#38BDF8] ${
          isList ? 'h-36 sm:h-auto sm:w-52 shrink-0' : 'h-32 w-full'
        }`}
        style={{
          background: `linear-gradient(135deg, ${catMeta.gradientFrom} 0%, ${catMeta.gradientTo} 100%)`,
        }}
        aria-label={`View ${opportunity.title}`}
      >
        <svg
          className="absolute inset-0 h-full w-full opacity-25 mix-blend-overlay"
          viewBox="0 0 320 140"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="270" cy="24" r="72" stroke="white" strokeWidth="1.5" />
          <circle cx="270" cy="24" r="44" stroke="white" strokeWidth="1" strokeDasharray="4 4" />
          <path d="M-20 120 Q 90 40 220 110 T 340 60" stroke="white" strokeWidth="1.5" />
        </svg>
        <div className="absolute inset-0 bg-gradient-to-t from-[#070B14]/90 via-[#070B14]/35 to-black/15" />

        <div className="relative z-10 flex h-full flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/95">
              <CategoryIcon category={opportunity.category} className="w-3.5 h-3.5" />
              <span>{opportunity.category}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{opportunity.eventType}</span>
            </span>
            {isRegistered && (
              <span className="text-xs font-semibold text-[#2DD4BF] whitespace-nowrap">
                {t(language, 'alreadyRegistered')}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 text-xs text-white/90">
            <span className="inline-flex items-center gap-1 font-mono-tabular">
              <Clock className="w-3.5 h-3.5 text-[#FACC15]" />
              {countdown.label}
            </span>
            <span className="font-medium">{opportunity.priceLabel}</span>
          </div>
        </div>
      </button>

      {/* Main Content */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5 gap-3">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <button
                type="button"
                onClick={() => onSelect(opportunity.id)}
                className="text-left focus-visible:outline-2 focus-visible:outline-[#22D3EE] rounded"
              >
                <h3 className="font-display text-base sm:text-lg font-semibold leading-snug text-[#0F172A] dark:text-[#F8FAFC] group-hover:text-[#0284C7] dark:group-hover:text-[#38BDF8] transition-colors line-clamp-2">
                  {opportunity.title}
                </h3>
              </button>

              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-900/70 dark:text-[#94A3B8]">
                <span className="font-medium text-[#0F172A] dark:text-slate-200 truncate max-w-[190px]">
                  {opportunity.organiser.name}
                </span>
                {opportunity.organiser.verified && (
                  <span className="inline-flex items-center gap-1 text-[#0D9488] dark:text-[#2DD4BF] font-medium whitespace-nowrap">
                    <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Verified</span>
                  </span>
                )}
              </div>
            </div>

            <MatchRing score={score} size={46} reducedMotion={reducedMotion} />
          </div>

          {/* Unboxed clean metadata line */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-900/70 dark:text-[#94A3B8]">
            <span>{dateLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{opportunity.city}</span>
            <span aria-hidden="true">·</span>
            <span className="capitalize">{opportunity.mode}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono-tabular">
              <Users className="w-3 h-3" />
              {opportunity.registeredCount}
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-slate-900/75 dark:text-slate-300 line-clamp-2">
            {opportunity.summary}
          </p>
        </div>

        {/* Spots left bar + Skills summary */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-900/65 dark:text-[#94A3B8]">
              Skills fit:{' '}
              <span className="font-mono-tabular font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                {matchedSkills.length}/{opportunity.requiredSkills.length || 1}
              </span>
            </span>
            <span
              className={`font-mono-tabular font-medium ${
                spotsRemaining <= 12
                  ? 'text-[#F97316]'
                  : 'text-slate-900/65 dark:text-[#94A3B8]'
              }`}
            >
              {spotsRemaining} {t(language, 'spotsLeft')}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${fillPct}%`,
                background:
                  spotsRemaining <= 12
                    ? 'linear-gradient(90deg, #EC4899, #F97316)'
                    : 'linear-gradient(90deg, #2DD4BF, #22D3EE)',
              }}
            />
          </div>
        </div>

        {/* Expandable "Why this matches you" */}
        <div className="border-t border-slate-900/8 dark:border-slate-800/90 pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setWhyOpen((prev) => !prev)}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-[#0284C7] dark:text-[#38BDF8] hover:underline focus-visible:outline-2 focus-visible:outline-[#22D3EE] rounded"
              aria-expanded={whyOpen}
            >
              <span className="truncate max-w-[205px] sm:max-w-[240px]">{whyMatches}</span>
              {whyOpen ? <ChevronUp className="w-3.5 h-3.5 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 shrink-0" />}
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => onToggleCompare(opportunity.id)}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#22D3EE] ${
                  isCompared
                    ? 'bg-[#0EA5E9]/12 text-[#0284C7] dark:bg-[#38BDF8]/15 dark:text-[#38BDF8]'
                    : 'text-slate-900/60 hover:bg-slate-900/5 dark:text-[#94A3B8] dark:hover:bg-white/10'
                }`}
                aria-label={isCompared ? 'Remove from compare' : 'Add to compare'}
                title={t(language, 'compare')}
              >
                <GitCompare className="w-4 h-4" />
              </button>

              <motion.button
                type="button"
                whileTap={reducedMotion ? undefined : { scale: 0.86 }}
                onClick={() => onToggleSave(opportunity.id)}
                className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl transition-colors focus-visible:outline-2 focus-visible:outline-[#FACC15] ${
                  isSaved
                    ? 'bg-[#FACC15]/15 text-[#CA8A04] dark:text-[#FACC15]'
                    : 'text-slate-900/60 hover:bg-slate-900/5 dark:text-[#94A3B8] dark:hover:bg-white/10'
                }`}
                aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                title={isSaved ? t(language, 'saved') : t(language, 'save')}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              </motion.button>
            </div>
          </div>

          {whyOpen && (
            <div className="mt-2 grid grid-cols-4 gap-2 rounded-xl bg-slate-900/[0.04] dark:bg-white/[0.04] p-2.5 text-[11px] font-mono-tabular">
              <div>
                <div className="text-slate-900/60 dark:text-[#94A3B8]">Interests</div>
                <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{breakdown.interests}/40</div>
              </div>
              <div>
                <div className="text-slate-900/60 dark:text-[#94A3B8]">Skills</div>
                <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{breakdown.skills}/30</div>
              </div>
              <div>
                <div className="text-slate-900/60 dark:text-[#94A3B8]">City</div>
                <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{breakdown.city}/15</div>
              </div>
              <div>
                <div className="text-slate-900/60 dark:text-[#94A3B8]">Prefs</div>
                <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">{breakdown.preferences}/15</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};
