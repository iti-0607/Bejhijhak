import {
  Mic,
  Presentation,
  Users,
  Briefcase,
  MessageCircle,
  PenLine,
} from 'lucide-react';

export const TRACK_ORDER = ['interview', 'presentation', 'gd', 'workplace', 'everyday', 'writing'];

export const LEVEL_META = {
  L1: {
    code: 'L1',
    title: 'Hesitant Beginner',
    hindiHint: 'Shuruat Karo',
    desc: 'Understand English well, pause or freeze when speaking aloud.',
    passScore: 55,
    badgeClass: 'bg-mango-soft text-amber-800 border-mango',
  },
  L2: {
    code: 'L2',
    title: 'Toota-Foota Speaker',
    hindiHint: 'Flow Banao',
    desc: 'Speak basic thoughts, lose flow or reach for fillers under pressure.',
    passScore: 65,
    badgeClass: 'bg-saffron-soft text-saffron-dark border-orange-300',
  },
  L3: {
    code: 'L3',
    title: 'Leadership Polish',
    hindiHint: 'Executive Voice',
    desc: 'Comfortable in English, want crisp executive clarity & zero hedging.',
    passScore: 75,
    badgeClass: 'bg-teal-soft text-teal-dark border-teal/40',
  },
};

export const TRACK_INFO = {
  interview: {
    key: 'interview',
    name: 'Interview Prep',
    shortName: 'Interviews',
    desc: 'HR rounds, behavioral intros, and dynamic AI follow-up questions.',
    floorMins: 10,
    fullMins: 15,
    category: 'speaking',
    icon: Mic,
    view: 'interview',
    color: 'saffron',
    bgSoft: 'bg-saffron-soft',
    borderAccent: 'border-orange-200',
    borderBottom: 'border-b-saffron',
    iconBox: 'bg-saffron text-white border-b-2 border-saffron-dark',
    barColor: 'bg-saffron',
    badgeText: 'text-saffron-dark',
    tag: 'Audio • 10–15m',
  },
  presentation: {
    key: 'presentation',
    name: 'Presentation Skills',
    shortName: 'Presentations',
    desc: 'Clean slide cards, smooth transitions, pacing checks & surprise Q&A.',
    floorMins: 7,
    fullMins: 12,
    category: 'speaking',
    icon: Presentation,
    view: 'presentation',
    color: 'mango',
    bgSoft: 'bg-mango-soft',
    borderAccent: 'border-amber-200',
    borderBottom: 'border-b-mango-dark',
    iconBox: 'bg-mango text-ink border-b-2 border-mango-dark',
    barColor: 'bg-mango',
    badgeText: 'text-amber-800',
    tag: 'Slides • 7–12m',
  },
  gd: {
    key: 'gd',
    name: 'Group Discussion',
    shortName: 'GD Arena',
    desc: 'AI peer debates via Bulbul voice + live peer slot lobby.',
    floorMins: 10,
    fullMins: 15,
    category: 'speaking',
    icon: Users,
    view: 'gd',
    color: 'teal',
    bgSoft: 'bg-teal-soft',
    borderAccent: 'border-teal/25',
    borderBottom: 'border-b-teal-dark',
    iconBox: 'bg-teal text-white border-b-2 border-teal-dark',
    barColor: 'bg-teal',
    badgeText: 'text-teal-dark',
    tag: 'Debate • 10–15m',
  },
  workplace: {
    key: 'workplace',
    name: 'Workplace Ready',
    shortName: 'Workplace',
    desc: 'Standups, corporate vocab upgrades, pushback & blocker escalation.',
    floorMins: 5,
    fullMins: 8,
    category: 'dialogue',
    icon: Briefcase,
    view: 'workplace',
    color: 'teal',
    bgSoft: 'bg-teal-soft',
    borderAccent: 'border-teal/25',
    borderBottom: 'border-b-teal',
    iconBox: 'bg-teal text-white border-b-2 border-teal-dark',
    barColor: 'bg-teal',
    badgeText: 'text-teal-dark',
    tag: 'Dialogue • 5–10m',
  },
  everyday: {
    key: 'everyday',
    name: 'Everyday English',
    shortName: 'Everyday',
    desc: 'Safe role-play with Friend, Family, or Colleague personas.',
    floorMins: 5,
    fullMins: 8,
    category: 'dialogue',
    icon: MessageCircle,
    view: 'everyday',
    color: 'saffron',
    bgSoft: 'bg-saffron-soft',
    borderAccent: 'border-orange-200',
    borderBottom: 'border-b-orange-400',
    iconBox: 'bg-orange-500 text-white border-b-2 border-orange-700',
    barColor: 'bg-orange-500',
    badgeText: 'text-orange-700',
    tag: 'Roleplay • 5–10m',
  },
  writing: {
    key: 'writing',
    name: 'Professional Writing',
    shortName: 'Writing',
    desc: 'Unaided emails, LinkedIn posts, hedging radar & tone rewrites.',
    floorMins: 5,
    fullMins: 10,
    category: 'writing',
    icon: PenLine,
    view: 'writing',
    color: 'ink',
    bgSoft: 'bg-sand/50',
    borderAccent: 'border-ink/15',
    borderBottom: 'border-b-ink',
    iconBox: 'bg-ink text-white border-b-2 border-black',
    barColor: 'bg-ink',
    badgeText: 'text-ink',
    tag: 'Drafts • 5–10m',
  },
};

export function normalizeLevel(level) {
  if (level === 'L1' || level === 'L2' || level === 'L3') return level;
  if (level === 'beginner') return 'L1';
  if (level === 'intermediate') return 'L2';
  if (level === 'confident') return 'L3';
  return 'L1';
}

export function getISTDateKey(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

export function formatShortDate(dateKey) {
  if (!dateKey) return '';
  const d = new Date(`${dateKey}T12:00:00+05:30`);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
