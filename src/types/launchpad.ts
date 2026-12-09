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
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

export type LanguageCode = 'en' | 'hi' | 'mr' | 'ta' | 'bn' | 'es' | 'fr';

export type SavedCollectionId = 'all' | 'weekend' | 'skill-builders';

export type PerkId = 'priority-pass' | 'fee-discount' | 'radar-boost' | 'skill-spotlight';

export type ThemeId =
  | 'midnight-aurora'
  | 'obsidian-pro'
  | 'arctic-light'
  | 'cosmic'
  | 'emerald-matrix'
  | 'sunset-studio'
  | 'cosmic-blaze'
  | 'cyber-neon'
  | 'royal-gold'
  | 'ocean-abyss'
  | 'aurora-night'
  | 'solar-flare'
  | 'ocean-drift'
  | 'sakura-dusk'
  | 'neon-grid'
  | 'daybreak-light'
  | 'system'
  | 'auto';

export type ResolvedThemeId =
  | 'midnight-aurora'
  | 'obsidian-pro'
  | 'arctic-light'
  | 'cosmic'
  | 'emerald-matrix'
  | 'sunset-studio'
  | 'cosmic-blaze'
  | 'cyber-neon'
  | 'royal-gold'
  | 'ocean-abyss'
  | 'aurora-night'
  | 'solar-flare'
  | 'ocean-drift'
  | 'sakura-dusk'
  | 'neon-grid'
  | 'daybreak-light';

export type ThemeIntensity = 'refined' | 'bold';

export type CardStyle = 'glass' | 'solid' | 'outlined' | 'neumorphic';
export type CornerRoundness = 'sharp' | 'default' | 'pill';
export type FontChoice = 'Outfit' | 'Sora' | 'Inter' | 'Poppins' | 'Space Grotesk';
export type DensityMode = 'comfortable' | 'compact';
export type MotionLevel = 'full' | 'reduced' | 'off';
export type PageTransitionStyle = 'fade' | 'slide' | 'zoom' | 'warp';
export type CardHoverStyle = 'tilt' | 'lift' | 'glow' | 'subtle';

export type SoundPackId =
  | 'crystal'
  | 'marimba'
  | 'arcade'
  | 'scifi'
  | 'bubble'
  | 'minimal'
  | 'silent';

export type UserRole = 'user' | 'organiser' | 'admin';

export type UserRank =
  | 'Rookie'
  | 'Apprentice'
  | 'Cadet'
  | 'Explorer'
  | 'Pathfinder'
  | 'Navigator'
  | 'Pilot'
  | 'Commander'
  | 'Captain'
  | 'Admiral'
  | 'Legend'
  | 'Cosmic Icon';

export type ActivePage =
  | 'home'
  | 'explore'
  | 'calendar'
  | 'teams'
  | 'my-events'
  | 'collections'
  | 'saved'
  | 'communities'
  | 'organisers'
  | 'leaderboard'
  | 'inbox'
  | 'compare'
  | 'resources'
  | 'admin'
  | 'help'
  | 'feedback'
  | 'legal'
  | 'profile'
  | 'organiser'
  | 'settings'
  | 'not-found';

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
  profileVisibility: 'everyone' | 'organisers-only' | 'private';
  defaultShareEmail: boolean;
  defaultSharePhone: boolean;
  defaultShareSkills: boolean;
}

export interface AccessibilitySettings {
  textSize: 'normal' | 'large' | 'xl';
  textScalePx: number;
  reducedMotion: boolean;
  highContrast: boolean;
  dyslexiaFont: boolean;
  largerTapTargets: boolean;
  screenReaderHints: boolean;
  colorBlindPalette: boolean;
  focusStyle: 'glow' | 'high-visibility' | 'minimal';
}

export interface AppearanceSettings {
  theme: ThemeId;
  accentColor: string;
  intensity: ThemeIntensity;
  cardStyle: CardStyle;
  roundness: number; // 4 to 28 px
  cornerRoundness?: CornerRoundness;
  fontChoice: FontChoice;
  density: DensityMode;
  showStars: boolean;
  showAurora: boolean;
  showGrain: boolean;
  showParallax: boolean;
  rocketCursorTrail: boolean;
}

export interface SoundSettings {
  masterVolume: number; // 0 to 1 (default 0.4)
  muted: boolean;
  pack: SoundPackId;
  uiClicks: boolean;
  successChimes: boolean;
  notificationSounds: boolean;
  ambientMusic: boolean;
  ambientVolume: number; // 0 to 1
  rocketLaunchSound: boolean;
  haptics: boolean;
  reduceSounds: boolean;
  timeOfDayTone: boolean;
  reverbAmount: number; // 0 to 1
  keyShift: number; // -6 to +6 semitones
  pitchVariation: number; // 0 to 24 cents
  brightness: number; // 0.3 to 1.5
}

export interface AnimationSettings {
  motionLevel: MotionLevel;
  speed: number; // 0.5 to 1.75
  confetti: boolean;
  pageTransition: PageTransitionStyle;
  cardHover: CardHoverStyle;
}

export interface NotificationPrefs {
  newMatches: boolean;
  closingSoon: boolean;
  eventReminders: boolean;
  organiserMessages: boolean;
  weeklyDigest: boolean;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
  reminderLeadTime: '1h' | '1d' | '3d';
}

