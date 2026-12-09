import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Bell,
  Bookmark,
  Briefcase,
  Coins,
  Compass,
  GitCompare,
  Home,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { AuroraBackdrop } from './components/AuroraBackdrop';
import { BrandMark } from './components/BrandMark';
import { CopilotDrawer } from './components/CopilotDrawer';
import { ExploreView } from './components/ExploreView';
import { FeedView } from './components/FeedView';
import { LandingWelcome } from './components/LandingWelcome';
import { OnboardingFlow } from './components/OnboardingFlow';
import { OpportunityDetailsModal } from './components/OpportunityDetailsModal';
import { OrganiserView } from './components/OrganiserView';
import { PerksModal } from './components/PerksModal';
import { ProfileView } from './components/ProfileView';
import { SavedView } from './components/SavedView';
import {
  CompareModal,
  InfoModal,
  NotificationsModal,
  OfflineBanner,
} from './components/UtilityModals';
import { BADGE_DEFINITIONS, LAUNCH_PERKS } from './data/categories';
import { INITIAL_OPPORTUNITIES } from './data/opportunities';
import { t } from './i18n/translations';
import {
  AppState,
  Opportunity,
  PerkId,
  RegistrationRecord,
  SavedCollectionId,
  UserProfile,
} from './types/launchpad';
import { scoreOpportunity } from './utils/matching';
import { storageRepository } from './utils/storage';

type ActiveTab = 'home' | 'explore' | 'saved' | 'profile' | 'organiser';

