import {
  ChallengeItem,
  CollectionBoard,
  CommunityGroup,
  InboxThread,
  InterestCategory,
} from '../types/launchpad';

export const INITIAL_COLLECTION_BOARDS: CollectionBoard[] = [
  {
    id: 'board-hackathons',
    name: 'Hackathons 2027',
    description: 'High-priority product sprints & team-building jams',
    accent: '#7C3AED',
    opportunityIds: ['opp-blr-ai-hack'],
    createdAtISO: new Date(Date.now() - 5 * 86400 * 1000).toISOString(),
  },
  {
    id: 'board-weekend',
    name: 'Weekend Skill Builders',
    description: 'Short workshops to level up Figma & React craft',
    accent: '#0EA5E9',
    opportunityIds: ['opp-blr-figma-systems'],
    createdAtISO: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  },
];

export const INITIAL_COMMUNITIES: CommunityGroup[] = [
  {
    id: 'comm-blr-builders',
    name: 'Bengaluru Indie Builders & AI Makers',
    category: 'Tech',
    description: 'Weekly build sprints, open-source demos, and hackathon teammate matching without spam.',
    memberCount: 1420,
    joined: true,
    pinnedAnnouncement: 'Demo Day signups close Friday 6 PM. Keep pitches under 3 minutes with live prototypes!',
    posts: [
      {
        id: 'post-1',
        author: 'Riya Sharma',
        role: 'Design Systems Lead',
        content: 'Looking for 1 React/TypeScript teammate for Aurora Builders AI Hackathon this Saturday. Have Figma prototype ready!',
        timestampLabel: '2h ago',
        likes: 18,
      },
      {
        id: 'post-2',
        author: 'Kabir Mehta',
        role: 'ML Engineer',
        content: 'Shared a quick starter repo on structured JSON prompting for newcomers joining the beginner track.',
        timestampLabel: '5h ago',
        likes: 27,
      },
    ],
  },
  {
    id: 'comm-design-craft',
    name: 'Interaction & Motion Design Guild',
    category: 'Design',
    description: 'Portfolio critiques, Figma variable clinics, and accessibility-first UI craft across India.',
    memberCount: 890,
    joined: false,
    pinnedAnnouncement: 'Share your micro-interaction experiments in the Sunday critique thread for peer feedback.',
    posts: [
      {
        id: 'post-3',
        author: 'Meera Nair',
        role: 'Product Designer',
        content: 'Just wrapped the Koramangala Design Systems pre-read—spring curves make mobile sheets feel twice as responsive.',
        timestampLabel: '1d ago',
        likes: 34,
      },
    ],
  },
  {
    id: 'comm-civic-volunteers',
    name: 'Civic Impact & Urban Sustainability',
    category: 'Volunteering',
    description: 'Coordinate weekend tree-mapping, lake cleanups, and youth STEM mentoring sessions.',
    memberCount: 1150,
    joined: false,
    pinnedAnnouncement: 'All weekend volunteering drives provide verified community hour certificates automatically.',
    posts: [
      {
        id: 'post-4',
        author: 'Vikram Rao',
        role: 'City Coordinator',
        content: '42 volunteers already confirmed for Sunday morning biodiversity walk. Gloves and hydration provided!',
        timestampLabel: '6h ago',
        likes: 41,
      },
    ],
  },
  {
    id: 'comm-sound-makers',
    name: 'Indie Sound, Synths & Creators',
    category: 'Music',
    description: 'Electronic jams, field recording walks, and live Web Audio / DAW synthesis tips.',
    memberCount: 530,
    joined: false,
    pinnedAnnouncement: 'Open listening circle in Bandra Loft welcomes first-time live performers.',
    posts: [
      {
        id: 'post-5',
        author: 'Zoya Khan',
        role: 'Sound Designer',
        content: 'Anyone bringing pocket synths or iPad rigs to the Friday beatmaking jam?',
        timestampLabel: '12h ago',
        likes: 15,
      },
    ],
  },
];

