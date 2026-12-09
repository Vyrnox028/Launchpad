import { AppState, NotificationItem, UserProfile } from '../types/launchpad';

const STORAGE_KEY = 'launchpad_state_v1';

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Aarav',
  email: 'aarav.creator@example.com',
  phone: '+91 98765 43210',
  city: 'Bengaluru',
  interests: ['Tech', 'Design', 'Entrepreneurship'],
  skills: ['React', 'Figma', 'TypeScript', 'UI/UX Design'],
  preferences: {
    eventTypes: ['hackathon', 'workshop', 'meetup'],
    mode: 'both',
    cost: 'any',
  },
  privacy: {
    hideEmail: true,
    hidePhone: true,
    anonymousBrowsing: true,
  },
  points: 60,
  streakDays: 3,
  unlockedBadges: ['first-liftoff'],
  onboardingComplete: false,
  referralCode: 'LAUNCH-AURORA-26',
  redeemedPerks: [],
  priorityPassBalance: 0,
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
];

export const DEFAULT_APP_STATE: AppState = {
  profile: DEFAULT_PROFILE,
  savedIds: ['opp-blr-figma-systems'],
  savedCollections: {
    'opp-blr-figma-systems': 'weekend',
  },
  dismissedIds: [],
  recentlyViewedIds: [],
  compareIds: [],
  registrations: [],
  customOpportunities: [],
  notifications: INITIAL_NOTIFICATIONS,
  reportedIds: [],
  theme: 'dark',
  language: 'en',
  accessibility: {
    textSize: 'normal',
    reducedMotion: false,
    highContrast: false,
  },
};

export const storageRepository = {
  loadState(): AppState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_APP_STATE;
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        ...DEFAULT_APP_STATE,
        ...parsed,
        profile: {
          ...DEFAULT_PROFILE,
          ...(parsed.profile || {}),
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
        accessibility: {
          ...DEFAULT_APP_STATE.accessibility,
          ...(parsed.accessibility || {}),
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
    } catch {
      // Ignore
    }
    return DEFAULT_APP_STATE;
  },
};
