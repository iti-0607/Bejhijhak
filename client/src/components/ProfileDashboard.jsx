import { useEffect, useState } from 'react';
import { Flame, Calendar, Award, MessageSquareWarning, ArrowRight } from 'lucide-react';
import { fetchDashboard } from '../services/api';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getCellColor(count) {
  if (!count) return 'bg-[#EDE6DA]';
  if (count === 1) return 'bg-[#9ED5CE]';
  if (count === 2) return 'bg-[#3BA99C]';
  if (count === 3) return 'bg-[#F4A261]';
  return 'bg-[#E76F51]';
}

export default function ProfileDashboard({ user, onStartInterview, onOpenPractice }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Build last 365 days grouped into weeks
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
      <div className="p-8 text-center font-['Nunito'] text-[#2B2D42]/70">
        Loading your confidence dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6 font-['Nunito']">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A]">
        <div>
          <h1 className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A]">
            Welcome back, {user?.name?.split(' ')[0] || 'Champion'}
          </h1>
          <p className="text-[#1B1D2A]/70 mt-1">
            English Level: <span className="font-bold text-[#0F766E]">{data?.latestLevel || 'B1'}</span> · Keep building your hesitation-free streak.
          </p>
        </div>
        <button
          onClick={onStartInterview}
          className="px-6 py-3 rounded-xl bg-[#E76F51] text-white font-['Fredoka'] font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#1B1D2A] transition flex items-center gap-2 self-start"
        >
          Start Live HR Round <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-sm text-[#1B1D2A]/70 font-bold">
            <Flame className="w-4 h-4 text-[#E76F51]" /> Current Streak
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.currentStreak || 0} days
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-sm text-[#1B1D2A]/70 font-bold">
            <Calendar className="w-4 h-4 text-[#0F766E]" /> Active Days
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.totalActiveDays || 0}
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-sm text-[#1B1D2A]/70 font-bold">
            <Award className="w-4 h-4 text-[#D97706]" /> Avg Confidence
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.avgConfidence || 0}%
          </div>
        </div>
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-4 shadow-[3px_3px_0_#1B1D2A]">
          <div className="flex items-center gap-2 text-sm text-[#1B1D2A]/70 font-bold">
            <MessageSquareWarning className="w-4 h-4 text-[#E76F51]" /> Fillers Tracked
          </div>
          <div className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A] mt-1">
            {data?.totalFillers || 0}
          </div>
        </div>
      </div>

      {/* LeetCode-style Activity Heatmap */}
      <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="font-['Fredoka'] text-lg font-bold text-[#1B1D2A]">
            {data?.totalSessions || 0} practice sessions in the past year
          </div>
          <div className="text-sm text-[#1B1D2A]/70 font-semibold">
            Total active days: <strong>{data?.totalActiveDays || 0}</strong> · Max streak:{' '}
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

      {/* Quick Practice Modes */}
      <div className="grid md:grid-cols-3 gap-4">
        <button
          onClick={onStartInterview}
          className="text-left bg-[#0F766E] text-white border-2 border-[#1B1D2A] rounded-2xl p-5 shadow-[3px_3px_0_#1B1D2A] hover:translate-y-[1px] transition"
        >
          <div className="font-['Fredoka'] text-xl font-bold">Live HR Interview</div>
          <p className="text-sm text-white/85 mt-1">
            Voice Q&A round with Bulbul audio questions, Saaras transcription & full scorecard.
          </p>
        </button>
        <button
          onClick={() => onOpenPractice('writing')}
          className="text-left bg-[#FFFBF2] text-[#1B1D2A] border-2 border-[#1B1D2A] rounded-2xl p-5 shadow-[3px_3px_0_#1B1D2A] hover:translate-y-[1px] transition"
        >
          <div className="font-['Fredoka'] text-xl font-bold">Unaided Writing</div>
          <p className="text-sm text-[#1B1D2A]/70 mt-1">
            Catch hedging phrases and upgrade emails or manager updates in your own voice.
          </p>
        </button>
        <button
          onClick={() => onOpenPractice('leader')}
          className="text-left bg-[#FFFBF2] text-[#1B1D2A] border-2 border-[#1B1D2A] rounded-2xl p-5 shadow-[3px_3px_0_#1B1D2A] hover:translate-y-[1px] transition"
        >
          <div className="font-['Fredoka'] text-xl font-bold">Leader Phrasing Drill</div>
          <p className="text-sm text-[#1B1D2A]/70 mt-1">
            Quick 3-round drill to replace apologetic lines with clear, decisive English.
          </p>
        </button>
      </div>
    </div>
  );
}