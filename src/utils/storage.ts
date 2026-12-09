import {
  AllSettings,
  AppState,
  NotificationItem,
  UserProfile,
} from '../types/launchpad';
import {
  INITIAL_CHALLENGES,
  INITIAL_COLLECTION_BOARDS,
  INITIAL_COMMUNITIES,
  INITIAL_INBOX_THREADS,
} from '../data/socialData';

const STORAGE_KEY = 'launchpad_state_v2';
const LEGACY_STORAGE_KEY = 'launchpad_state_v1';

export const DEFAULT_SETTINGS: AllSettings = {
  appearance: {
    theme: 'midnight-aurora',
    accentColor: '#7C3AED',
    intensity: 'refined',
    cardStyle: 'glass',
    roundness: 18,
    cornerRoundness: 'default',
    fontChoice: 'Outfit',
    density: 'comfortable',
    showStars: true,
    showAurora: true,
    showGrain: true,
    showParallax: true,
    rocketCursorTrail: false,
  },
  sound: {
    masterVolume: 0.4,
    muted: false,
    pack: 'crystal',
    uiClicks: true,
    successChimes: true,
    notificationSounds: true,
    ambientMusic: false,
    ambientVolume: 0.25,
    rocketLaunchSound: true,
    haptics: true,
    reduceSounds: false,
    timeOfDayTone: true,
    reverbAmount: 0.32,
    keyShift: 0,
    pitchVariation: 12,
    brightness: 1.0,
  },
  animations: {
    motionLevel: 'full',
    speed: 1.0,
    confetti: true,
    pageTransition: 'slide',
    cardHover: 'lift',
  },
  notificationPrefs: {
    newMatches: true,
    closingSoon: true,
    eventReminders: true,
    organiserMessages: true,
    weeklyDigest: false,
    quietHoursEnabled: false,
    quietStart: '22:00',
    quietEnd: '08:00',
    reminderLeadTime: '1d',
  },
  discovery: {
    radiusKm: 40,
    difficulty: 'any',
    preferredDays: 'any',
    preferredTime: 'any',
    listingLanguage: 'all',
  },
  region: {
    dateFormat: 'DD/MM/YYYY',
    timeFormat: '12h',
    distanceUnit: 'km',
  },
  accessibility: {
    textSize: 'normal',
    textScalePx: 16,
    reducedMotion: false,
    highContrast: false,
    dyslexiaFont: false,
    largerTapTargets: false,
    screenReaderHints: true,
    colorBlindPalette: false,
    focusStyle: 'glow',
  },
};

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav',
  username: 'aarav_launches',
  email: 'aarav.creator@example.com',
  phone: '+91 98765 43210',
  city: 'Bengaluru',
  bio: 'Building privacy-first products, exploring design systems, and joining weekend civic hackathons.',
  avatarId: 'rocket',
  bannerGradient: 'linear-gradient(120deg, #4F46E5 0%, #7C3AED 45%, #EC4899 100%)',
  socialLinks: {
    github: 'https://github.com/aarav-builds',
    linkedin: 'https://linkedin.com/in/aarav-builds',
    portfolio: 'https://aarav.design',
  },
  interests: ['Tech', 'Design', 'Entrepreneurship'],
  interestStrength: {
    Tech: 95,
    Design: 88,
    Entrepreneurship: 76,
  },
  skills: ['React', 'Figma', 'TypeScript', 'UI/UX Design'],
  skillProficiency: {
    React: 85,
    Figma: 90,
    TypeScript: 80,
    'UI/UX Design': 82,
  },
  preferences: {
    eventTypes: ['hackathon', 'workshop', 'meetup'],
    mode: 'both',
    cost: 'any',
  },
  privacy: {
    hideEmail: true,
    hidePhone: true,
    anonymousBrowsing: true,
    profileVisibility: 'organisers-only',
    defaultShareEmail: false,
    defaultSharePhone: false,
    defaultShareSkills: true,
  },
  points: 60,
  streakDays: 3,
  unlockedBadges: ['first-liftoff'],
  onboardingComplete: false,
  referralCode: 'LAUNCH-AURORA-26',
  redeemedPerks: [],
  priorityPassBalance: 0,
  role: 'user',
  rank: 'Cadet',
  targetRole: 'Frontend Engineer',
  availability: 'weekends',
};

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'match',
    title: '3 high-match opportunities posted today',
    body: 'Aurora Builders AI Hackathon and Design Systems Lab match 90%+ of your profile.',
    timestampISO: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    read: false,
    opportunityId: 'opp-blr-ai-hack',
  },
  {
    id: 'notif-2',
    type: 'reminder',
    title: 'Closing soon in Bengaluru',
    body: 'Aurora Builders AI Hackathon spots are 85% filled. Registration closes soon.',
    timestampISO: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
    read: false,
    opportunityId: 'opp-blr-ai-hack',
  },
  {
    id: 'notif-3',
    type: 'message',
    title: 'New note from Bengaluru Civic Tech Collective',
    body: 'Welcome! Ask us anything about beginner tracks before Saturday.',
    timestampISO: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    read: false,
  },
];

