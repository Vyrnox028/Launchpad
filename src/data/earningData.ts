import {
  AdminRevenueState,
  AmbassadorApplication,
  CurrencyCode,
  OrganiserPlanTier,
  RewardStoreItem,
  WalletTransaction,
} from '../types/launchpad';

export const USD_PER_INR = 1 / 84;

export function formatCurrencyAmount(amountInr: number, currency: CurrencyCode = 'INR'): string {
  if (currency === 'USD') {
    const usd = Math.max(1, Math.round(amountInr * USD_PER_INR));
    return `$${usd.toLocaleString('en-US')}`;
  }
  return `₹${Math.round(amountInr).toLocaleString('en-IN')}`;
}

export function pointsToCurrencyInr(points: number): number {
  // 1 Launch Point = ₹2.5 reward equivalent
  return Math.round(points * 2.5);
}

export interface ProfileFrameMeta {
  id: string;
  name: string;
  ringClass: string;
  ringGradient: string;
}

export const PROFILE_FRAMES: ProfileFrameMeta[] = [
  {
    id: 'aurora-halo',
    name: 'Aurora Halo',
    ringClass: 'ring-2 ring-[#22D3EE] shadow-[0_0_20px_rgba(34,211,238,0.45)]',
    ringGradient: 'linear-gradient(135deg, #22D3EE, #7C3AED, #2DD4BF)',
  },
  {
    id: 'solar-crown',
    name: 'Solar Crown',
    ringClass: 'ring-2 ring-[#FACC15] shadow-[0_0_20px_rgba(250,204,21,0.45)]',
    ringGradient: 'linear-gradient(135deg, #FACC15, #F97316, #EC4899)',
  },
];

export const REWARD_STORE_ITEMS: RewardStoreItem[] = [
  {
    id: 'reward-theme-royal-gold',
    title: 'Royal Gold Theme Pack',
    subtitle: 'Sapphire navy canvas crowned with imperial gold accents, applied immediately.',
    category: 'theme',
    costPoints: 75,
    themeId: 'royal-gold',
    previewAccent: '#EAB308',
  },
  {
    id: 'reward-theme-cosmic-blaze',
    title: 'Cosmic Blaze Theme Pack',
    subtitle: 'Obsidian crimson palette with magma gold and ember glow.',
    category: 'theme',
    costPoints: 90,
    themeId: 'cosmic-blaze',
    previewAccent: '#E11D48',
  },
  {
    id: 'reward-frame-aurora-halo',
    title: 'Aurora Halo Avatar Frame',
    subtitle: 'Bioluminescent cyan & violet aura ring worn on your Profile & Portfolio.',
    category: 'frame',
    costPoints: 60,
    frameId: 'aurora-halo',
    previewAccent: '#22D3EE',
  },
  {
    id: 'reward-frame-solar-crown',
    title: 'Solar Crown Avatar Frame',
    subtitle: 'Molten gold & sunset frame signaling top-tier Launchpad earners.',
    category: 'frame',
    costPoints: 85,
    frameId: 'solar-crown',
    previewAccent: '#FACC15',
  },
  {
    id: 'reward-cert-innovator',
    title: 'Verified Launchpad Innovator Credential',
    subtitle: 'Official Launchpad verified credential minted straight to your Portfolio.',
    category: 'certificate',
    costPoints: 100,
    certificateTitle: 'Verified Launchpad Innovator Credential',
    previewAccent: '#2DD4BF',
  },
  {
    id: 'reward-cert-open-builder',
    title: 'Open Community Builder Distinction',
    subtitle: 'Verified honor certificate recognizing consistent civic & open-source sprints.',
    category: 'certificate',
    costPoints: 120,
    certificateTitle: 'Open Community Builder Distinction',
    previewAccent: '#7C3AED',
  },
  {
    id: 'reward-coupon-cloud',
    title: '₹2,000 Cloud Hosting Credits',
    subtitle: 'Partner voucher for deploying hackathon prototypes and side-projects.',
    category: 'coupon',
    costPoints: 110,
    partnerName: 'NebulaCloud India',
    couponCodePrefix: 'LPCLOUD',
    previewAccent: '#0EA5E9',
  },
  {
    id: 'reward-coupon-coffee',
    title: '₹400 Builder Cafe Voucher',
    subtitle: 'Partner café pass redeemable at partner coworking cafés across 8 cities.',
    category: 'coupon',
    costPoints: 50,
    partnerName: 'Third Wave Builder Collective',
    couponCodePrefix: 'LPBREW',
    previewAccent: '#F97316',
  },
];

