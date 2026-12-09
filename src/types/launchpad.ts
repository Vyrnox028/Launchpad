export type InterestCategory =
  | 'Tech'
  | 'Design'
  | 'Music'
  | 'Sports'
  | 'Business'
  | 'Volunteering'
  | 'Art'
  | 'Science'
  | 'Gaming'
  | 'Writing'
  | 'Photography'
  | 'Entrepreneurship';

export type EventType =
  | 'workshop'
  | 'hackathon'
  | 'internship'
  | 'competition'
  | 'meetup'
  | 'volunteering';

export type EventMode = 'online' | 'in-person';

export type ModePreference = 'online' | 'in-person' | 'both';
export type CostPreference = 'free' | 'paid' | 'any';

export type LanguageCode = 'en' | 'hi';

export type SavedCollectionId = 'all' | 'weekend' | 'skill-builders';

export type PerkId = 'priority-pass' | 'fee-discount' | 'radar-boost' | 'skill-spotlight';

export interface LaunchPerk {
  id: PerkId;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  cost: number;
  repeatable?: boolean;
}

export interface CityInfo {
  name: string;
  country: string;
  lat: number;
  lng: number;
}

export interface PrivacySettings {
  hideEmail: boolean;
  hidePhone: boolean;
  anonymousBrowsing: boolean;
}

export interface AccessibilitySettings {
  textSize: 'normal' | 'large' | 'xl';
  reducedMotion: boolean;
  highContrast: boolean;
}

export interface UserPreferences {
  eventTypes: EventType[];
  mode: ModePreference;
  cost: CostPreference;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  city: string;
  interests: InterestCategory[];
  skills: string[];
  preferences: UserPreferences;
  privacy: PrivacySettings;
  points: number;
  streakDays: number;
  unlockedBadges: string[];
  onboardingComplete: boolean;
  referralCode: string;
  lastCheckInDate?: string;
  redeemedPerks: PerkId[];
  priorityPassBalance: number;
}

export interface OrganiserInfo {
  id: string;
  name: string;
  verified: boolean;
  verificationStatus: 'verified' | 'pending';
  rating: number;
  pastEventsCount: number;
  bio: string;
  city: string;
}

export interface Opportunity {
  id: string;
  title: string;
  summary: string;
  description: string;
  category: InterestCategory;
  eventType: EventType;
  mode: EventMode;
  city: string;
  venue: string;
  lat: number;
  lng: number;
  dateISO: string;
  deadlineISO: string;
  postedAtISO: string;
  isFree: boolean;
  priceLabel: string;
  requiredSkills: string[];
  requirements: string[];
  learningTips: Record<string, string>;
  totalSpots: number;
  registeredCount: number;
  viewsCount: number;
  beginnerFriendly: boolean;
  trending?: boolean;
  organiser: OrganiserInfo;
  isUserCreated?: boolean;
}

export interface MatchBreakdown {
  interests: number; // max 40
  skills: number; // max 30
  city: number; // max 15
  preferences: number; // max 15
}

export interface OpportunityMatch {
  opportunity: Opportunity;
  score: number; // 0 - 100
  breakdown: MatchBreakdown;
  whyMatches: string;
  distanceKm: number | null;
  matchedSkills: string[];
  missingSkills: string[];
}

export interface RegistrationRecord {
  id: string;
  opportunityId: string;
  opportunityTitle: string;
  organiserId: string;
  registeredAtISO: string;
  sharedFields: {
    name: string;
    email: string | null;
    phone: string | null;
    city: string;
    skills: string[];
  };
  note?: string;
  priorityBoosted?: boolean;
  discountApplied?: boolean;
}

export interface NotificationItem {
  id: string;
  type: 'registration' | 'reminder' | 'match' | 'badge';
  title: string;
  body: string;
  timestampISO: string;
  read: boolean;
  opportunityId?: string;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  nameHi: string;
  description: string;
  descriptionHi: string;
  pointsRequired: number;
  iconName: 'Rocket' | 'Compass' | 'Sparkles' | 'Award' | 'CalendarCheck' | 'ShieldCheck';
}

export interface AppState {
  profile: UserProfile;
  savedIds: string[];
  savedCollections: Record<string, SavedCollectionId>;
  dismissedIds: string[];
  recentlyViewedIds: string[];
  compareIds: string[];
  registrations: RegistrationRecord[];
  customOpportunities: Opportunity[];
  notifications: NotificationItem[];
  reportedIds: string[];
  theme: 'dark' | 'light';
  language: LanguageCode;
  accessibility: AccessibilitySettings;
}