export default function App() {
  const [state, setState] = useState<AppState>(() => storageRepository.loadState());
  const [onboardingScreen, setOnboardingScreen] = useState<'welcome' | 'wizard' | 'app'>(() =>
    storageRepository.loadState().profile.onboardingComplete ? 'app' : 'welcome'
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [perksOpen, setPerksOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'how' | 'safety' | null>(null);
  const [toast, setToast] = useState<{ message: string; undoId?: string } | null>(null);
  const [sharedOppIds, setSharedOppIds] = useState<string[]>([]);
  const [referralAwarded, setReferralAwarded] = useState(false);

  // Persist every state change to localStorage
  useEffect(() => {
    storageRepository.saveState(state);
  }, [state]);

  // Sync theme & accessibility classes onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.classList.remove('text-scale-large', 'text-scale-xl');
    if (state.accessibility.textSize === 'large') root.classList.add('text-scale-large');
    if (state.accessibility.textSize === 'xl') root.classList.add('text-scale-xl');

    root.classList.toggle('reduced-motion', state.accessibility.reducedMotion);
    root.classList.toggle('high-contrast', state.accessibility.highContrast);
  }, [state.theme, state.accessibility]);

  // Support URL deep-link ?opportunity=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oppId = params.get('opportunity');
    if (oppId) {
      setOnboardingScreen('app');
      setSelectedOpportunityId(oppId);
    }
  }, []);

  const showToast = (message: string, undoId?: string) => {
    setToast({ message, undoId });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  };

  // Combine built-in + custom opportunities and apply live registration count updates
  const allOpportunities = useMemo(() => {
    const combined = [...state.customOpportunities, ...INITIAL_OPPORTUNITIES];
    const regCounts = new Map<string, number>();
    state.registrations.forEach((r) => {
      regCounts.set(r.opportunityId, (regCounts.get(r.opportunityId) || 0) + 1);
    });
    return combined.map((o) => ({
      ...o,
      registeredCount: o.registeredCount + (regCounts.get(o.id) || 0),
    }));
  }, [state.customOpportunities, state.registrations]);

  // Compute transparent AI match scores for all opportunities
  const allMatches = useMemo(() => {
    const dismissed = new Set(state.dismissedIds);
    return allOpportunities
      .filter((o) => !dismissed.has(o.id))
      .map((opp) => scoreOpportunity(opp, state.profile))
      .sort((a, b) => b.score - a.score);
  }, [allOpportunities, state.profile, state.dismissedIds]);

  const allMatchesUnfiltered = useMemo(
    () => allOpportunities.map((opp) => scoreOpportunity(opp, state.profile)),
    [allOpportunities, state.profile]
  );

  const selectedMatch = useMemo(() => {
    if (!selectedOpportunityId) return null;
    return allMatchesUnfiltered.find((m) => m.opportunity.id === selectedOpportunityId) || null;
  }, [selectedOpportunityId, allMatchesUnfiltered]);

  const compareMatches = useMemo(() => {
    return state.compareIds
      .map((id) => allMatchesUnfiltered.find((m) => m.opportunity.id === id))
      .filter((m): m is NonNullable<typeof m> => Boolean(m));
  }, [state.compareIds, allMatchesUnfiltered]);

  const unreadNotifications = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const awardPointsAndBadges = (
    currentProfile: UserProfile,
    deltaPoints: number,
    explicitBadge?: string
  ): { nextProfile: UserProfile; unlockedNew: string | null } => {
    const nextPoints = currentProfile.points + deltaPoints;
    const currentSet = new Set(currentProfile.unlockedBadges);
    let newlyUnlocked: string | null = null;

    if (explicitBadge && !currentSet.has(explicitBadge)) {
      currentSet.add(explicitBadge);
      newlyUnlocked = explicitBadge;
    }

    for (const b of BADGE_DEFINITIONS) {
      if (nextPoints >= b.pointsRequired && !currentSet.has(b.id)) {
        currentSet.add(b.id);
        newlyUnlocked = b.id;
      }
    }

    return {
      nextProfile: {
        ...currentProfile,
        points: nextPoints,
        unlockedBadges: Array.from(currentSet),
      },
      unlockedNew: newlyUnlocked,
    };
  };

  const handleOpenOpportunity = (id: string) => {
    setSelectedOpportunityId(id);
    setState((prev) => ({
      ...prev,
      recentlyViewedIds: [id, ...prev.recentlyViewedIds.filter((x) => x !== id)].slice(0, 12),
    }));
  };

  const handleToggleSave = (id: string) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(id);
      const nextSaved = exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds];
      const { nextProfile, unlockedNew } = exists
        ? { nextProfile: prev.profile, unlockedNew: null }
        : awardPointsAndBadges(
            prev.profile,
            10,
            nextSaved.length >= 3 ? 'explorer' : undefined
          );

      if (unlockedNew && !prev.accessibility.reducedMotion) {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
      }
      showToast(exists ? 'Removed from Saved' : 'Saved! (+10 pts)');
      return {
        ...prev,
        savedIds: nextSaved,
        profile: nextProfile,
      };
    });
  };

  const handleAssignCollection = (id: string, collection: SavedCollectionId) => {
    setState((prev) => ({
      ...prev,
      savedCollections: { ...prev.savedCollections, [id]: collection },
    }));
    showToast('Updated collection');
  };

  const handleToggleCompare = (id: string) => {
    setState((prev) => {
      const exists = prev.compareIds.includes(id);
      if (exists) {
        return { ...prev, compareIds: prev.compareIds.filter((x) => x !== id) };
      }
      if (prev.compareIds.length >= 3) {
        showToast('You can compare up to 3 opportunities at once');
        return prev;
      }
      showToast('Added to Compare');
      return { ...prev, compareIds: [...prev.compareIds, id] };
    });
  };

  const handleDismiss = (id: string) => {
    setState((prev) => ({
      ...prev,
      dismissedIds: [...prev.dismissedIds, id],
    }));
    showToast('Opportunity hidden from feed', id);
  };

  const handleUndoDismiss = (id: string) => {
    setState((prev) => ({
      ...prev,
      dismissedIds: prev.dismissedIds.filter((x) => x !== id),
    }));
    setToast(null);
  };

  const handleRegister = (record: RegistrationRecord, spentPointsForPriority = 0) => {
    setState((prev) => {
      if (prev.registrations.some((r) => r.opportunityId === record.opportunityId)) {
        return prev;
      }

      let baseProfile = prev.profile;
      if (record.priorityBoosted) {
        if (baseProfile.priorityPassBalance > 0) {
          baseProfile = {
            ...baseProfile,
            priorityPassBalance: baseProfile.priorityPassBalance - 1,
          };
        } else if (spentPointsForPriority > 0 && baseProfile.points >= spentPointsForPriority) {
          baseProfile = {
            ...baseProfile,
            points: baseProfile.points - spentPointsForPriority,
          };
        }
      }

      const { nextProfile } = awardPointsAndBadges(baseProfile, 40, 'action-taker');
      const newNotif = {
        id: `notif-reg-${Date.now()}`,
        type: 'registration' as const,
        title: `Registration confirmed: ${record.opportunityTitle}`,
        body: record.priorityBoosted
          ? 'Priority pass applied! Your consented privacy details were shared with the organiser.'
          : 'Your privacy preferences were applied. Download your calendar invite anytime.',
        timestampISO: new Date().toISOString(),
        read: false,
        opportunityId: record.opportunityId,
      };
      return {
        ...prev,
        registrations: [record, ...prev.registrations],
        profile: nextProfile,
        notifications: [newNotif, ...prev.notifications],
      };
    });
  };

  const handleClaimDailyCheckIn = () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      if (prev.profile.lastCheckInDate === todayKey) {
        return prev;
      }
      const { nextProfile, unlockedNew } = awardPointsAndBadges(
        {
          ...prev.profile,
          lastCheckInDate: todayKey,
          streakDays: prev.profile.streakDays + 1,
        },
        15
      );
      if (!prev.accessibility.reducedMotion) {
        confetti({
          particleCount: unlockedNew ? 65 : 35,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
      showToast('Daily check-in claimed! +15 Launch Points');
      return {
        ...prev,
        profile: nextProfile,
      };
    });
  };

  const handleRedeemPerk = (perkId: PerkId) => {
    const perk = LAUNCH_PERKS.find((p) => p.id === perkId);
    if (!perk) return;

    setState((prev) => {
      const alreadyOwned = !perk.repeatable && prev.profile.redeemedPerks.includes(perkId);
      if (alreadyOwned) {
        showToast(`${perk.name} is already active on your account`);
        return prev;
      }
      if (prev.profile.points < perk.cost) {
        showToast(`Need ${perk.cost - prev.profile.points} more Launch Points`);
        return prev;
      }

      const nextRedeemed = perk.repeatable
        ? prev.profile.redeemedPerks
        : Array.from(new Set([...prev.profile.redeemedPerks, perkId]));

      const nextPassBalance =
        perkId === 'priority-pass'
          ? prev.profile.priorityPassBalance + 1
          : prev.profile.priorityPassBalance;

      if (!prev.accessibility.reducedMotion) {
        confetti({
          particleCount: 55,
          spread: 65,
          origin: { y: 0.65 },
          colors: ['#7C3AED', '#22D3EE', '#FACC15', '#2DD4BF'],
        });
      }
      showToast(`Unlocked ${perk.name}! (-${perk.cost} pts)`);

      return {
        ...prev,
        profile: {
          ...prev.profile,
          points: prev.profile.points - perk.cost,
          redeemedPerks: nextRedeemed,
          priorityPassBalance: nextPassBalance,
        },
      };
    });
  };

  const handleShareSuccess = (oppId: string) => {
    if (sharedOppIds.includes(oppId)) return;
    setSharedOppIds((prev) => [...prev, oppId]);
    setState((prev) => {
      const { nextProfile } = awardPointsAndBadges(prev.profile, 15);
      return { ...prev, profile: nextProfile };
    });
  };

  const handleReferralCopied = () => {
    if (referralAwarded) return;
    setReferralAwarded(true);
    setState((prev) => {
      const { nextProfile } = awardPointsAndBadges(prev.profile, 25, 'community-star');
      return { ...prev, profile: nextProfile };
    });
    showToast('Invite link copied! +25 Launch Points earned');
  };

  const handleReportListing = (id: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      reportedIds: Array.from(new Set([...prev.reportedIds, id])),
    }));
    showToast(`Report submitted (${reason}). Thank you for keeping Launchpad safe.`);
  };

  const handleSurpriseMe = () => {
    if (allMatches.length === 0) return;
    const pool = allMatches.slice(0, Math.min(10, allMatches.length));
    const pick = pool[Math.floor(Math.random() * pool.length)];
    handleOpenOpportunity(pick.opportunity.id);
  };

  const handleCreateOpportunity = (opp: Opportunity) => {
    setState((prev) => ({
      ...prev,
      customOpportunities: [opp, ...prev.customOpportunities],
    }));
    showToast('Listing submitted! Status: Verification Pending.');
  };

  const handleVerifyCustomOrganiser = (oppId: string) => {
    setState((prev) => ({
      ...prev,
      customOpportunities: prev.customOpportunities.map((o) =>
        o.id === oppId
          ? {
              ...o,
              organiser: { ...o.organiser, verified: true, verificationStatus: 'verified' },
            }
          : o
      ),
    }));
    showToast('Organiser verified! Listing now carries the Verified badge.');
  };

  const handleCompleteOnboarding = (updatedProfile: UserProfile) => {
    setState((prev) => ({ ...prev, profile: updatedProfile }));
    setOnboardingScreen('app');
    setActiveTab('home');
    if (!state.accessibility.reducedMotion) {
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
    }
  };

  const handleQuickPreview = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, onboardingComplete: true },
    }));
    setOnboardingScreen('app');
    setActiveTab('home');
  };

  // Render Welcome or Onboarding before App shell
  if (onboardingScreen === 'welcome') {
    return (
      <>
        <AuroraBackdrop />
        <LandingWelcome
          language={state.language}
          theme={state.theme}
          onToggleTheme={() =>
            setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
          }
          onToggleLanguage={() =>
            setState((p) => ({ ...p, language: p.language === 'en' ? 'hi' : 'en' }))
          }
          onStartOnboarding={() => setOnboardingScreen('wizard')}
          onQuickPreview={handleQuickPreview}
        />
      </>
    );
  }

  if (onboardingScreen === 'wizard') {
    return (
      <>
        <AuroraBackdrop />
        <OnboardingFlow
          initialProfile={state.profile}
          language={state.language}
          onComplete={handleCompleteOnboarding}
          onBackToWelcome={() => setOnboardingScreen('welcome')}
        />
      </>
    );
  }

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t(state.language, 'navHome'), icon: <Home className="w-4 h-4" /> },
    { id: 'explore', label: t(state.language, 'navExplore'), icon: <Compass className="w-4 h-4" /> },
    { id: 'saved', label: t(state.language, 'navSaved'), icon: <Bookmark className="w-4 h-4" /> },
    { id: 'profile', label: t(state.language, 'navProfile'), icon: <User className="w-4 h-4" /> },
    { id: 'organiser', label: t(state.language, 'navOrganiser'), icon: <Briefcase className="w-4 h-4" /> },
  ];

  const registeredIds = state.registrations.map((r) => r.opportunityId);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <AuroraBackdrop />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between border-r border-slate-200/90 bg-white/75 p-5 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#070B14]/75 sticky top-0 h-screen">
        <div className="space-y-6">
          <BrandMark />

          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex w-full min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-slate-900/5 text-[#0F172A] dark:bg-white/10 dark:text-[#F8FAFC]'
                      : 'text-slate-900/65 hover:bg-slate-900/[0.04] dark:text-[#94A3B8] dark:hover:bg-white/[0.05]'
                  }`}
                >
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active && (
                    <span className="aurora-cta-bg absolute bottom-0 left-3 right-3 h-0.5 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Launch Copilot Button */}
          <button
            type="button"
            onClick={() => setCopilotOpen(true)}
            className="aurora-cta-bg flex w-full min-h-[46px] items-center justify-center gap-2 rounded-2xl px-4 text-sm font-semibold text-white shadow-lg shadow-[#0EA5E9]/25 transition hover:brightness-110"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch {t(state.language, 'copilotLabel')}</span>
          </button>
        </div>

        <div className="space-y-4 border-t border-slate-200/90 pt-4 dark:border-slate-800/90">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
              }
              className="min-h-[40px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/80 text-xs font-semibold text-[#0F172A] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{state.theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setState((p) => ({ ...p, language: p.language === 'en' ? 'hi' : 'en' }))
              }
              className="min-h-[40px] px-3 rounded-xl border border-slate-200/90 bg-white/80 text-xs font-semibold text-[#0F172A] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            >
              {state.language === 'en' ? 'हिंदी' : 'EN'}
            </button>
          </div>

          <p className="text-[11px] text-slate-900/55 dark:text-[#94A3B8]/80">
            {t(state.language, 'tagline')}
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        {/* Compact Top Header (<=52px on mobile) */}
        <header className="sticky top-0 z-30 flex h-[52px] sm:h-16 items-center justify-between gap-4 border-b border-slate-200/90 bg-[#F8FAFC]/85 px-4 backdrop-blur-xl sm:px-6 dark:border-slate-800/90 dark:bg-[#070B14]/80">
          <div className="md:hidden">
            <BrandMark size={26} />
          </div>
          <div className="hidden md:block text-sm font-semibold text-slate-900/70 dark:text-[#94A3B8] capitalize">
            {activeTab === 'organiser' ? t(state.language, 'organiserStudio') : activeTab}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPerksOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#FACC15]/40 bg-[#FACC15]/10 px-2.5 sm:px-3 text-xs font-semibold text-[#A16207] dark:text-[#FACC15] hover:bg-[#FACC15]/20 transition"
              aria-label="Open Launch Points & Perks Vault"
              title="Launch Points & Perks Vault"
            >
              <Coins className="w-3.5 h-3.5" />
              <span className="font-mono-tabular">{state.profile.points} pts</span>
            </button>

            {state.compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]"
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span className="font-mono-tabular">{state.compareIds.length}/3</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setInfoModal('safety')}
              className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#0D9488] hover:bg-slate-900/5 dark:text-[#2DD4BF] dark:hover:bg-white/10"
              aria-label="Trust and safety"
              title="How we keep you safe"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              className="relative min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-xl text-[#0F172A] hover:bg-slate-900/5 dark:text-[#F8FAFC] dark:hover:bg-white/10"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0EA5E9] px-1 font-mono-tabular text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={state.accessibility.reducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={state.accessibility.reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeTab === 'home' && (
                <FeedView
                  profile={state.profile}
                  matches={allMatches}
                  savedIds={state.savedIds}
                  registeredIds={registeredIds}
                  compareIds={state.compareIds}
                  language={state.language}
                  reducedMotion={state.accessibility.reducedMotion}
                  onSelectOpportunity={handleOpenOpportunity}
                  onToggleSave={handleToggleSave}
                  onToggleCompare={handleToggleCompare}
                  onDismiss={handleDismiss}
                  onSurpriseMe={handleSurpriseMe}
                  onOpenHowItWorks={() => setInfoModal('how')}
                  onOpenExplore={() => setActiveTab('explore')}
                  onOpenPerks={() => setPerksOpen(true)}
                  onClaimDailyCheckIn={handleClaimDailyCheckIn}
                  onRedeemPerk={handleRedeemPerk}
                />
              )}

              {activeTab === 'explore' && (
                <ExploreView
                  matches={allMatches}
                  defaultCity={state.profile.city}
                  savedIds={state.savedIds}
                  registeredIds={registeredIds}
                  compareIds={state.compareIds}
                  language={state.language}
                  reducedMotion={state.accessibility.reducedMotion}
                  onSelectOpportunity={handleOpenOpportunity}
                  onToggleSave={handleToggleSave}
                  onToggleCompare={handleToggleCompare}
                />
              )}

              {activeTab === 'saved' && (
                <SavedView
                  allMatches={allMatchesUnfiltered}
                  savedIds={state.savedIds}
                  savedCollections={state.savedCollections}
                  recentlyViewedIds={state.recentlyViewedIds}
                  compareIds={state.compareIds}
                  registrations={state.registrations}
                  language={state.language}
                  reducedMotion={state.accessibility.reducedMotion}
                  onSelectOpportunity={handleOpenOpportunity}
                  onToggleSave={handleToggleSave}
                  onAssignCollection={handleAssignCollection}
                  onToggleCompare={handleToggleCompare}
                  onOpenCompareModal={() => setCompareOpen(true)}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileView
                  profile={state.profile}
                  allMatches={allMatches}
                  registrations={state.registrations}
                  savedCount={state.savedIds.length}
                  theme={state.theme}
                  language={state.language}
                  accessibility={state.accessibility}
                  onUpdateProfile={(next) => setState((p) => ({ ...p, profile: next }))}
                  onToggleTheme={() =>
                    setState((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))
                  }
                  onChangeLanguage={(lang) => setState((p) => ({ ...p, language: lang }))}
                  onUpdateAccessibility={(acc) =>
                    setState((p) => ({ ...p, accessibility: acc }))
                  }
                  onSelectOpportunity={handleOpenOpportunity}
                  onOpenSafetySheet={() => setInfoModal('safety')}
                  onOpenOrganiserStudio={() => setActiveTab('organiser')}
                  onOpenPerks={() => setPerksOpen(true)}
                  onRerunOnboarding={() => setOnboardingScreen('wizard')}
                  onReferralCopied={handleReferralCopied}
                  onToast={(msg) => showToast(msg)}
                />
              )}

              {activeTab === 'organiser' && (
                <OrganiserView
                  opportunities={allOpportunities}
                  registrations={state.registrations}
                  language={state.language}
                  onCreateOpportunity={handleCreateOpportunity}
                  onVerifyCustomOrganiser={handleVerifyCustomOrganiser}
                  onSelectOpportunity={handleOpenOpportunity}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 py-6 text-center text-xs text-slate-900/55 dark:text-[#94A3B8]/70">
          Launchpad · {t(state.language, 'tagline')} · {t(state.language, 'privacyPromise')}
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar with Floating Center Copilot Button */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center h-16 pb-safe border-t border-slate-200/90 bg-[#F8FAFC]/95 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#070B14]/95"
      >
        {(
          [
            { id: 'home', label: t(state.language, 'navHome'), icon: <Home className="w-5 h-5" /> },
            { id: 'explore', label: t(state.language, 'navExplore'), icon: <Compass className="w-5 h-5" /> },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active
                  ? 'text-[#0284C7] dark:text-[#38BDF8]'
                  : 'text-slate-900/60 dark:text-[#94A3B8]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {active && (
                <span className="aurora-cta-bg absolute bottom-1 h-0.5 w-6 rounded-full" />
              )}
            </button>
          );
        })}

        {/* Floating Glowing Center Action: Copilot */}
        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => setCopilotOpen(true)}
            aria-label="Open Launch Copilot"
            className="aurora-cta-bg -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg shadow-[#0EA5E9]/30 ring-4 ring-[#F8FAFC] dark:ring-[#070B14]"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>

        {(
          [
            { id: 'saved', label: t(state.language, 'navSaved'), icon: <Bookmark className="w-5 h-5" /> },
            { id: 'profile', label: t(state.language, 'navProfile'), icon: <User className="w-5 h-5" /> },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active
                  ? 'text-[#0284C7] dark:text-[#38BDF8]'
                  : 'text-slate-900/60 dark:text-[#94A3B8]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {active && (
                <span className="aurora-cta-bg absolute bottom-1 h-0.5 w-6 rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <AnimatePresence>
        {selectedMatch && (
          <OpportunityDetailsModal
            match={selectedMatch}
            allMatches={allMatchesUnfiltered}
            profile={state.profile}
            isSaved={state.savedIds.includes(selectedMatch.opportunity.id)}
            isRegistered={registeredIds.includes(selectedMatch.opportunity.id)}
            isCompared={state.compareIds.includes(selectedMatch.opportunity.id)}
            isReported={state.reportedIds.includes(selectedMatch.opportunity.id)}
            language={state.language}
            reducedMotion={state.accessibility.reducedMotion}
            onClose={() => setSelectedOpportunityId(null)}
            onSelectOpportunity={handleOpenOpportunity}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            onRegister={handleRegister}
            onReportListing={handleReportListing}
            onShareSuccess={() => handleShareSuccess(selectedMatch.opportunity.id)}
            onToast={(msg) => showToast(msg)}
          />
        )}
      </AnimatePresence>

      <PerksModal
        open={perksOpen}
        profile={state.profile}
        language={state.language}
        onClose={() => setPerksOpen(false)}
        onRedeemPerk={handleRedeemPerk}
        onClaimDailyCheckIn={handleClaimDailyCheckIn}
      />

      <CopilotDrawer
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        profile={state.profile}
        allMatches={allMatches}
        language={state.language}
        onSelectOpportunity={handleOpenOpportunity}
      />

      <NotificationsModal
        open={notificationsOpen}
        notifications={state.notifications}
        language={state.language}
        onClose={() => setNotificationsOpen(false)}
        onMarkAllRead={() =>
          setState((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }))
        }
        onSelectOpportunity={handleOpenOpportunity}
      />

      <CompareModal
        open={compareOpen}
        items={compareMatches}
        onClose={() => setCompareOpen(false)}
        onRemoveCompare={(id) =>
          setState((prev) => ({
            ...prev,
            compareIds: prev.compareIds.filter((x) => x !== id),
          }))
        }
        onSelectOpportunity={handleOpenOpportunity}
      />

      <InfoModal
        mode={infoModal}
        language={state.language}
        onClose={() => setInfoModal(null)}
      />

      <OfflineBanner />

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-[#0F172A] px-4 py-3 text-xs font-semibold text-white shadow-xl md:bottom-6 dark:border-slate-700/90 dark:bg-[#0F172A]"
        >
          <span>{toast.message}</span>
          {toast.undoId && (
            <button
              type="button"
              onClick={() => handleUndoDismiss(toast.undoId!)}
              className="text-[#2DD4BF] underline"
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
}