export const INITIAL_WALLET_TRANSACTIONS: WalletTransaction[] = [
  {
    id: 'tx-seed-1',
    type: 'earn',
    category: 'attendance',
    title: 'Completed Design Systems & Micro-Interactions Lab',
    amountPoints: 50,
    timestampISO: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    meta: 'Verified attendance + certificate',
  },
  {
    id: 'tx-seed-2',
    type: 'earn',
    category: 'referral',
    title: 'Friend Joined: Riya Sharma (Pune)',
    amountPoints: 50,
    timestampISO: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    meta: 'Referral bonus',
  },
  {
    id: 'tx-seed-3',
    type: 'earn',
    category: 'referral',
    title: 'Friend Joined: Kabir Mehta (Bengaluru)',
    amountPoints: 50,
    timestampISO: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    meta: 'Referral bonus',
  },
  {
    id: 'tx-seed-4',
    type: 'earn',
    category: 'streak',
    title: '3-Day Launch Streak Milestone',
    amountPoints: 30,
    timestampISO: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    meta: 'Streak reward',
  },
  {
    id: 'tx-seed-5',
    type: 'spend',
    category: 'reward',
    title: 'Unlocked Super-Match Preview Pass',
    amountPoints: -15,
    timestampISO: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
    meta: 'Rewards redemption',
  },
];

export interface AmbassadorTierInfo {
  name: AmbassadorApplication['tier'];
  requirement: string;
  multiplier: string;
  accent: string;
  perks: string[];
}

export const AMBASSADOR_TIERS: AmbassadorTierInfo[] = [
  {
    name: 'Campus Envoy',
    requirement: '0–4 Campus Referrals',
    multiplier: '1.25x Points',
    accent: '#22D3EE',
    perks: [
      'Official Campus Envoy verified badge on Profile & Portfolio',
      '+75 Launch Points welcome bonus upon application',
      'Early access to city hackathon & workshop drops',
    ],
  },
  {
    name: 'City Captain',
    requirement: '5+ Referrals & 2 Co-Hosted Meetups',
    multiplier: '1.5x Points',
    accent: '#2DD4BF',
    perks: [
      'Host verified campus jams with free Organiser Pro tools',
      '₹4,000/month micro-event swag & refreshment stipend',
      'Featured spotlight on City Leaderboard & Newsletter',
    ],
  },
  {
    name: 'Regional Lead',
    requirement: '15+ Referrals & Flagship Event Lead',
    multiplier: '2.0x Points',
    accent: '#FACC15',
    perks: [
      'Quarterly paid fellowship retainer & partner mentorship',
      'Direct warm intros to partner founders & hiring collectives',
      'Priority speaker invites & complimentary summit passes',
    ],
  },
];

export const INITIAL_AMBASSADOR_APPLICATION: AmbassadorApplication = {
  status: 'not-applied',
  tier: 'Campus Envoy',
  collegeOrOrg: 'RV College of Engineering',
  city: 'Bengaluru',
  socialHandle: '@aarav_launches',
  motivation: '',
};

export interface OrganiserPricingPlan {
  id: OrganiserPlanTier;
  name: string;
  audience: string;
  monthlyPriceInr: number;
  highlight?: boolean;
  ctaLabel: string;
  limits: string[];
}

export const ORGANISER_PRICING_PLANS: OrganiserPricingPlan[] = [
  {
    id: 'free',
    name: 'Free Starter',
    audience: 'For student clubs & first-time meetup hosts',
    monthlyPriceInr: 0,
    ctaLabel: 'Current Free Plan',
    limits: [
      'Up to 3 active verified listings/month',
      'Privacy-by-design registration & QR tickets',
      'Basic applicant roster & CSV summary',
      'Community support via Inbox',
    ],
  },
  {
    id: 'pro',
    name: 'Organiser Pro',
    audience: 'For active collectives, hackathons & paid workshops',
    monthlyPriceInr: 1499,
    highlight: true,
    ctaLabel: 'Upgrade to Pro',
    limits: [
      'Unlimited listings + Verified Organiser priority badge',
      '7-day funnel LineChart & Top-Listing BarChart analytics',
      '1-click QR Check-In terminal + automated point rewards',
      'Promoted city feed boost (2x impressions)',
    ],
  },
  {
    id: 'institution',
    name: 'Institution & Campus',
    audience: 'For universities, incubators & national foundations',
    monthlyPriceInr: 6999,
    ctaLabel: 'Upgrade to Institution',
    limits: [
      'Multi-chapter team seats & shared applicant vault',
      'Custom verified certificate issuer branding',
      'Dedicated sponsored challenges & bounty payouts',
      'Priority onboarding & quarterly impact reporting',
    ],
  },
];

