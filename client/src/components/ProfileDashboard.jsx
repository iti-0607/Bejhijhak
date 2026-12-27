import { useEffect, useState } from 'react';
import {
  Flame,
  Calendar,
  Award,
  MessageSquareWarning,
  ArrowRight,
  Sparkles,
  Mic,
  Presentation,
  Users,
  Briefcase,
  MessageCircle,
  PenLine,
} from 'lucide-react';
import { fetchDashboard } from '../services/api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const MOTIVATION_LINES = [
  'You already know English. Today is just about speaking without hesitation.',
  'A calm one-second pause sounds more confident than any filler word.',
  'Clarity beats complex vocabulary in every single interview.',
  'Small daily reps build a voice people listen to.',
  'Stop apologizing for taking up space—lead with your main point.',
  'Confidence is not perfection; it is finishing your sentence steadily.',
  'Every time you practice aloud, jhijhak gets a little quieter.',
  'Speak to be understood, not to impress with big words.',
  'Your ideas are already strong. Let your delivery match them.',
  'Show up for 10 minutes today—your future self will thank you.',
];

const TRACK_META = [
  {
    key: 'interview',
    title: 'Interview Practice',
    desc: 'General & HR audio rounds with filler tracking and refined answers.',
    icon: Mic,
    action: 'hr_interview',
    badge: 'Live Audio',
    accent: 'bg-[#E76F51] text-white',
  },
  {
    key: 'presentation',
    title: 'Presentation Skills',
    desc: 'Open strong, structure points cleanly, and close with authority.',
    icon: Presentation,
    action: 'speaking',
    badge: 'Coming Soon',
    accent: 'bg-[#F4A261] text-[#1B1D2A]',
  },
  {
    key: 'gd',
    title: 'Group Discussion',
    desc: 'Enter discussions smoothly, agree or disagree politely, and hold the floor.',
    icon: Users,
    action: 'leader',
    badge: 'Coming Soon',
    accent: 'bg-[#0F766E] text-white',
  },
  {
    key: 'workplace',
    title: 'Workplace Communication',
    desc: 'Crisp updates for managers, teammates, and client calls.',
    icon: Briefcase,
    action: 'writing',
    badge: 'Active',
    accent: 'bg-[#2A9D8F] text-white',
  },
  {
    key: 'everyday',
    title: 'Everyday English',
    desc: 'Natural, hesitation-free conversations with peers and mentors.',
    icon: MessageCircle,
    action: 'speaking',
    badge: 'Active',
    accent: 'bg-[#E9C46A] text-[#1B1D2A]',
  },
  {
    key: 'writing',
    title: 'Professional Writing',
    desc: 'Remove hedging phrases and keep your own voice in emails and messages.',
    icon: PenLine,
    action: 'writing',
    badge: 'Active',
    accent: 'bg-[#1B1D2A] text-white',
  },
];

function getCellColor(count) {
  if (!count) return 'bg-[#EDE6DA]';
  if (count === 1) return 'bg-[#9ED5CE]';
  if (count === 2) return 'bg-[#3BA99C]';
  if (count === 3) return 'bg-[#F4A261]';
  return 'bg-[#E76F51]';
}

export default function ProfileDashboard({ user, roadmap, onStartInterview, onOpenPractice }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  
  const [dailyQuote] = useState(
    () => MOTIVATION_LINES[Math.floor(Math.random() * MOTIVATION_LINES.length)]
  );

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const today = new Date();
  const days = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push({ key, date: d, count: data?.heatmap?.[key] || 0 });
  }

  const weeks = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  if (loading) {
    return (
      <div className="p-10 text-center font-['Nunito'] text-[#1B1D2A]/70 font-bold">
        Loading your confidence dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-['Nunito']">
      {/* Rotating Motivation Line */}
      <div className="flex items-center gap-3 bg-[#FFF3D6] border-2 border-[#E9C46A] rounded-2xl px-5 py-3.5 text-[#1B1D2A]">
        <Sparkles className="w-5 h-5 text-[#D97706] shrink-0" />
        <p className="text-sm font-bold">{dailyQuote}</p>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-3xl p-6 shadow-[4px_4px_0_#1B1D2A]">
        <div>
          <h1 className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A]">
            Welcome back, {user?.name?.split(' ')[0] || 'Learner'}
          </h1>
          <p className="text-[#1B1D2A]/70 mt-1 font-semibold">
            Current Level: <span className="font-extrabold text-[#0F766E]">{data?.latestLevel || 'B1'}</span> ·
            Consistent daily speaking builds real confidence.
          </p>
        </div>
        <button
          onClick={onStartInterview}
          className="px-6 py-3 rounded-xl bg-[#E76F51] text-white font-['Fredoka'] font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#1B1D2A] transition flex items-center gap-2 self-start cursor-pointer"
        >
          Start Live HR Round <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-xs text-[#1B1D2A]/70 font-extrabold uppercase">
            <Flame className="w-4 h-4 text-[#E76F51]" /> Current Streak
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.currentStreak || 0} {data?.currentStreak === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-xs text-[#1B1D2A]/70 font-extrabold uppercase">
            <Calendar className="w-4 h-4 text-[#0F766E]" /> Active Days
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.totalActiveDays || 0}
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-xs text-[#1B1D2A]/70 font-extrabold uppercase">
            <Award className="w-4 h-4 text-[#D97706]" /> Avg Confidence
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.avgConfidence || 0}%
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-xs text-[#1B1D2A]/70 font-extrabold uppercase">
            <MessageSquareWarning className="w-4 h-4 text-[#E76F51]" /> Fillers Tracked
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.totalFillers || 0}
          </div>
        </div>
      </div>

      {/* LeetCode-style Activity Heatmap */}
      <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-3xl p-6 shadow-[4px_4px_0_#1B1D2A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="font-['Fredoka'] text-lg font-bold text-[#1B1D2A]">
            {data?.totalSessions || 0} practice sessions in the past year
          </div>
          <div className="text-sm text-[#1B1D2A]/70 font-semibold">
            Active days: <strong>{data?.totalActiveDays || 0}</strong> · Max streak:{' '}
            <strong>{data?.maxStreak || 0}</strong>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-flex gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.key}
                    title={`${day.key}: ${day.count} session${day.count === 1 ? '' : 's'}`}
                    className={`w-3 h-3 rounded-[3px] ${getCellColor(day.count)}`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-[#1B1D2A]/60 mt-2 px-1">
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>
        </div>
      </div>

      {/* All Tracks Overview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-['Fredoka'] text-2xl font-bold text-[#1B1D2A]">All Tracks</h2>
          <span className="text-xs font-bold text-[#1B1D2A]/60">Pick any track to practice</span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {TRACK_META.map((track) => {
            const Icon = track.icon;
            const share = roadmap?.[track.key];
            return (
              <button
                key={track.key}
                onClick={() =>
                  track.action === 'hr_interview'
                    ? onStartInterview()
                    : onOpenPractice(track.action)
                }
                className="text-left bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-5 shadow-[3px_3px_0_#1B1D2A] hover:-translate-y-0.5 transition cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl border-2 border-[#1B1D2A] flex items-center justify-center ${track.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#EDE6DA] text-[#1B1D2A]">
                      {share ? `${share}% focus` : track.badge}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-['Fredoka'] text-lg font-bold text-[#1B1D2A]">
                      {track.title}
                    </h3>
                    <p className="text-xs font-semibold text-[#1B1D2A]/70 mt-1">
                      {track.desc}
                    </p>
                  </div>
                </div>
                <div className="text-xs font-extrabold text-[#0F766E] flex items-center gap-1">
                  Open track <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}