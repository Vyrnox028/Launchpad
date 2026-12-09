import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { LayoutGrid, List, Map as MapIcon, MapPin, Search, X } from 'lucide-react';
import { CITIES, EVENT_TYPES, INTEREST_CATEGORIES } from '../data/categories';
import { t } from '../i18n/translations';
import { EventType, InterestCategory, LanguageCode, OpportunityMatch } from '../types/launchpad';
import { isThisWeekend } from '../utils/matching';
import { CategoryIcon } from './CategoryIcon';
import { MapView } from './MapView';
import { OpportunityCard } from './OpportunityCard';

interface ExploreViewProps {
  matches: OpportunityMatch[];
  defaultCity: string;
  savedIds: string[];
  registeredIds: string[];
  compareIds: string[];
  language: LanguageCode;
  reducedMotion: boolean;
  onSelectOpportunity: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleCompare: (id: string) => void;
}

type SortOption = 'best' | 'soonest' | 'newest';
type ViewLayout = 'grid' | 'list' | 'map';

export const ExploreView: React.FC<ExploreViewProps> = ({
  matches,
  defaultCity,
  savedIds,
  registeredIds,
  compareIds,
  language,
  reducedMotion,
  onSelectOpportunity,
  onToggleSave,
  onToggleCompare,
}) => {
  const [city, setCity] = useState<string>('All');
  const [selectedInterest, setSelectedInterest] = useState<InterestCategory | 'All'>('All');
  const [selectedType, setSelectedType] = useState<EventType | 'All'>('All');
  const [freeOnly, setFreeOnly] = useState(false);
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('best');
  const [viewMode, setViewMode] = useState<ViewLayout>('grid');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = matches.filter((m) => {
      const o = m.opportunity;
      if (city !== 'All' && o.city !== city) return false;
      if (selectedInterest !== 'All' && o.category !== selectedInterest) return false;
      if (selectedType !== 'All' && o.eventType !== selectedType) return false;
      if (freeOnly && !o.isFree) return false;
      if (weekendOnly && !isThisWeekend(o.dateISO)) return false;
      if (q) {
        const hay = `${o.title} ${o.summary} ${o.city} ${o.organiser.name} ${o.requiredSkills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'best') {
      return [...list].sort((a, b) => b.score - a.score);
    }
    if (sortBy === 'soonest') {
      return [...list].sort(
        (a, b) => new Date(a.opportunity.dateISO).getTime() - new Date(b.opportunity.dateISO).getTime()
      );
    }
    return [...list].sort(
      (a, b) => new Date(b.opportunity.postedAtISO).getTime() - new Date(a.opportunity.postedAtISO).getTime()
    );
  }, [matches, city, selectedInterest, selectedType, freeOnly, weekendOnly, search, sortBy]);

  const resetFilters = () => {
    setCity('All');
    setSelectedInterest('All');
    setSelectedType('All');
    setFreeOnly(false);
    setWeekendOnly(false);
    setSearch('');
  };

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);
  const regSet = useMemo(() => new Set(registeredIds), [registeredIds]);
  const cmpSet = useMemo(() => new Set(compareIds), [compareIds]);

  return (
    <div className="space-y-6 pb-8">
      {/* Search + City + Sort + Layout Bar */}
      <section className="glass-surface rounded-3xl border border-slate-200/90 bg-white/85 p-4 sm:p-5 backdrop-blur-xl dark:border-slate-800/90 dark:bg-slate-900/70 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-900/45 dark:text-[#94A3B8]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(language, 'searchPlaceholder')}
              aria-label="Search opportunities"
              className="w-full min-h-[44px] rounded-xl border border-slate-900/15 bg-white pl-10 pr-9 text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none dark:border-slate-700/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-900/50 dark:text-[#94A3B8]"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* City selector */}
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#2DD4BF]" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="Filter by city"
                className="min-h-[44px] rounded-xl border border-slate-900/15 bg-white pl-9 pr-8 text-xs font-semibold text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
              >
                <option value="All">All Cities</option>
                <option value={defaultCity}>My City ({defaultCity})</option>
                {CITIES.filter((c) => c.name !== defaultCity).map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort opportunities"
              className="min-h-[44px] rounded-xl border border-slate-900/15 bg-white px-3 text-xs font-semibold text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
            >
              <option value="best">{t(language, 'sortBestMatch')}</option>
              <option value="soonest">{t(language, 'sortSoonest')}</option>
              <option value="newest">{t(language, 'sortNewest')}</option>
            </select>

            {/* Grid / List / Map toggle */}
            <div className="inline-flex rounded-xl bg-slate-900/5 p-1 dark:bg-white/5">
              {(
                [
                  { id: 'grid', label: t(language, 'viewGrid'), icon: <LayoutGrid className="w-4 h-4" /> },
                  { id: 'list', label: t(language, 'viewList'), icon: <List className="w-4 h-4" /> },
                  { id: 'map', label: t(language, 'viewMap'), icon: <MapIcon className="w-4 h-4" /> },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setViewMode(tab.id)}
                  aria-pressed={viewMode === tab.id}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition whitespace-nowrap ${
                    viewMode === tab.id
                      ? 'bg-white text-[#0F172A] shadow-sm dark:bg-[#0EA5E9] dark:text-white'
                      : 'text-slate-900/65 dark:text-[#94A3B8]'
                  }`}
                >
                  {tab.icon}
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Interest filter chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedInterest('All')}
            className={`min-h-[38px] shrink-0 rounded-xl border px-3.5 text-xs font-semibold transition whitespace-nowrap ${
              selectedInterest === 'All'
                ? 'border-transparent aurora-cta-bg text-white'
                : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
            }`}
          >
            All Interests
          </button>
          {INTEREST_CATEGORIES.map((cat) => {
            const active = selectedInterest === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedInterest(active ? 'All' : cat.id)}
                className={`min-h-[38px] inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition whitespace-nowrap ${
                  active
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
                }`}
                style={
                  active
                    ? { background: `linear-gradient(135deg, ${cat.gradientFrom}, ${cat.gradientTo})` }
                    : undefined
                }
              >
                <CategoryIcon category={cat.id} className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? cat.labelHi : cat.id}</span>
              </button>
            );
          })}
        </div>

        {/* Secondary filter row */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as EventType | 'All')}
            aria-label="Filter by event type"
            className="min-h-[38px] rounded-xl border border-slate-900/15 bg-white px-3 font-medium text-[#0F172A] dark:border-slate-700/90 dark:bg-[#0F172A] dark:text-[#F8FAFC]"
          >
            <option value="All">All Formats</option>
            {EVENT_TYPES.map((et) => (
              <option key={et.id} value={et.id}>
                {language === 'hi' ? et.labelHi : et.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFreeOnly((v) => !v)}
            aria-pressed={freeOnly}
            className={`min-h-[38px] rounded-xl border px-3 font-medium transition ${
              freeOnly
                ? 'border-[#2DD4BF] bg-[#2DD4BF]/15 text-[#0D9488] dark:text-[#2DD4BF]'
                : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
            }`}
          >
            Free only
          </button>

          <button
            type="button"
            onClick={() => setWeekendOnly((v) => !v)}
            aria-pressed={weekendOnly}
            className={`min-h-[38px] rounded-xl border px-3 font-medium transition ${
              weekendOnly
                ? 'border-[#EC4899] bg-[#EC4899]/15 text-[#EC4899]'
                : 'border-slate-200/90 bg-white/70 text-[#0F172A] dark:border-slate-800/90 dark:bg-white/[0.04] dark:text-slate-200'
            }`}
          >
            {t(language, 'thisWeekend')}
          </button>

          <span className="ml-auto font-mono-tabular text-slate-900/60 dark:text-[#94A3B8]">
            {filtered.length} results
          </span>
        </div>
      </section>

      {/* Results View */}
      {filtered.length === 0 ? (
        <div className="glass-surface rounded-3xl border border-slate-200/90 bg-white/80 p-10 text-center dark:border-slate-800/90 dark:bg-slate-900/60">
          <h2 className="font-display text-lg font-bold text-[#0F172A] dark:text-[#F8FAFC]">
            {t(language, 'emptyTitle')}
          </h2>
          <p className="mt-1.5 text-sm text-slate-900/70 dark:text-[#94A3B8]">
            {t(language, 'emptySubtitle')}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="aurora-cta-bg mt-4 min-h-[44px] rounded-xl px-5 py-2 text-xs font-semibold text-white"
          >
            {t(language, 'resetFilters')}
          </button>
        </div>
      ) : viewMode === 'map' ? (
        <MapView
          matches={filtered}
          selectedCity={city === 'All' ? 'All' : city}
          onSelectOpportunity={onSelectOpportunity}
        />
      ) : (
        <motion.div
          layout={!reducedMotion}
          className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'
              : 'flex flex-col gap-4'
          }
        >
          {filtered.map((m) => (
            <OpportunityCard
              key={m.opportunity.id}
              match={m}
              isSaved={savedSet.has(m.opportunity.id)}
              isRegistered={regSet.has(m.opportunity.id)}
              isCompared={cmpSet.has(m.opportunity.id)}
              language={language}
              layout={viewMode}
              reducedMotion={reducedMotion}
              onSelect={onSelectOpportunity}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
            />
          ))}
        </motion.div>
      )}
    </div>
  );
};