export const DEFAULT_APP_STATE: AppState = {
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  savedIds: ['opp-blr-figma-systems'],
  savedCollections: {
    'opp-blr-figma-systems': 'weekend',
  },
  collectionBoards: INITIAL_COLLECTION_BOARDS,
  calendarReminders: {},
  dismissedIds: [],
  recentlyViewedIds: [],
  compareIds: [],
  registrations: [],
  customOpportunities: [],
  notifications: INITIAL_NOTIFICATIONS,
  reportedIds: [],
  followedOrganiserIds: ['org-indie-blr'],
  communities: INITIAL_COMMUNITIES,
  inboxThreads: INITIAL_INBOX_THREADS,
  challenges: INITIAL_CHALLENGES,
  filterPresets: [
    {
      id: 'preset-free-weekend',
      name: 'Free This Weekend',
      city: 'All',
      interest: 'All',
      eventType: 'All',
      freeOnly: true,
      weekendOnly: true,
      difficulty: 'any',
    },
  ],
  feedbackSubmissions: [],
  whatsNewDismissed: false,
  theme: 'dark',
  language: 'en',
  accessibility: DEFAULT_SETTINGS.accessibility,
};

export const storageRepository = {
  loadState(): AppState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return DEFAULT_APP_STATE;
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const legacyTheme = parsed.theme === 'light' ? 'daybreak-light' : 'aurora-night';

      return {
        ...DEFAULT_APP_STATE,
        ...parsed,
        profile: {
          ...DEFAULT_PROFILE,
          ...(parsed.profile || {}),
          socialLinks: {
            ...DEFAULT_PROFILE.socialLinks,
            ...(parsed.profile?.socialLinks || {}),
          },
          interestStrength: {
            ...DEFAULT_PROFILE.interestStrength,
            ...(parsed.profile?.interestStrength || {}),
          },
          skillProficiency: {
            ...DEFAULT_PROFILE.skillProficiency,
            ...(parsed.profile?.skillProficiency || {}),
          },
          redeemedPerks: Array.isArray(parsed.profile?.redeemedPerks)
            ? parsed.profile!.redeemedPerks
            : [],
          priorityPassBalance:
            typeof parsed.profile?.priorityPassBalance === 'number'
              ? parsed.profile.priorityPassBalance
              : 0,
          preferences: {
            ...DEFAULT_PROFILE.preferences,
            ...(parsed.profile?.preferences || {}),
          },
          privacy: {
            ...DEFAULT_PROFILE.privacy,
            ...(parsed.profile?.privacy || {}),
          },
        },
        settings: {
          appearance: {
            ...DEFAULT_SETTINGS.appearance,
            theme: parsed.settings?.appearance?.theme ?? legacyTheme,
            ...(parsed.settings?.appearance || {}),
          },
          sound: {
            ...DEFAULT_SETTINGS.sound,
            ...(parsed.settings?.sound || {}),
          },
          animations: {
            ...DEFAULT_SETTINGS.animations,
            ...(parsed.settings?.animations || {}),
          },
          notificationPrefs: {
            ...DEFAULT_SETTINGS.notificationPrefs,
            ...(parsed.settings?.notificationPrefs || {}),
          },
          discovery: {
            ...DEFAULT_SETTINGS.discovery,
            ...(parsed.settings?.discovery || {}),
          },
          region: {
            ...DEFAULT_SETTINGS.region,
            ...(parsed.settings?.region || {}),
          },
          accessibility: {
            ...DEFAULT_SETTINGS.accessibility,
            ...(parsed.accessibility || {}),
            ...(parsed.settings?.accessibility || {}),
          },
        },
        collectionBoards:
          Array.isArray(parsed.collectionBoards) && parsed.collectionBoards.length > 0
            ? parsed.collectionBoards
            : INITIAL_COLLECTION_BOARDS,
        communities:
          Array.isArray(parsed.communities) && parsed.communities.length > 0
            ? parsed.communities
            : INITIAL_COMMUNITIES,
        inboxThreads:
          Array.isArray(parsed.inboxThreads) && parsed.inboxThreads.length > 0
            ? parsed.inboxThreads
            : INITIAL_INBOX_THREADS,
        challenges:
          Array.isArray(parsed.challenges) && parsed.challenges.length > 0
            ? parsed.challenges
            : INITIAL_CHALLENGES,
        accessibility: {
          ...DEFAULT_SETTINGS.accessibility,
          ...(parsed.accessibility || {}),
          ...(parsed.settings?.accessibility || {}),
        },
      };
    } catch {
      return DEFAULT_APP_STATE;
    }
  },

  saveState(state: AppState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  resetState(): AppState {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore
    }
    return DEFAULT_APP_STATE;
  },
};
