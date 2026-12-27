import { useEffect, useState } from 'react';
import { Mic, PenLine, ShieldCheck, Target, RotateCcw, LogOut, LayoutDashboard, Compass } from 'lucide-react';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import WritingPractice from './components/WritingPractice';
import SpeakingPractice from './components/SpeakingPractice';
import LeaderDrill from './components/LeaderDrill';
import AuthModal from './components/AuthModal';
import UsageModal from './components/UsageModal';
import ProfileDashboard from './components/ProfileDashboard';
import LiveHRInterview from './components/LiveHRInterview';
import ProfileModal from './components/ProfileModal';
import { fetchMe, fetchUsage, generateRoadmap } from './services/api';

const LABELS = {
  interview: 'Interview Practice',
  presentation: 'Presentation Skills',
  gd: 'Group Discussion',
  workplace: 'Workplace Communication',
  everyday: 'Everyday Conversation',
  writing: 'Professional Writing',
};

const BAR_COLORS = [
  'bg-saffron',
  'bg-berry',
  'bg-mint',
  'bg-coral',
  'bg-mango',
  'bg-indigo-500',
];

export default function App() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [profile, setProfile] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [usage, setUsage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard' | 'journey' | 'hr_interview' | 'writing' | 'speaking' | 'leader'
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [showUsage, setShowUsage] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('bejhijhak_token');
    if (!token) return;
    fetchMe()
      .then(({ user }) => {
        setUser(user);
        if (user.profile) setProfile(user.profile);
        if (user.roadmap) setRoadmap(user.roadmap);
        fetchUsage().then(setUsage).catch(() => {});
      })
      .catch(() => localStorage.removeItem('bejhijhak_token'));
  }, []);

  const refreshUsage = () => fetchUsage().then(setUsage).catch(() => {});

  const handleLogout = () => {
    localStorage.removeItem('bejhijhak_token');
    setUser(null);
    setProfile(null);
    setRoadmap(null);
    setUsage(null);
    setShowOnboarding(false);
    setActiveView('dashboard');
  };

  const handleOnboardingComplete = async (data) => {
    setLoading(true);
    try {
      const result = await generateRoadmap(data);
      setProfile(data);
      setRoadmap(result.distribution);
      setActiveView('dashboard');
    } catch (err) {
      console.error('Roadmap error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Navbar */}
      <header className="bg-white/90 backdrop-blur border-b-2 border-ink/10 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button
            onClick={() => {
              if (!profile) setShowOnboarding(false);
              else setActiveView('dashboard');
            }}
            className="text-left cursor-pointer"
          >
            <h1 className="font-display text-2xl font-bold text-saffron tracking-tight leading-none">
              Bejhijhak
            </h1>
          </button>

          {!user ? (
            <button
              onClick={() => setShowAuth(true)}
              className="px-4 py-2 rounded-xl bg-white border-2 border-ink/15 hover:border-ink/30 text-ink font-display font-semibold text-sm cursor-pointer transition"
            >
              Sign In
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold">
              {profile && (
                <>
                  <button
                    onClick={() => setActiveView('dashboard')}
                    className={`hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 cursor-pointer transition ${
                      activeView === 'dashboard'
                        ? 'bg-saffron text-white border-saffron-dark'
                        : 'bg-white text-ink/70 border-ink/10 hover:text-ink'
                    }`}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                  </button>
                  <button
                    onClick={() => setActiveView('journey')}
                    className={`hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border-2 cursor-pointer transition ${
                      activeView === 'journey'
                        ? 'bg-saffron text-white border-saffron-dark'
                        : 'bg-white text-ink/70 border-ink/10 hover:text-ink'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" /> My Journey
                  </button>

                  {usage && (
                    <button
                      onClick={() => setShowUsage(true)}
                      className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 hover:bg-teal-100 text-teal-dark border-2 border-teal-200 cursor-pointer transition"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {usage.consumed}/{usage.hardLimit} {usage.mockMode ? '(Mock)' : '(Live)'}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setProfile(null);
                      setRoadmap(null);
                      setShowOnboarding(true);
                      setActiveView('dashboard');
                    }}
                    className="text-ink/60 hover:text-ink inline-flex items-center gap-1 px-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset
                  </button>
                </>
              )}

              <button
                onClick={() => setShowProfile(true)}
                title="Your Profile"
                className="w-8 h-8 rounded-full bg-[#E76F51] text-white font-display font-bold text-xs border-2 border-[#1B1D2A] flex items-center justify-center cursor-pointer overflow-hidden"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  (user.name || 'U')[0].toUpperCase()
                )}
              </button>

              <button
                onClick={handleLogout}
                className="text-rose-600 hover:text-rose-700 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {!profile && !showOnboarding ? (
          <LandingPage
            onStart={() => (user ? setShowOnboarding(true) : setShowAuth(true))}
          />
        ) : !profile ? (
          <div className="space-y-6">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="font-display text-3xl font-bold text-ink">
                Let's build your confidence plan
              </h2>
              <p className="text-ink/65 font-semibold mt-1">
                No boring grammar drills — just a daily journey built around your real goals.
              </p>
            </div>
            <Onboarding onComplete={handleOnboardingComplete} />
            {loading && (
              <p className="text-center text-sm font-bold text-saffron">
                Generating your personalised roadmap...
              </p>
            )}
          </div>
        ) : activeView === 'hr_interview' ? (
          <LiveHRInterview
            onBackToDashboard={() => {
              refreshUsage();
              setActiveView('dashboard');
            }}
          />
        ) : activeView === 'writing' ? (
          <WritingPractice
            onBack={() => setActiveView('dashboard')}
            onUsageChange={refreshUsage}
          />
        ) : activeView === 'speaking' ? (
          <SpeakingPractice
            onBack={() => setActiveView('dashboard')}
            onUsageChange={refreshUsage}
          />
        ) : activeView === 'leader' ? (
          <LeaderDrill onBack={() => setActiveView('dashboard')} />
        ) : activeView === 'dashboard' ? (
          <ProfileDashboard
            user={user}
            roadmap={roadmap}
            onStartInterview={() => setActiveView('hr_interview')}
            onOpenPractice={(mode) => setActiveView(mode)}
          />
        ) : (
          <div className="space-y-8">
            <section>
              <div className="mb-5">
                <h2 className="font-display text-3xl font-bold text-ink">My Journey</h2>
                <p className="text-sm font-bold text-ink/60">
                  {profile.dailyMins} mins/day •{' '}
                  {profile.language === 'hinglish' ? 'English + Hinglish cues' : 'Simple English'}
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-5">
                <div
                  onClick={() => setActiveView('hr_interview')}
                  className="bg-white rounded-3xl border-2 border-orange-200 border-b-[5px] border-b-orange-300 p-6 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-2xl bg-saffron text-white flex items-center justify-center mb-3 border-b-2 border-saffron-dark">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-extrabold text-saffron uppercase mb-1">
                    4 Qs • Live Audio HR Round
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Live HR Interview
                  </h3>
                  <p className="text-sm font-semibold text-ink/60 mt-1">
                    Answer spoken questions one by one and get a full scorecard with refined answers.
                  </p>
                </div>

                <div
                  onClick={() => setActiveView('writing')}
                  className="bg-white rounded-3xl border-2 border-pink-200 border-b-[5px] border-b-pink-300 p-6 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-2xl bg-coral text-white flex items-center justify-center mb-3 border-b-2 border-coral-dark">
                    <PenLine className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-extrabold text-coral uppercase mb-1">
                    4 min • Unaided Writing
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Upgrade a Manager Update
                  </h3>
                  <p className="text-sm font-semibold text-ink/60 mt-1">
                    Write your draft first. We'll highlight hedging words and keep your own voice.
                  </p>
                </div>

                <div
                  onClick={() => setActiveView('leader')}
                  className="bg-white rounded-3xl border-2 border-teal-200 border-b-[5px] border-b-teal-300 p-6 hover:-translate-y-0.5 transition cursor-pointer"
                >
                  <div className="w-11 h-11 rounded-2xl bg-mint text-white flex items-center justify-center mb-3 border-b-2 border-mint-dark">
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-extrabold text-mint uppercase mb-1">
                    2 min • Quick Win
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">
                    Say It Like a Leader
                  </h3>
                  <p className="text-sm font-semibold text-ink/60 mt-1">
                    Replace "Sorry to bother you, I just wanted to ask..." with crisp phrasing.
                  </p>
                </div>
              </div>
            </section>

            {/* Dynamic Roadmap Priorities */}
            <section className="bg-white rounded-3xl border-2 border-ink/10 border-b-[5px] border-b-ink/15 p-6">
              <h3 className="font-display text-xl font-bold text-ink mb-1">
                Your Personalised Priority Mix
              </h3>
              <p className="text-sm font-semibold text-ink/60 mb-5">
                Calculated dynamically from your goals, deadlines, and speaking comfort.
              </p>

              <div className="space-y-4">
                {roadmap &&
                  Object.entries(roadmap).map(([key, pct], idx) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm font-bold mb-1.5">
                        <span className="text-ink">{LABELS[key] || key}</span>
                        <span className="text-saffron">{pct}%</span>
                      </div>
                      <div className="w-full h-3.5 bg-ink/10 rounded-full overflow-hidden p-0.5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            BAR_COLORS[idx % BAR_COLORS.length]
                          }`}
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

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuthSuccess={(loggedInUser) => {
            setUser(loggedInUser);
            setShowAuth(false);
            if (loggedInUser.profile) setProfile(loggedInUser.profile);
            if (loggedInUser.roadmap) {
              setRoadmap(loggedInUser.roadmap);
              setActiveView('dashboard');
            } else {
              setShowOnboarding(true);
            }
            refreshUsage();
          }}
        />
      )}

      {showUsage && (
        <UsageModal usage={usage} onClose={() => setShowUsage(false)} />
      )}

      {showProfile && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onProfileUpdated={(updatedUser) => setUser(updatedUser)}
          onEditGoals={() => {
            setProfile(null);
            setRoadmap(null);
            setShowOnboarding(true);
          }}
        />
      )}
    </div>
  );
}