export const INITIAL_INBOX_THREADS: InboxThread[] = [
  {
    id: 'thread-1',
    organiserId: 'org-indie-blr',
    organiserName: 'Bengaluru Civic Tech Collective',
    opportunityTitle: 'Aurora Builders AI Hackathon',
    unreadCount: 1,
    messages: [
      {
        id: 'm-1',
        sender: 'organiser',
        text: 'Welcome to Launchpad! Feel free to ask anything about team formation, beginner tracks, or hardware credits before Saturday.',
        timestampISO: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'thread-2',
    organiserId: 'org-craft-guild',
    organiserName: 'PixelCraft Guild India',
    opportunityTitle: 'Design Systems & Micro-Interactions Lab',
    unreadCount: 0,
    messages: [
      {
        id: 'm-2',
        sender: 'organiser',
        text: 'Starter Figma library link will be unlocked 24 hours before the session. Only your chosen display name is visible on check-in.',
        timestampISO: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
      },
    ],
  },
];

export const INITIAL_CHALLENGES: ChallengeItem[] = [
  {
    id: 'chal-explorer',
    title: 'Weekend Scout',
    description: 'Save 3 verified opportunities to your collections',
    rewardPoints: 35,
    progress: 1,
    target: 3,
    claimed: false,
  },
  {
    id: 'chal-sound',
    title: 'Audio Explorer',
    description: 'Customize your theme or test a sound pack in Settings',
    rewardPoints: 25,
    progress: 0,
    target: 1,
    claimed: false,
  },
  {
    id: 'chal-commit',
    title: 'First Liftoff RSVP',
    description: 'Register for 1 verified opportunity with privacy preview',
    rewardPoints: 50,
    progress: 0,
    target: 1,
    claimed: false,
  },
];

export interface LeaderboardMember {
  rank: number;
  name: string;
  city: string;
  topInterest: InterestCategory;
  points: number;
  streakDays: number;
  badgesCount: number;
  isCurrentUser?: boolean;
}

export const MOCK_LEADERBOARD: LeaderboardMember[] = [
  { rank: 1, name: 'Ananya Verma', city: 'Bengaluru', topInterest: 'Tech', points: 640, streakDays: 19, badgesCount: 5 },
  { rank: 2, name: 'Devansh Kulkarni', city: 'Pune', topInterest: 'Design', points: 525, streakDays: 14, badgesCount: 5 },
  { rank: 3, name: 'Niharika Sen', city: 'Mumbai', topInterest: 'Entrepreneurship', points: 460, streakDays: 11, badgesCount: 4 },
  { rank: 4, name: 'Siddharth Iyer', city: 'Chennai', topInterest: 'Science', points: 390, streakDays: 9, badgesCount: 4 },
  { rank: 5, name: 'Tara Bhatia', city: 'Delhi NCR', topInterest: 'Volunteering', points: 310, streakDays: 7, badgesCount: 3 },
  { rank: 6, name: 'Rohan Das', city: 'Hyderabad', topInterest: 'Gaming', points: 245, streakDays: 5, badgesCount: 3 },
];

export interface LearningResource {
  id: string;
  title: string;
  skill: string;
  category: InterestCategory;
  duration: string;
  level: 'Beginner' | 'Intermediate';
  summary: string;
  takeaways: string[];
}

export const LEARNING_RESOURCES: LearningResource[] = [
  {
    id: 'res-figma',
    title: 'Figma Variables & Interactive Variants in 25 Minutes',
    skill: 'Figma',
    category: 'Design',
    duration: '25 min',
    level: 'Beginner',
    summary: 'Master multi-theme tokens, auto-layout grids, and interactive prototype states before your next design sprint.',
    takeaways: ['Token naming conventions', 'Responsive component constraints', 'Micro-interaction prototyping'],
  },
  {
    id: 'res-prompt',
    title: 'Structured JSON Prompting & Tool Calling',
    skill: 'Prompt Engineering',
    category: 'Tech',
    duration: '20 min',
    level: 'Beginner',
    summary: 'Design deterministic schemas and system instructions for reliable hackathon AI prototypes.',
    takeaways: ['Schema validation patterns', 'Latency-aware thinking budgets', 'Graceful fallback handling'],
  },
  {
    id: 'res-python',
    title: 'FastAPI Rapid Prototype Endpoints',
    skill: 'Python',
    category: 'Tech',
    duration: '35 min',
    level: 'Intermediate',
    summary: 'Spin up typed REST APIs with automatic OpenAPI docs in under 15 minutes during 48-hour sprints.',
    takeaways: ['Pydantic request schemas', 'Async route handlers', 'CORS & streaming basics'],
  },
  {
    id: 'res-pitch',
    title: '3-Minute Demo Day Storytelling Blueprint',
    skill: 'Pitching',
    category: 'Entrepreneurship',
    duration: '15 min',
    level: 'Beginner',
    summary: 'Structure problem, live demo, traction, and privacy stance cleanly for judges and angel mentors.',
    takeaways: ['Opening hook under 15 seconds', 'Live prototype choreography', 'Q&A defense framework'],
  },
  {
    id: 'res-motion',
    title: 'Spring Physics for Tactile UI Transitions',
    skill: 'Motion Graphics',
    category: 'Design',
    duration: '30 min',
    level: 'Intermediate',
    summary: 'Dial in stiffness, damping, and compositor-only transforms that feel snappy at 60fps.',
    takeaways: ['Transform & opacity budget', 'Shared element transitions', 'Reduced-motion parity'],
  },
  {
    id: 'res-sustainability',
    title: 'Community Field Mapping & Impact Reporting',
    skill: 'Sustainability',
    category: 'Volunteering',
    duration: '20 min',
    level: 'Beginner',
    summary: 'Collect open civic environmental observations accurately with privacy-respecting checklists.',
    takeaways: ['GPS coordinate hygiene', 'Team safety protocols', 'Post-event impact logs'],
  },
];

export const HELP_FAQS: { q: string; a: string; category: string }[] = [
  {
    category: 'Privacy',
    q: 'What personal details do organisers see when I register?',
    a: 'Only the fields you explicitly approve on the registration consent screen. By default, Launchpad keeps your email and phone hidden unless you toggle them on for day-of coordination.',
  },
  {
    category: 'Matching',
    q: 'How is my match percentage calculated?',
    a: 'Every match score is 100% transparent: Interests (40 pts), Skills overlap (30 pts), City proximity (15 pts), and Event mode/cost preferences (15 pts). Tap "Why this matches you" on any card to inspect the breakdown.',
  },
  {
    category: 'Sound',
    q: 'Why does Launchpad play musical notes as I click around?',
    a: 'Launchpad 2.0 includes a built-in Web Audio pentatonic synthesizer tuned so rapid interactions form pleasing melodies. You can mute anytime with M, switch to Minimal/Silent, or customize tones in Settings > Sound Lab.',
  },
  {
    category: 'Organisers',
    q: 'How are organisers verified on Launchpad?',
    a: 'Every verified organiser completes domain/identity verification, maintains a 4.5+ safety rating, and signs our Zero-Spam Pledge prohibiting resale of attendee details.',
  },
  {
    category: 'Data',
    q: 'Where is my profile and saved data stored?',
    a: 'Your preferences, saved boards, collections, and tickets are saved locally in your browser storage, and you can export or wipe your JSON snapshot anytime in Settings > Privacy & Security.',
  },
];

export const LANDING_TESTIMONIALS = [
  {
    name: 'Kavya Deshmukh',
    role: 'Product Designer · Pune',
    quote: 'I stopped scrolling through 15 group chats every week. Launchpad surfaced two Figma workshops 3 km away and never leaked my phone number.',
  },
  {
    name: 'Arjun Subramanian',
    role: 'CS Student · Chennai',
    quote: 'The skill-gap checklist showed I was just one FastAPI guide away from qualifying for a civic tech hackathon. Ended up placing runner-up!',
  },
  {
    name: 'Nadia Fernandez',
    role: 'Community Lead · Bengaluru',
    quote: 'Organiser Studio gives us clear attendance forecasts while respecting attendee privacy—participants only share what they want.',
  },
];

export const LAUNCHPAD_CHANGELOG = [
  {
    version: '2.0.0',
    date: 'December 2026',
    highlights: [
      'Aurora Launch 2.0: 6 full themes, live accent customizer, 4 card styles, corner roundness, and animated cover art',
      'Web Audio Sound Engine & Sound Lab: C pentatonic combo melodies, 7 sound packs, spatial stereo panning, and Space-Lofi loop',
      'Searchable 10-section Settings workspace with live theme reveal, Import/Export, and 7 regional languages',
      'New pages: Calendar (drag reminders), My Events QR tickets, Collections boards, Communities, Organisers Directory, Leaderboard, Inbox, Compare (up to 4), Resources, Help & Command Palette (Cmd+K)',
      'Full 3-2-1 Rocket Liftoff sequence on onboarding completion + What’s New showcase',
    ],
  },
  {
    version: '1.2.0',
    date: 'November 2026',
    highlights: [
      'Mission Control Home dashboard with Launch Points Perks Vault & Priority Registration Passes',
      'Launch Copilot powered by Gemini for plain-language opportunity discovery',
      'Leaflet OpenStreetMap interactive cluster map and Skill-Gap roadmap',
    ],
  },
];