export const INITIAL_ADMIN_REVENUE: AdminRevenueState = {
  monthlySeries: [
    { month: 'Jul', subscriptions: 82000, promoted: 31000, verification: 14000, commission: 19000, total: 146000 },
    { month: 'Aug', subscriptions: 94000, promoted: 36500, verification: 16500, commission: 22400, total: 169400 },
    { month: 'Sep', subscriptions: 108000, promoted: 44000, verification: 19000, commission: 26800, total: 197800 },
    { month: 'Oct', subscriptions: 124500, promoted: 51200, verification: 21500, commission: 31900, total: 229100 },
    { month: 'Nov', subscriptions: 141000, promoted: 58900, verification: 24000, commission: 36400, total: 260300 },
    { month: 'Dec', subscriptions: 162400, promoted: 67500, verification: 27500, commission: 41200, total: 298600 },
  ],
  plans: [
    {
      id: 'free',
      name: 'Free Starter',
      tagline: 'Community & student clubs',
      priceInr: 0,
      features: ['Up to 3 listings/mo', 'Privacy-first QR passes', 'Standard verification queue'],
      subscribers: 842,
    },
    {
      id: 'pro',
      name: 'Pro Organiser',
      tagline: 'Growing collectives & accelerators',
      priceInr: 1499,
      features: ['Unlimited listings', '7-day analytics & exports', 'Priority verification & 2x boost'],
      subscribers: 164,
    },
    {
      id: 'institution',
      name: 'Institution',
      tagline: 'Universities & ecosystem partners',
      priceInr: 6999,
      features: ['Multi-team chapters', 'Sponsored challenges', 'Custom certificate branding'],
      subscribers: 29,
    },
  ],
  promotions: [
    {
      id: 'promo-1',
      title: 'Aurora Builders AI Hackathon — Featured Banner',
      organiserName: 'Bengaluru Civic Tech Collective',
      kind: 'featured-listing',
      priceInr: 4500,
      scheduledDate: '2026-12-14',
      status: 'approved',
    },
    {
      id: 'promo-2',
      title: 'Setu Fintech Design Sprint Challenge',
      organiserName: 'Setu Open Product Labs',
      kind: 'sponsored-challenge',
      priceInr: 12000,
      scheduledDate: '2026-12-18',
      status: 'pending',
    },
    {
      id: 'promo-3',
      title: 'Urja Clean-Tech Research Boost',
      organiserName: 'Urja Climate Lab',
      kind: 'featured-listing',
      priceInr: 3200,
      scheduledDate: '2026-12-20',
      status: 'pending',
    },
    {
      id: 'promo-4',
      title: 'Raga & Resonance National Audio Challenge',
      organiserName: 'Raga & Resonance Lab',
      kind: 'sponsored-challenge',
      priceInr: 8500,
      scheduledDate: '2026-12-22',
      status: 'approved',
    },
  ],
  payouts: [
    {
      id: 'pay-1',
      recipientName: 'Ananya Verma',
      recipientType: 'user',
      reason: 'Frontend Micro-App UI Bounty (#LP-BNT-04)',
      amountInr: 12500,
      status: 'pending',
      requestedAtISO: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
    },
    {
      id: 'pay-2',
      recipientName: 'PixelCraft Guild India',
      recipientType: 'organiser',
      reason: 'Paid Workshop Ticket Settlement (Dec Batch)',
      amountInr: 18400,
      status: 'pending',
      requestedAtISO: new Date(Date.now() - 18 * 3600 * 1000).toISOString(),
    },
    {
      id: 'pay-3',
      recipientName: 'Rohan Das',
      recipientType: 'user',
      reason: 'Accessibility Audit Micro-Gig Completion',
      amountInr: 8000,
      status: 'approved',
      requestedAtISO: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'pay-4',
      recipientName: 'Delhi Lens & Cut',
      recipientType: 'organiser',
      reason: 'Workshop Ticketing Payout (Nov Batch)',
      amountInr: 14200,
      status: 'approved',
      requestedAtISO: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
    },
    {
      id: 'pay-5',
      recipientName: 'Karan Malhotra',
      recipientType: 'user',
      reason: 'Unverified Bounty Claim Duplicate',
      amountInr: 5000,
      status: 'rejected',
      requestedAtISO: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
    },
  ],
  rewardsFulfillmentCostInr: 28450,
};
