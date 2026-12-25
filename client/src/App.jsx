import { useEffect, useState } from 'react';
import { Flame, Mic, PenLine, ShieldCheck, Target, RotateCcw } from 'lucide-react';
import Onboarding from './components/Onboarding';
import { fetchUsage, generateRoadmap } from './services/api';
import WritingPractice from './components/WritingPractice';
import SpeakingPractice from './components/SpeakingPractice';

const LABELS = {
  interview: 'Interview Practice',
  presentation: 'Presentation Skills',
  gd: 'Group Discussion',
  workplace: 'Workplace Communication',
  everyday: 'Everyday Conversation',
  writing: 'Professional Writing',
};

export default function App() {
  const [profile, setProfile] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState('journey'); // 'journey' | 'writing' | 'speaking'

  useEffect(() => {
    fetchUsage().then(setUsage).catch(() => setUsage(null));
  }, []);

  const handleOnboardingComplete = async (data) => {
    setLoading(true);
    try {
      const result = await generateRoadmap(data);
      setProfile(data);
      setRoadmap(result.distribution);
      setActiveView('journey');
    } catch (err) {
      console.error('Roadmap error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-indigo-700 tracking-tight">Bejhijhak</h1>
            <p className="text-xs text-slate-500">Speak English Bejhijhak</p>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium border border-amber-200">
              <Flame className="w-3.5 h-3.5" /> 1-day streak
            </span>
            {usage && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5" />
                {usage.consumed}/{usage.hardLimit} credits {usage.mockMode ? '(Mock)' : '(Live)'}
              </span>
            )}
            {profile && (
              <button
                onClick={() => {
                  setProfile(null);
                  setRoadmap(null);
                  setActiveView('journey');
                }}
                className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!profile ? (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="text-3xl font-bold text-slate-900">
                Confidence in English, built around your goals
              </h2>
              <p className="text-slate-600 mt-2">
                No boring grammar drills. Get a personalised daily journey for interviews, presentations, and leadership conversations.
              </p>
            </div>
            <Onboarding onComplete={handleOnboardingComplete} />
            {loading && <p className="text-center text-sm text-indigo-600">Generating your roadmap...</p>}
          </div>
        ) : activeView === 'writing' ? (
          <WritingPractice
            onBack={() => setActiveView('journey')}
            onUsageChange={() => fetchUsage().then(setUsage).catch(() => {})}
          />
        ) : activeView === 'speaking' ? (
          <SpeakingPractice
            onBack={() => setActiveView('journey')}
            onUsageChange={() => fetchUsage().then(setUsage).catch(() => {})}
          />
        ) : (
          <div className="space-y-8">
            {/* My Journey Daily Tasks */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">My Journey</h2>
                  <p className="text-sm text-slate-600">
                    Tailored for {profile.dailyMins} mins/day • {profile.language === 'hinglish' ? 'English + Hinglish cues' : 'Simple English'}
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div
                  onClick={() => setActiveView('speaking')}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 transition cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-medium text-indigo-600 mb-1">3 min • Speaking</div>
                  <h3 className="font-semibold text-slate-900">Interview Intro Challenge</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Explain your favorite project in 60 seconds without apologizing or rushing.
                  </p>
                </div>

                <div
                  onClick={() => setActiveView('writing')}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-rose-300 transition cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                    <PenLine className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-medium text-rose-600 mb-1">4 min • Unaided Writing</div>
                  <h3 className="font-semibold text-slate-900">Upgrade a Manager Update</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Write your draft first. We'll highlight hedging words and keep your own voice.
                  </p>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:border-emerald-300 transition">
                  <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-medium text-emerald-600 mb-1">2 min • Quick Win</div>
                  <h3 className="font-semibold text-slate-900">Say It Like a Leader</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Replace "Sorry to bother you, I just wanted to ask..." with crisp phrasing.
                  </p>
                </div>
              </div>
            </section>

            {/* Dynamic Roadmap Priorities */}
            <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-lg font-bold text-slate-900 mb-1">Your Personalised Priority Mix</h3>
              <p className="text-sm text-slate-500 mb-5">
                Calculated dynamically from your goals, deadlines, and speaking comfort.
              </p>

              <div className="space-y-4">
                {roadmap &&
                  Object.entries(roadmap).map(([key, pct]) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-800">{LABELS[key] || key}</span>
                        <span className="font-semibold text-indigo-700">{pct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}