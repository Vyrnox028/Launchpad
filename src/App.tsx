import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  Award,
  Bell,
  BookOpen,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CalendarCheck,
  Coins,
  Command,
  Compass,
  FileText,
  FolderKanban,
  GitCompare,
  HelpCircle,
  Home,
  Inbox,
  Menu,
  MessageSquareHeart,
  Moon,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Trophy,
  User,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatedSplash } from './components/AnimatedSplash';
import { AuroraBackdrop } from './components/AuroraBackdrop';
import { BrandMark } from './components/BrandMark';
import { ComboAndSparkleOverlay } from './components/ComboAndSparkleOverlay';
import { CommandPalette } from './components/CommandPalette';
import { CopilotDrawer } from './components/CopilotDrawer';
import { ExploreView } from './components/ExploreView';
import { FeedView } from './components/FeedView';
import { LandingWelcome } from './components/LandingWelcome';
import { OnboardingFlow } from './components/OnboardingFlow';
import { OpportunityDetailsModal } from './components/OpportunityDetailsModal';
import { OrganiserView } from './components/OrganiserView';
import { PerksModal } from './components/PerksModal';
import { ProfileView } from './components/ProfileView';
import { RocketCursorTrail } from './components/RocketCursorTrail';
import { SavedView } from './components/SavedView';
import { ShortcutsModal } from './components/ShortcutsModal';
import {
  CompareModal,
  InfoModal,
  NotificationsModal,
  OfflineBanner,
} from './components/UtilityModals';
import { WhatsNewModal } from './components/WhatsNewModal';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { BADGE_DEFINITIONS, LAUNCH_PERKS } from './data/categories';
import { INITIAL_OPPORTUNITIES } from './data/opportunities';
import { useSound } from './hooks/useSound';
import { t } from './i18n/translations';
import {
  ActivePage,
  AllSettings,
  AppState,
  FeedbackSubmission,
  Opportunity,
  OrganiserInfo,
  PerkId,
  RegistrationRecord,
  SavedCollectionId,
  SavedFilterPreset,
  UserProfile,
} from './types/launchpad';
import { scoreOpportunity } from './utils/matching';
import { DEFAULT_APP_STATE, storageRepository } from './utils/storage';