export interface DiscoverySettings {
  radiusKm: number;
  difficulty: DifficultyLevel | 'any';
  preferredDays: 'weekdays' | 'weekends' | 'any';
  preferredTime: 'morning' | 'afternoon' | 'evening' | 'any';
  listingLanguage: 'all' | 'en' | 'hi';
}

export interface RegionSettings {
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'ISO';
  timeFormat: '12h' | '24h';
  distanceUnit: 'km' | 'mi';
}

export interface AllSettings {
  appearance: AppearanceSettings;
  sound: SoundSettings;
  animations: AnimationSettings;
  notificationPrefs: NotificationPrefs;
  discovery: DiscoverySettings;
  region: RegionSettings;
  accessibility: AccessibilitySettings;
}

export interface UserPreferences {
  eventTypes: EventType[];
  mode: ModePreference;
  cost: CostPreference;
}

export interface SocialLinks {
  github?: string;
  linkedin?: string;
  portfolio?: string;
  twitter?: string;
}

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
  avatarId: string;
  customAvatarDataUrl?: string;
  bannerGradient?: string;
  socialLinks: SocialLinks;
  interests: InterestCategory[];
  interestStrength: Partial<Record<InterestCategory, number>>;
  skills: string[];
  skillProficiency: Record<string, number>;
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
  role?: UserRole;
  rank?: UserRank;
  targetRole?: string;
  availability?: 'full-time' | 'part-time' | 'weekends' | 'flexible';
  teamId?: string;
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
  website?: string;
  responseTime?: string;
}

export interface OpportunityAgendaItem {
  time: string;
  title: string;
  detail: string;
}

export interface OpportunitySpeaker {
  name: string;
  role: string;
  org: string;
  initials: string;
}

export interface OpportunityReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  dateLabel: string;
}

export interface OpportunityFaq {
  q: string;
  a: string;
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
  priceAmount?: number;
  priceLabel: string;
  requiredSkills: string[];
  requirements: string[];
  learningTips: Record<string, string>;
  totalSpots: number;
  registeredCount: number;
  viewsCount: number;
  beginnerFriendly: boolean;
  difficulty?: DifficultyLevel;
  durationHours?: number;
  teamFormat?: 'solo' | 'team' | 'both';
  certificateOffered?: boolean;
  tags?: string[];
  trending?: boolean;
  organiser: OrganiserInfo;
  isUserCreated?: boolean;
  agenda?: OpportunityAgendaItem[];
  speakers?: OpportunitySpeaker[];
  reviews?: OpportunityReview[];
  faqs?: OpportunityFaq[];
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
  ticketCode?: string;
  opportunityId: string;
  opportunityTitle: string;
  organiserId: string;
  registeredAtISO: string;
  status?: 'upcoming' | 'past' | 'cancelled';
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
  type: 'registration' | 'reminder' | 'match' | 'badge' | 'message';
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

export interface CollectionBoard {
  id: string;
  name: string;
  description: string;
  accent: string;
  opportunityIds: string[];
  createdAtISO: string;
}

export interface CommunityPost {
  id: string;
  author: string;
  role: string;
  content: string;
  timestampLabel: string;
  likes: number;
  liked?: boolean;
}

export interface CommunityGroup {
  id: string;
  name: string;
  category: InterestCategory;
  description: string;
  memberCount: number;
  joined: boolean;
  pinnedAnnouncement: string;
  posts: CommunityPost[];
}

export interface InboxMessage {
  id: string;
  sender: 'user' | 'organiser';
  text: string;
  timestampISO: string;
}

export interface InboxThread {
  id: string;
  organiserId: string;
  organiserName: string;
  opportunityTitle: string;
  unreadCount: number;
  messages: InboxMessage[];
}

export interface ChallengeItem {
  id: string;
  title: string;
  description: string;
  rewardPoints: number;
  progress: number;
  target: number;
  claimed: boolean;
}

export interface SavedFilterPreset {
  id: string;
  name: string;
  city: string;
  interest: InterestCategory | 'All';
  eventType: EventType | 'All';
  freeOnly: boolean;
  weekendOnly: boolean;
  difficulty: DifficultyLevel | 'any';
}

export interface FeedbackSubmission {
  id: string;
  rating: number;
  category: string;
  message: string;
  screenshotName?: string;
  createdAtISO: string;
}

export interface AppState {
  profile: UserProfile;
  settings: AllSettings;
  savedIds: string[];
  savedCollections: Record<string, SavedCollectionId>;
  collectionBoards: CollectionBoard[];
  calendarReminders: Record<string, string>; // opportunityId -> ISO date string
  dismissedIds: string[];
  recentlyViewedIds: string[];
  compareIds: string[];
  registrations: RegistrationRecord[];
  customOpportunities: Opportunity[];
  notifications: NotificationItem[];
  reportedIds: string[];
  followedOrganiserIds: string[];
  communities: CommunityGroup[];
  inboxThreads: InboxThread[];
  challenges: ChallengeItem[];
  filterPresets: SavedFilterPreset[];
  feedbackSubmissions: FeedbackSubmission[];
  whatsNewDismissed: boolean;
  theme: 'dark' | 'light';
  language: LanguageCode;
  accessibility: AccessibilitySettings;
}