// Lazy-load secondary Launchpad 2.0 pages
const CalendarPage = lazy(() =>
  import('./components/CalendarPage').then((m) => ({ default: m.CalendarPage }))
);
const MyEventsPage = lazy(() =>
  import('./components/MyEventsPage').then((m) => ({ default: m.MyEventsPage }))
);
const CollectionsPage = lazy(() =>
  import('./components/CollectionsPage').then((m) => ({ default: m.CollectionsPage }))
);
const CommunitiesPage = lazy(() =>
  import('./components/CommunitiesPage').then((m) => ({ default: m.CommunitiesPage }))
);
const OrganisersDirectoryPage = lazy(() =>
  import('./components/OrganisersDirectoryPage').then((m) => ({
    default: m.OrganisersDirectoryPage,
  }))
);
const LeaderboardPage = lazy(() =>
  import('./components/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage }))
);
const InboxPage = lazy(() =>
  import('./components/InboxPage').then((m) => ({ default: m.InboxPage }))
);
const ComparePage = lazy(() =>
  import('./components/ComparePage').then((m) => ({ default: m.ComparePage }))
);
const ResourcesPage = lazy(() =>
  import('./components/ResourcesPage').then((m) => ({ default: m.ResourcesPage }))
);
const SettingsView = lazy(() =>
  import('./components/SettingsView').then((m) => ({ default: m.SettingsView }))
);
const HelpCenterPage = lazy(() =>
  import('./components/HelpAndFeedbackPages').then((m) => ({ default: m.HelpCenterPage }))
);
const FeedbackPage = lazy(() =>
  import('./components/HelpAndFeedbackPages').then((m) => ({ default: m.FeedbackPage }))
);
const LegalPage = lazy(() =>
  import('./components/HelpAndFeedbackPages').then((m) => ({ default: m.LegalPage }))
);
const NotFoundPage = lazy(() =>
  import('./components/HelpAndFeedbackPages').then((m) => ({ default: m.NotFoundPage }))
);
const AdminPortalPage = lazy(() =>
  import('./components/AdminPortalPage').then((m) => ({ default: m.AdminPortalPage }))
);

function AppShell({
  state,
  setState,
}: {
  state: AppState;
  setState: React.Dispatch<React.SetStateAction<AppState>>;
}) {
  const { settings, resolvedTheme, toggleDaybreakWithReveal } = useSettings();
  const { play, toggleMute } = useSound();

  const [splashActive, setSplashActive] = useState(() => !sessionStorage.getItem('lp3_splash_seen'));
  const [onboardingScreen, setOnboardingScreen] = useState<'welcome' | 'wizard' | 'app'>(() =>
    state.profile.onboardingComplete ? 'app' : 'welcome'
  );
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [perksOpen, setPerksOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<'how' | 'safety' | null>(null);
  const [toast, setToast] = useState<{ message: string; undoId?: string } | null>(null);
  const [sharedOppIds, setSharedOppIds] = useState<string[]>([]);
  const [referralAwarded, setReferralAwarded] = useState(false);

  const gChordTimerRef = useRef<number | null>(null);
  const gChordActiveRef = useRef(false);

  const reducedMotion =
    settings.animations.motionLevel !== 'full' || settings.accessibility.reducedMotion;
  const confettiEnabled = settings.animations.confetti && !reducedMotion;

  // Support URL deep-link ?opportunity=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const oppId = params.get('opportunity');
    if (oppId) {
      setOnboardingScreen('app');
      setSelectedOpportunityId(oppId);
    }
  }, []);

  const showToast = useCallback((message: string, undoId?: string) => {
    setToast({ message, undoId });
    window.setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  const navigateTo = useCallback(
    (page: ActivePage) => {
      setActivePage(page);
      setMobileMoreOpen(false);
      play('warp');
    },
    [play]
  );

  // Global keyboard shortcuts (Cmd+K, ?, M, /, Esc, G+Key)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        play('modalOpen');
        setCommandPaletteOpen((v) => !v);
        return;
      }

      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setShortcutsOpen(false);
        setNotificationsOpen(false);
        setCompareOpen(false);
        setPerksOpen(false);
        setInfoModal(null);
        setMobileMoreOpen(false);
        setCopilotOpen(false);
        setSelectedOpportunityId(null);
        return;
      }

      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === '?') {
        e.preventDefault();
        play('modalOpen');
        setShortcutsOpen((v) => !v);
        return;
      }

      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        toggleMute();
        showToast(settings.sound.muted ? 'Sound Engine unmuted' : 'Sound Engine muted');
        return;
      }

      if (e.key === '/' && onboardingScreen === 'app') {
        e.preventDefault();
        setActivePage('explore');
        window.setTimeout(() => {
          document.getElementById('explore-search-input')?.focus();
        }, 120);
        return;
      }

      if (onboardingScreen !== 'app') return;

      if (gChordActiveRef.current) {
        gChordActiveRef.current = false;
        if (gChordTimerRef.current) window.clearTimeout(gChordTimerRef.current);
        const k = e.key.toLowerCase();
        if (k === 'h') navigateTo('home');
        else if (k === 'e') navigateTo('explore');
        else if (k === 'c') navigateTo('calendar');
        else if (k === 'i') navigateTo('inbox');
        else if (k === 'p') navigateTo('profile');
        else if (k === 's') navigateTo('settings');
        return;
      }

      if (e.key.toLowerCase() === 'g' && !e.metaKey && !e.ctrlKey) {
        gChordActiveRef.current = true;
        if (gChordTimerRef.current) window.clearTimeout(gChordTimerRef.current);
        gChordTimerRef.current = window.setTimeout(() => {
          gChordActiveRef.current = false;
        }, 900);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onboardingScreen, play, toggleMute, settings.sound.muted, showToast, navigateTo]);

  // Combine built-in + custom opportunities and apply live registration count updates
  const allOpportunities = useMemo(() => {
    const combined = [...state.customOpportunities, ...INITIAL_OPPORTUNITIES];
    const regCounts = new Map<string, number>();
    state.registrations.forEach((r) => {
      if (r.status !== 'cancelled') {
        regCounts.set(r.opportunityId, (regCounts.get(r.opportunityId) || 0) + 1);
      }
    });
    return combined.map((o) => ({
      ...o,
      registeredCount: o.registeredCount + (regCounts.get(o.id) || 0),
    }));
  }, [state.customOpportunities, state.registrations]);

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

  const unreadMessages = useMemo(
    () => state.inboxThreads.reduce((acc, th) => acc + th.unreadCount, 0),
    [state.inboxThreads]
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
    play('cardOpen');
    setSelectedOpportunityId(id);
    setState((prev) => ({
      ...prev,
      recentlyViewedIds: [id, ...prev.recentlyViewedIds.filter((x) => x !== id)].slice(0, 14),
    }));
  };

  const handleToggleSave = (id: string) => {
    setState((prev) => {
      const exists = prev.savedIds.includes(id);
      const nextSaved = exists ? prev.savedIds.filter((x) => x !== id) : [id, ...prev.savedIds];
      const { nextProfile, unlockedNew } = exists
        ? { nextProfile: prev.profile, unlockedNew: null }
        : awardPointsAndBadges(prev.profile, 10, nextSaved.length >= 3 ? 'explorer' : undefined);

      if (unlockedNew && confettiEnabled) {
        confetti({ particleCount: 45, spread: 60, origin: { y: 0.7 } });
        play('badge');
      }
      const nextChallenges = prev.challenges.map((ch) =>
        ch.id === 'chal-explorer'
          ? { ...ch, progress: Math.max(ch.progress, nextSaved.length) }
          : ch
      );
      showToast(exists ? 'Removed from Saved' : 'Saved! (+10 pts)');
      return {
        ...prev,
        savedIds: nextSaved,
        profile: nextProfile,
        challenges: nextChallenges,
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
      if (prev.compareIds.length >= 4) {
        play('warning');
        showToast('You can compare up to 4 opportunities at once');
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
      if (
        prev.registrations.some(
          (r) => r.opportunityId === record.opportunityId && r.status !== 'cancelled'
        )
      ) {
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
      const enrichedRecord: RegistrationRecord = {
        ...record,
        status: 'upcoming',
        ticketCode: record.ticketCode || `LP-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      };
      const newNotif = {
        id: `notif-reg-${Date.now()}`,
        type: 'registration' as const,
        title: `Registration confirmed: ${record.opportunityTitle}`,
        body: record.priorityBoosted
          ? 'Priority pass applied! Your consented privacy details were shared with the organiser.'
          : 'Your privacy preferences were applied. Open My Events for your QR check-in pass.',
        timestampISO: new Date().toISOString(),
        read: false,
        opportunityId: record.opportunityId,
      };
      const nextChallenges = prev.challenges.map((ch) =>
        ch.id === 'chal-commit' ? { ...ch, progress: ch.progress + 1 } : ch
      );
      return {
        ...prev,
        registrations: [enrichedRecord, ...prev.registrations],
        profile: nextProfile,
        notifications: [newNotif, ...prev.notifications],
        challenges: nextChallenges,
      };
    });
  };

  const handleCancelRegistration = (regId: string) => {
    setState((prev) => ({
      ...prev,
      registrations: prev.registrations.map((r) =>
        r.id === regId ? { ...r, status: 'cancelled' } : r
      ),
    }));
    showToast('Registration cancelled');
  };

  const handleClaimDailyCheckIn = () => {
    const todayKey = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      if (prev.profile.lastCheckInDate === todayKey) return prev;
      const nextStreak = prev.profile.streakDays + 1;
      const { nextProfile, unlockedNew } = awardPointsAndBadges(
        {
          ...prev.profile,
          lastCheckInDate: todayKey,
          streakDays: nextStreak,
        },
        15
      );
      play(nextStreak >= 30 ? 'streak30' : nextStreak >= 7 ? 'streak7' : 'streak3');
      if (confettiEnabled) {
        confetti({
          particleCount: unlockedNew ? 65 : 35,
          spread: 60,
          origin: { y: 0.7 },
        });
      }
      showToast('Daily check-in claimed! +15 Launch Points');
      return { ...prev, profile: nextProfile };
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
        play('warning');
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

      play('badge');
      if (confettiEnabled) {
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

  const handleCreateBoard = (name: string, description: string, accent: string) => {
    setState((prev) => ({
      ...prev,
      collectionBoards: [
        {
          id: `board-${Date.now()}`,
          name,
          description,
          accent,
          opportunityIds: [],
          createdAtISO: new Date().toISOString(),
        },
        ...prev.collectionBoards,
      ],
    }));
    showToast(`Created board "${name}"`);
  };

  const handleDeleteBoard = (boardId: string) => {
    setState((prev) => ({
      ...prev,
      collectionBoards: prev.collectionBoards.filter((b) => b.id !== boardId),
    }));
    showToast('Board deleted');
  };

  const handleAddToBoard = (boardId: string, oppId: string) => {
    setState((prev) => ({
      ...prev,
      collectionBoards: prev.collectionBoards.map((b) =>
        b.id === boardId && !b.opportunityIds.includes(oppId)
          ? { ...b, opportunityIds: [oppId, ...b.opportunityIds] }
          : b
      ),
    }));
    showToast('Added to Collection Board');
  };

  const handleRemoveFromBoard = (boardId: string, oppId: string) => {
    setState((prev) => ({
      ...prev,
      collectionBoards: prev.collectionBoards.map((b) =>
        b.id === boardId
          ? { ...b, opportunityIds: b.opportunityIds.filter((x) => x !== oppId) }
          : b
      ),
    }));
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const userMsg = {
      id: `m-${Date.now()}`,
      sender: 'user' as const,
      text,
      timestampISO: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      inboxThreads: prev.inboxThreads.map((th) =>
        th.id === threadId ? { ...th, messages: [...th.messages, userMsg] } : th
      ),
    }));

    // Realistic organiser reply after ~1.1s
    window.setTimeout(() => {
      play('notification');
      setState((prev) => ({
        ...prev,
        inboxThreads: prev.inboxThreads.map((th) =>
          th.id === threadId
            ? {
                ...th,
                messages: [
                  ...th.messages,
                  {
                    id: `m-reply-${Date.now()}`,
                    sender: 'organiser',
                    text: `Thanks for reaching out! Our team reviewed your note ("${text.slice(0, 48)}${text.length > 48 ? '...' : ''}") — beginner tracks & accessible seating are fully supported. See you there!`,
                    timestampISO: new Date().toISOString(),
                  },
                ],
              }
            : th
        ),
      }));
    }, 1150);
  };

  const handleOpenInboxForOrganiser = (organiser: OrganiserInfo, oppTitle: string, initialMsg?: string) => {
    setState((prev) => {
      const existing = prev.inboxThreads.find((th) => th.organiserId === organiser.id);
      if (existing) {
        if (!initialMsg) return prev;
        return {
          ...prev,
          inboxThreads: prev.inboxThreads.map((th) =>
            th.id === existing.id
              ? {
                  ...th,
                  messages: [
                    ...th.messages,
                    {
                      id: `m-${Date.now()}`,
                      sender: 'user',
                      text: initialMsg,
                      timestampISO: new Date().toISOString(),
                    },
                  ],
                }
              : th
          ),
        };
      }
      return {
        ...prev,
        inboxThreads: [
          {
            id: `thread-${Date.now()}`,
            organiserId: organiser.id,
            organiserName: organiser.name,
            opportunityTitle: oppTitle,
            unreadCount: 0,
            messages: initialMsg
              ? [
                  {
                    id: `m-${Date.now()}`,
                    sender: 'user',
                    text: initialMsg,
                    timestampISO: new Date().toISOString(),
                  },
                ]
              : [
                  {
                    id: `m-init-${Date.now()}`,
                    sender: 'organiser',
                    text: `Hi! Feel free to ask ${organiser.name} anything about ${oppTitle}.`,
                    timestampISO: new Date().toISOString(),
                  },
                ],
          },
          ...prev.inboxThreads,
        ],
      };
    });
    setSelectedOpportunityId(null);
    navigateTo('inbox');
    if (initialMsg) showToast(`Sent note to ${organiser.name}`);
  };

  const handleClaimChallenge = (challengeId: string) => {
    setState((prev) => {
      const target = prev.challenges.find((c) => c.id === challengeId);
      if (!target || target.claimed || target.progress < target.target) return prev;
      const { nextProfile } = awardPointsAndBadges(prev.profile, target.rewardPoints);
      if (confettiEnabled) {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.65 } });
      }
      showToast(`Quest claimed! +${target.rewardPoints} Launch Points`);
      return {
        ...prev,
        profile: nextProfile,
        challenges: prev.challenges.map((c) =>
          c.id === challengeId ? { ...c, claimed: true } : c
        ),
      };
    });
  };

  const handleExportUserData = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `launchpad-profile-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded full Launchpad JSON export');
  };

  const handleClearHistory = () => {
    setState((prev) => ({
      ...prev,
      recentlyViewedIds: [],
      dismissedIds: [],
    }));
    showToast('Cleared browsing & dismissed history');
  };

  const handleDeleteAccount = () => {
    const fresh = storageRepository.resetState();
    setState(fresh);
    setOnboardingScreen('welcome');
    setActivePage('home');
    showToast('All local Launchpad data cleared');
  };

  const handleCompleteOnboarding = (updatedProfile: UserProfile) => {
    setState((prev) => ({ ...prev, profile: updatedProfile }));
    setOnboardingScreen('app');
    setActivePage('home');
    if (confettiEnabled) {
      confetti({ particleCount: 70, spread: 75, origin: { y: 0.6 } });
    }
  };

  const handleQuickPreview = () => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, onboardingComplete: true },
    }));
    setOnboardingScreen('app');
    setActivePage('home');
  };

  // Global overlays active on every screen (Welcome, Onboarding, App)
  const globalVisuals = (
    <>
      {splashActive && (
        <AnimatedSplash forceShow={true} onComplete={() => setSplashActive(false)} />
      )}
      <AuroraBackdrop />
      <RocketCursorTrail />
      <ComboAndSparkleOverlay />
    </>
  );

  if (onboardingScreen === 'welcome') {
    return (
      <>
        {globalVisuals}
        <LandingWelcome
          language={state.language}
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
        {globalVisuals}
        <OnboardingFlow
          initialProfile={state.profile}
          language={state.language}
          onComplete={handleCompleteOnboarding}
          onBackToWelcome={() => setOnboardingScreen('welcome')}
        />
      </>
    );
  }

  const navGroups: {
    group: string;
    items: { id: ActivePage; label: string; icon: React.ReactNode; badge?: number }[];
  }[] = [
    {
      group: 'Discover',
      items: [
        { id: 'home', label: t(state.language, 'navHome'), icon: <Home className="w-4 h-4" /> },
        { id: 'explore', label: t(state.language, 'navExplore'), icon: <Compass className="w-4 h-4" /> },
        { id: 'calendar', label: t(state.language, 'navCalendar'), icon: <Calendar className="w-4 h-4" /> },
        { id: 'compare', label: t(state.language, 'navCompare'), icon: <GitCompare className="w-4 h-4" />, badge: state.compareIds.length || undefined },
        { id: 'resources', label: t(state.language, 'navResources'), icon: <BookOpen className="w-4 h-4" /> },
      ],
    },
    {
      group: 'Social',
      items: [
        { id: 'communities', label: t(state.language, 'navCommunities'), icon: <Users className="w-4 h-4" /> },
        { id: 'organisers', label: t(state.language, 'navOrganisers'), icon: <Building2 className="w-4 h-4" /> },
        { id: 'leaderboard', label: t(state.language, 'navLeaderboard'), icon: <Trophy className="w-4 h-4" /> },
        { id: 'inbox', label: t(state.language, 'navInbox'), icon: <Inbox className="w-4 h-4" />, badge: unreadMessages || undefined },
      ],
    },
    {
      group: 'Workspace',
      items: [
        { id: 'my-events', label: t(state.language, 'navMyEvents'), icon: <CalendarCheck className="w-4 h-4" /> },
        { id: 'saved', label: t(state.language, 'navSaved'), icon: <Bookmark className="w-4 h-4" /> },
        { id: 'collections', label: t(state.language, 'navCollections'), icon: <FolderKanban className="w-4 h-4" /> },
        { id: 'organiser', label: t(state.language, 'navOrganiser'), icon: <Briefcase className="w-4 h-4" /> },
      ],
    },
    {
      group: 'Account & Support',
      items: [
        { id: 'profile', label: t(state.language, 'navProfile'), icon: <User className="w-4 h-4" /> },
        { id: 'settings', label: t(state.language, 'navSettings'), icon: <Settings className="w-4 h-4" /> },
        { id: 'help', label: t(state.language, 'navHelp'), icon: <HelpCircle className="w-4 h-4" /> },
        { id: 'feedback', label: 'Feedback', icon: <MessageSquareHeart className="w-4 h-4" /> },
        { id: 'legal', label: 'Privacy Charter', icon: <FileText className="w-4 h-4" /> },
      ],
    },
  ];

  const registeredIds = state.registrations
    .filter((r) => r.status !== 'cancelled')
    .map((r) => r.opportunityId);

  const pageTransitionVariants = (() => {
    if (reducedMotion) {
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
      };
    }
    switch (settings.animations.pageTransition) {
      case 'fade':
        return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
      case 'zoom':
        return {
          initial: { opacity: 0, scale: 0.96 },
          animate: { opacity: 1, scale: 1 },
          exit: { opacity: 0, scale: 0.98 },
        };
      case 'warp':
        return {
          initial: { opacity: 0, y: 14, filter: 'blur(4px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          exit: { opacity: 0, y: -10, filter: 'blur(3px)' },
        };
      case 'slide':
      default:
        return { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6 } };
    }
  })();

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {globalVisuals}

      {/* Grouped Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:shrink-0 md:flex-col md:justify-between border-r border-slate-200/90 bg-white/75 p-4 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#070B14]/80 sticky top-0 h-screen overflow-y-auto">
        <div className="space-y-4">
          <div className="px-1">
            <BrandMark />
          </div>

          <button
            type="button"
            onClick={() => {
              play('modalOpen');
              setCommandPaletteOpen(true);
            }}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-900/10 bg-white/70 px-3 py-2 text-xs text-slate-900/65 hover:border-[#22D3EE] dark:border-white/10 dark:bg-white/5 dark:text-[#94A3B8]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Command className="w-3.5 h-3.5 text-[#22D3EE]" />
              <span>Quick Jump...</span>
            </span>
            <kbd className="rounded border border-slate-300/80 px-1.5 py-0.5 text-[10px] font-mono-tabular dark:border-white/15">
              ⌘K
            </kbd>
          </button>

          <nav className="space-y-4" aria-label="Main navigation">
            {navGroups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-900/45 dark:text-[#94A3B8]/65">
                  {grp.group}
                </div>
                {grp.items.map((item) => {
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTo(item.id)}
                      className={`relative flex w-full min-h-[36px] items-center justify-between gap-2 rounded-xl px-3 text-xs font-semibold transition ${
                        active
                          ? 'bg-slate-900/5 text-[#0F172A] dark:bg-white/10 dark:text-[#F8FAFC]'
                          : 'text-slate-900/70 hover:bg-slate-900/[0.04] dark:text-[#94A3B8] dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 truncate">
                        {item.icon}
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="rounded-full bg-[#0EA5E9] px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-white">
                          {item.badge}
                        </span>
                      )}
                      {active && (
                        <span className="aurora-cta-bg absolute bottom-0 left-3 right-3 h-0.5 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => {
              play('modalOpen');
              setCopilotOpen(true);
            }}
            className="aurora-cta-bg flex w-full min-h-[42px] items-center justify-center gap-2 rounded-2xl px-4 text-xs font-semibold text-white shadow-lg shadow-[#0EA5E9]/25 transition hover:brightness-110"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch {t(state.language, 'copilotLabel')}</span>
          </button>
        </div>

        <div className="space-y-3 border-t border-slate-200/90 pt-3 mt-4 dark:border-slate-800/90">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={(e) => {
                play('tap', { x: e.clientX });
                toggleDaybreakWithReveal({ clientX: e.clientX, clientY: e.clientY });
              }}
              className="min-h-[36px] flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/80 text-xs font-semibold text-[#0F172A] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC]"
              aria-label="Toggle Daybreak theme"
            >
              {resolvedTheme !== 'daybreak-light' ? (
                <Sun className="w-3.5 h-3.5 text-[#FACC15]" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              <span>{resolvedTheme !== 'daybreak-light' ? 'Daybreak' : 'Aurora'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                play('tap');
                setState((p) => ({ ...p, language: p.language === 'en' ? 'hi' : 'en' }));
              }}
              className="min-h-[36px] px-3 rounded-xl border border-slate-200/90 bg-white/80 text-xs font-semibold text-[#0F172A] dark:border-slate-800/90 dark:bg-white/5 dark:text-[#F8FAFC]"
            >
              {state.language.toUpperCase()}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 md:pb-6">
        <header className="sticky top-0 z-30 flex h-[52px] sm:h-16 items-center justify-between gap-3 border-b border-slate-200/90 bg-[#F8FAFC]/85 px-4 backdrop-blur-xl sm:px-6 dark:border-slate-800/90 dark:bg-[#070B14]/80">
          <div className="md:hidden">
            <BrandMark size={26} />
          </div>
          <div className="hidden md:flex items-center gap-3 text-sm font-semibold text-slate-900/70 dark:text-[#94A3B8] capitalize">
            <span>{activePage.replace('-', ' ')}</span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                play('tap', { x: e.clientX });
                toggleDaybreakWithReveal({ clientX: e.clientX, clientY: e.clientY });
              }}
              className="md:hidden min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-900/10 dark:border-white/10"
              aria-label="Toggle Daybreak theme"
            >
              {resolvedTheme !== 'daybreak-light' ? (
                <Sun className="w-4 h-4 text-[#FACC15]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                play('modalOpen');
                setPerksOpen(true);
              }}
              className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#FACC15]/40 bg-[#FACC15]/10 px-2.5 sm:px-3 text-xs font-semibold text-[#A16207] dark:text-[#FACC15] hover:bg-[#FACC15]/20 transition"
              aria-label="Open Launch Points & Perks Vault"
            >
              <Coins className="w-3.5 h-3.5" />
              <span className="font-mono-tabular">{state.profile.points} pts</span>
            </button>

            {state.compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  play('modalOpen');
                  setCompareOpen(true);
                }}
                className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-2.5 sm:px-3 text-xs font-semibold text-[#0891B2] dark:text-[#22D3EE]"
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span className="font-mono-tabular">{state.compareIds.length}/4</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => toggleMute()}
              className="hidden sm:inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-xl text-slate-900/75 hover:bg-slate-900/5 dark:text-[#94A3B8] dark:hover:bg-white/10"
              aria-label={settings.sound.muted ? 'Unmute audio' : 'Mute audio'}
              title="Toggle audio (M)"
            >
              {settings.sound.muted ? (
                <VolumeX className="w-4 h-4 text-rose-500" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#22D3EE]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                play('modalOpen');
                setInfoModal('safety');
              }}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-[#0D9488] hover:bg-slate-900/5 dark:text-[#2DD4BF] dark:hover:bg-white/10"
              aria-label="Trust and safety"
            >
              <ShieldCheck className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                play('modalOpen');
                setNotificationsOpen(true);
              }}
              className="relative min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl text-[#0F172A] hover:bg-slate-900/5 dark:text-[#F8FAFC] dark:hover:bg-white/10"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#0EA5E9] px-1 font-mono-tabular text-[10px] font-bold text-white">
                  {unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 sm:px-6">
          <Suspense
            fallback={
              <div className="aurora-shimmer h-64 rounded-3xl border border-slate-200/80 dark:border-white/10" />
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{
                  duration: reducedMotion ? 0.01 : 0.18 / Math.max(0.5, settings.animations.speed),
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                {activePage === 'home' && (
                  <FeedView
                    profile={state.profile}
                    matches={allMatches}
                    savedIds={state.savedIds}
                    registeredIds={registeredIds}
                    compareIds={state.compareIds}
                    collectionBoards={state.collectionBoards}
                    language={state.language}
                    reducedMotion={reducedMotion}
                    onSelectOpportunity={handleOpenOpportunity}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onAddToBoard={handleAddToBoard}
                    onDismiss={handleDismiss}
                    onSurpriseMe={handleSurpriseMe}
                    onOpenHowItWorks={() => setInfoModal('how')}
                    onOpenExplore={() => navigateTo('explore')}
                    onOpenPerks={() => setPerksOpen(true)}
                    onOpenCalendar={() => navigateTo('calendar')}
                    onClaimDailyCheckIn={handleClaimDailyCheckIn}
                    onRedeemPerk={handleRedeemPerk}
                    onToast={(msg) => showToast(msg)}
                  />
                )}

                {activePage === 'explore' && (
                  <ExploreView
                    matches={allMatches}
                    defaultCity={state.profile.city}
                    savedIds={state.savedIds}
                    registeredIds={registeredIds}
                    compareIds={state.compareIds}
                    filterPresets={state.filterPresets}
                    collectionBoards={state.collectionBoards}
                    language={state.language}
                    reducedMotion={reducedMotion}
                    onSelectOpportunity={handleOpenOpportunity}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                    onAddToBoard={handleAddToBoard}
                    onSavePreset={(preset: SavedFilterPreset) => {
                      setState((prev) => ({
                        ...prev,
                        filterPresets: [preset, ...prev.filterPresets],
                      }));
                      showToast(`Saved filter preset "${preset.name}"`);
                    }}
                    onDeletePreset={(id) =>
                      setState((prev) => ({
                        ...prev,
                        filterPresets: prev.filterPresets.filter((p) => p.id !== id),
                      }))
                    }
                    onToast={(msg) => showToast(msg)}
                  />
                )}

                {activePage === 'saved' && (
                  <SavedView
                    allMatches={allMatchesUnfiltered}
                    savedIds={state.savedIds}
                    savedCollections={state.savedCollections}
                    recentlyViewedIds={state.recentlyViewedIds}
                    compareIds={state.compareIds}
                    registrations={state.registrations}
                    language={state.language}
                    reducedMotion={reducedMotion}
                    onSelectOpportunity={handleOpenOpportunity}
                    onToggleSave={handleToggleSave}
                    onAssignCollection={handleAssignCollection}
                    onToggleCompare={handleToggleCompare}
                    onOpenCompareModal={() => setCompareOpen(true)}
                  />
                )}

                {activePage === 'profile' && (
                  <ProfileView
                    profile={state.profile}
                    allMatches={allMatches}
                    registrations={state.registrations}
                    savedCount={state.savedIds.length}
                    language={state.language}
                    accessibility={state.accessibility}
                    onUpdateProfile={(next) => setState((p) => ({ ...p, profile: next }))}
                    onChangeLanguage={(lang) => setState((p) => ({ ...p, language: lang }))}
                    onUpdateAccessibility={(acc) =>
                      setState((p) => ({
                        ...p,
                        accessibility: acc,
                        settings: { ...p.settings, accessibility: acc },
                      }))
                    }
                    onSelectOpportunity={handleOpenOpportunity}
                    onOpenSafetySheet={() => setInfoModal('safety')}
                    onOpenOrganiserStudio={() => navigateTo('organiser')}
                    onOpenPerks={() => setPerksOpen(true)}
                    onRerunOnboarding={() => setOnboardingScreen('wizard')}
                    onReferralCopied={handleReferralCopied}
                    onToast={(msg) => showToast(msg)}
                  />
                )}

                {activePage === 'organiser' && (
                  <OrganiserView
                    opportunities={allOpportunities}
                    registrations={state.registrations}
                    language={state.language}
                    onCreateOpportunity={handleCreateOpportunity}
                    onVerifyCustomOrganiser={handleVerifyCustomOrganiser}
                    onSelectOpportunity={handleOpenOpportunity}
                  />
                )}

                {activePage === 'calendar' && (
                  <CalendarPage
                    matches={allMatchesUnfiltered}
                    savedIds={state.savedIds}
                    registrations={state.registrations}
                    calendarReminders={state.calendarReminders}
                    onSetReminder={(oppId, dateISO) => {
                      setState((prev) => ({
                        ...prev,
                        calendarReminders: { ...prev.calendarReminders, [oppId]: dateISO },
                      }));
                      showToast('Calendar reminder date updated');
                    }}
                    onSelectOpportunity={handleOpenOpportunity}
                  />
                )}

                {activePage === 'my-events' && (
                  <MyEventsPage
                    allMatches={allMatchesUnfiltered}
                    registrations={state.registrations}
                    savedIds={state.savedIds}
                    onSelectOpportunity={handleOpenOpportunity}
                    onCancelRegistration={handleCancelRegistration}
                    onToast={(msg) => showToast(msg)}
                  />
                )}

                {activePage === 'collections' && (
                  <CollectionsPage
                    boards={state.collectionBoards}
                    allMatches={allMatchesUnfiltered}
                    savedIds={state.savedIds}
                    onCreateBoard={handleCreateBoard}
                    onDeleteBoard={handleDeleteBoard}
                    onAddToBoard={handleAddToBoard}
                    onRemoveFromBoard={handleRemoveFromBoard}
                    onSelectOpportunity={handleOpenOpportunity}
                  />
                )}

                {activePage === 'communities' && (
                  <CommunitiesPage
                    communities={state.communities}
                    userName={state.profile.name}
                    onToggleJoin={(gid) =>
                      setState((prev) => ({
                        ...prev,
                        communities: prev.communities.map((c) =>
                          c.id === gid
                            ? {
                                ...c,
                                joined: !c.joined,
                                memberCount: c.joined ? c.memberCount - 1 : c.memberCount + 1,
                              }
                            : c
                        ),
                      }))
                    }
                    onAddPost={(gid, content) =>
                      setState((prev) => ({
                        ...prev,
                        communities: prev.communities.map((c) =>
                          c.id === gid
                            ? {
                                ...c,
                                posts: [
                                  {
                                    id: `post-${Date.now()}`,
                                    author: prev.profile.name,
                                    role: `${prev.profile.city} Member`,
                                    content,
                                    timestampLabel: 'Just now',
                                    likes: 1,
                                    liked: true,
                                  },
                                  ...c.posts,
                                ],
                              }
                            : c
                        ),
                      }))
                    }
                    onToggleLikePost={(gid, pid) =>
                      setState((prev) => ({
                        ...prev,
                        communities: prev.communities.map((c) =>
                          c.id === gid
                            ? {
                                ...c,
                                posts: c.posts.map((po) =>
                                  po.id === pid
                                    ? {
                                        ...po,
                                        liked: !po.liked,
                                        likes: po.liked ? po.likes - 1 : po.likes + 1,
                                      }
                                    : po
                                ),
                              }
                            : c
                        ),
                      }))
                    }
                  />
                )}

                {activePage === 'organisers' && (
                  <OrganisersDirectoryPage
                    opportunities={allOpportunities}
                    followedOrganiserIds={state.followedOrganiserIds}
                    onToggleFollow={(oid) =>
                      setState((prev) => {
                        const exists = prev.followedOrganiserIds.includes(oid);
                        return {
                          ...prev,
                          followedOrganiserIds: exists
                            ? prev.followedOrganiserIds.filter((x) => x !== oid)
                            : [...prev.followedOrganiserIds, oid],
                        };
                      })
                    }
                    onMessageOrganiser={(org, oppTitle) => handleOpenInboxForOrganiser(org, oppTitle)}
                    onSelectOpportunity={handleOpenOpportunity}
                  />
                )}

                {activePage === 'leaderboard' && (
                  <LeaderboardPage
                    profile={state.profile}
                    challenges={state.challenges}
                    onClaimChallenge={handleClaimChallenge}
                  />
                )}

                {activePage === 'inbox' && (
                  <InboxPage
                    threads={state.inboxThreads}
                    onSendMessage={handleSendMessage}
                    onMarkThreadRead={(tid) =>
                      setState((prev) => ({
                        ...prev,
                        inboxThreads: prev.inboxThreads.map((th) =>
                          th.id === tid ? { ...th, unreadCount: 0 } : th
                        ),
                      }))
                    }
                  />
                )}

                {activePage === 'compare' && (
                  <ComparePage
                    allMatches={allMatchesUnfiltered}
                    compareIds={state.compareIds}
                    onToggleCompare={handleToggleCompare}
                    onClearCompare={() => setState((prev) => ({ ...prev, compareIds: [] }))}
                    onSelectOpportunity={handleOpenOpportunity}
                  />
                )}

                {activePage === 'resources' && (
                  <ResourcesPage
                    profile={state.profile}
                    allMatches={allMatches}
                    onAddSkill={(sk) => {
                      setState((prev) => {
                        if (
                          prev.profile.skills.some(
                            (s) => s.toLowerCase() === sk.toLowerCase()
                          )
                        ) {
                          return prev;
                        }
                        return {
                          ...prev,
                          profile: {
                            ...prev.profile,
                            skills: [...prev.profile.skills, sk],
                            skillProficiency: { ...prev.profile.skillProficiency, [sk]: 65 },
                          },
                        };
                      });
                      showToast(`Added ${sk} to your skills!`);
                    }}
                  />
                )}

                {activePage === 'settings' && (
                  <SettingsView
                    profile={state.profile}
                    onUpdateProfile={(next) => setState((p) => ({ ...p, profile: next }))}
                    onChangeLanguage={(lang) => setState((p) => ({ ...p, language: lang }))}
                    onExportUserData={handleExportUserData}
                    onClearHistory={handleClearHistory}
                    onDeleteAccount={handleDeleteAccount}
                    onOpenWhatsNew={() => setState((p) => ({ ...p, whatsNewDismissed: false }))}
                    onOpenShortcuts={() => setShortcutsOpen(true)}
                    onSoundCustomized={() =>
                      setState((prev) => ({
                        ...prev,
                        challenges: prev.challenges.map((c) =>
                          c.id === 'chal-sound' ? { ...c, progress: 1 } : c
                        ),
                      }))
                    }
                    onToast={(msg) => showToast(msg)}
                  />
                )}

                {activePage === 'help' && (
                  <HelpCenterPage
                    onGoFeedback={() => navigateTo('feedback')}
                    onOpenShortcuts={() => setShortcutsOpen(true)}
                  />
                )}

                {activePage === 'feedback' && (
                  <FeedbackPage
                    submissions={state.feedbackSubmissions}
                    onSubmitFeedback={(fb: FeedbackSubmission) => {
                      setState((prev) => ({
                        ...prev,
                        feedbackSubmissions: [fb, ...prev.feedbackSubmissions],
                      }));
                      showToast('Thank you for your feedback!');
                    }}
                  />
                )}

                {activePage === 'legal' && <LegalPage />}
                {activePage === 'admin' && (
                  <AdminPortalPage
                    profile={state.profile}
                    opportunities={allOpportunities}
                    onUpdateOpportunityStatus={(id, status) => {
                      if (status === 'rejected') {
                        setState((prev) => ({
                          ...prev,
                          dismissedIds: [...prev.dismissedIds, id],
                        }));
                      }
                    }}
                    onVerifyOrganiser={() => {
                      showToast('Organiser verification badge granted!');
                    }}
                    onBroadcastAnnouncement={(title, body) => {
                      setState((prev) => ({
                        ...prev,
                        notifications: [
                          {
                            id: `notif-${Date.now()}`,
                            type: 'match',
                            title,
                            body,
                            timestampISO: new Date().toISOString(),
                            read: false,
                          },
                          ...prev.notifications,
                        ],
                      }));
                    }}
                    onToast={(msg) => showToast(msg)}
                    onExit={() => navigateTo('home')}
                  />
                )}
                {activePage === 'not-found' && (
                  <NotFoundPage onBackHome={() => navigateTo('home')} />
                )}
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>

        <footer className="mx-auto w-full max-w-6xl px-4 py-8 border-t border-slate-200/80 dark:border-slate-800/80 mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-[#94A3B8]">
          <BrandMark size={26} subtitle="Discover. Connect. Build. Launch." />
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => navigateTo('legal')}
              className="hover:text-slate-900 dark:hover:text-white transition"
            >
              Privacy Charter
            </button>
            <button
              type="button"
              onClick={() => navigateTo('help')}
              className="hover:text-slate-900 dark:hover:text-white transition"
            >
              Help Center
            </button>
            <button
              type="button"
              onClick={() => {
                play('rocketLaunch');
                setSplashActive(true);
              }}
              className="hover:text-[#38BDF8] transition inline-flex items-center gap-1"
            >
              <span>Replay Liftoff</span>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('admin')}
              className="hover:text-cyan-400 font-semibold transition inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400"
            >
              <span>Admin Portal</span>
            </button>
            <span className="font-mono-tabular font-medium">Launchpad 3.0</span>
          </div>
        </footer>
      </div>

      {/* Mobile Bottom Tab Bar with More Pages Drawer */}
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
          const active = activePage === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateTo(tab.id)}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
                active ? 'text-[#0284C7] dark:text-[#38BDF8]' : 'text-slate-900/60 dark:text-[#94A3B8]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {active && <span className="aurora-cta-bg absolute bottom-1 h-0.5 w-6 rounded-full" />}
            </button>
          );
        })}

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => {
              play('modalOpen');
              setCopilotOpen(true);
            }}
            aria-label="Open Launch Copilot"
            className="aurora-cta-bg -mt-5 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg shadow-[#0EA5E9]/30 ring-4 ring-[#F8FAFC] dark:ring-[#070B14]"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigateTo('my-events')}
          className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold ${
            activePage === 'my-events'
              ? 'text-[#0284C7] dark:text-[#38BDF8]'
              : 'text-slate-900/60 dark:text-[#94A3B8]'
          }`}
        >
          <CalendarCheck className="w-5 h-5" />
          <span>{t(state.language, 'navMyEvents')}</span>
          {activePage === 'my-events' && (
            <span className="aurora-cta-bg absolute bottom-1 h-0.5 w-6 rounded-full" />
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            play('tap');
            setMobileMoreOpen(true);
          }}
          className="relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold text-slate-900/60 dark:text-[#94A3B8]"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Drawer */}
      {mobileMoreOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileMoreOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-h-[78vh] overflow-y-auto rounded-t-3xl border-t border-slate-900/15 bg-[#F8FAFC] p-5 dark:border-slate-700/90 dark:bg-[#070B14] space-y-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-base font-bold">All Workspaces</span>
              <button
                type="button"
                onClick={() => setMobileMoreOpen(false)}
                className="rounded-full p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {navGroups.flatMap((g) => g.items).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTo(item.id)}
                  className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold text-left ${
                    activePage === item.id
                      ? 'aurora-cta-bg border-transparent text-white'
                      : 'border-slate-200/80 dark:border-white/10'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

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
            registrationRecord={state.registrations.find(
              (r) => r.opportunityId === selectedMatch.opportunity.id && r.status !== 'cancelled'
            )}
            language={state.language}
            reducedMotion={reducedMotion}
            onClose={() => setSelectedOpportunityId(null)}
            onSelectOpportunity={handleOpenOpportunity}
            onToggleSave={handleToggleSave}
            onToggleCompare={handleToggleCompare}
            onRegister={handleRegister}
            onReportListing={handleReportListing}
            onAskOrganiser={(opp, q) => handleOpenInboxForOrganiser(opp.organiser, opp.title, q)}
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

      <CommandPalette
        open={commandPaletteOpen}
        matches={allMatchesUnfiltered}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={navigateTo}
        onSelectOpportunity={handleOpenOpportunity}
        onOpenCopilot={() => setCopilotOpen(true)}
      />

      <WhatsNewModal
        open={!state.whatsNewDismissed}
        onDismiss={() => setState((prev) => ({ ...prev, whatsNewDismissed: true }))}
        onOpenSettings={() => navigateTo('settings')}
      />

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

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
          <Award className="w-3.5 h-3.5 text-[#22D3EE]" />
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

export default function App() {
  const [state, setState] = useState<AppState>(() => storageRepository.loadState());

  // Persist every state change to localStorage
  useEffect(() => {
    storageRepository.saveState(state);
  }, [state]);

  const handleChangeSettings = useCallback<React.Dispatch<React.SetStateAction<AllSettings>>>(
    (updater) => {
      setState((prev) => {
        const nextSettings =
          typeof updater === 'function' ? updater(prev.settings) : updater;
        return {
          ...prev,
          settings: nextSettings,
          accessibility: nextSettings.accessibility,
          theme: nextSettings.appearance.theme === 'daybreak-light' ? 'light' : 'dark',
        };
      });
    },
    []
  );

  // Guard against uninitialized fields
  const safeState = state || DEFAULT_APP_STATE;

  return (
    <SettingsProvider
      settings={safeState.settings}
      language={safeState.language}
      onChangeSettings={handleChangeSettings}
    >
      <AppShell state={safeState} setState={setState} />
    </SettingsProvider>
  );
}
