import { useCallback, useEffect, useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  Compass,
  RotateCcw,
} from 'lucide-react';
import LandingPage from './components/LandingPage';
import Onboarding from './components/Onboarding';
import ProfileDashboard from './components/ProfileDashboard';
import JourneyView from './components/JourneyView';
import LiveHRInterview from './components/LiveHRInterview';
import PresentationPractice from './components/PresentationPractice';
import GDPractice from './components/GDPractice';
import WorkplacePractice from './components/WorkplacePractice';
import EverydayPractice from './components/EverydayPractice';
import WritingPractice from './components/WritingPractice';
import AuthModal from './components/AuthModal';
import UsageModal from './components/UsageModal';
import ProfileModal from './components/ProfileModal';
import GoalCompletionModal from './components/GoalCompletionModal';
import {
  fetchDashboard,
  fetchMe,
  fetchUsage,
  generateRoadmap,
} from './services/api';
import { TRACK_INFO, normalizeLevel } from './lib/trackConfig';

function BrandMark() {
  return (
    <div className="inline-flex items-center gap-2.5">
      <div className="w-9 h-9 rounded-xl bg-saffron border-b-[3px] border-saffron-dark flex items-center justify-center shadow-sm">
        <div className="flex items-center gap-[2.5px] h-4" aria-hidden="true">
          <span className="w-[3px] h-2 rounded-full bg-cream" />
          <span className="w-[3px] h-4 rounded-full bg-cream" />
          <span className="w-[3px] h-3 rounded-full bg-mango" />
          <span className="w-[3px] h-2 rounded-full bg-cream" />
        </div>
      </div>
      <div className="leading-none">
        <div className="font-display text-2xl font-bold text-ink tracking-tight">
          Be<span className="text-saffron">jhijhak</span>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [roadmap, setRoadmap] = useState(null);
  const [trackProgress, setTrackProgress] = useState({});
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [usage, setUsage] = useState(null);

  const [showOnboarding, setShowOnboarding] = useState(false);
  const [activeView, setActiveView] = useState('dashboard'); // dashboard | journey | interview | presentation | gd | workplace | everyday | writing
  const [activeSession, setActiveSession] = useState({ trackKey: 'interview', chapterNumber: 1, chapterTitle: '' });
  const [loadingRoadmap, setLoadingRoadmap] = useState(false);

  const [showAuth, setShowAuth] = useState(false);
  const [showUsage, setShowUsage] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [celebration, setCelebration] = useState(null);

  const refreshUsage = useCallback(() => {
    fetchUsage().then(setUsage).catch(() => {});
  }, []);

  const refreshDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const data = await fetchDashboard();
      setDashboardData(data);
      if (data.trackProgress) setTrackProgress(data.trackProgress);
    } catch {
      // ignore
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const hydrateFromUser = useCallback(
    (u) => {
      setUser(u);
      if (u.profile) setProfile(u.profile);
      if (u.roadmap) setRoadmap(u.roadmap);
      if (u.trackProgress) setTrackProgress(u.trackProgress);
      refreshUsage();
      if (u.profile) refreshDashboard();
    },
    [refreshUsage, refreshDashboard]
  );

  useEffect(() => {
    const token = localStorage.getItem('bejhijhak_token');
    if (!token) return;
    fetchMe()
      .then(({ user: u }) => hydrateFromUser(u))
      .catch(() => localStorage.removeItem('bejhijhak_token'));
  }, [hydrateFromUser]);

  const handleLogout = () => {
    localStorage.removeItem('bejhijhak_token');
    setUser(null);
    setProfile(null);
    setRoadmap(null);
    setTrackProgress({});
    setDashboardData(null);
    setUsage(null);
    setShowOnboarding(false);
    setActiveView('dashboard');
  };

  const handleOnboardingComplete = async (data) => {
    setLoadingRoadmap(true);
    try {
      const result = await generateRoadmap(data);
      const nextProfile = {
        level: result.level,
        goals: result.activeGoals,
        deadlines: data.deadlines || data.deadlinesMonths || {},
        dailyMins: result.dailyMins,
        language: data.language || 'hinglish',
      };
      setProfile(nextProfile);
      setRoadmap({
        distribution: result.distribution,
        sessionsPerWeek: result.sessionsPerWeek,
        minutesPerTrack: result.minutesPerTrack,
        weeklySchedule: result.weeklySchedule,
        weeklyBudget: result.weeklyBudget,
        todaysTask: result.todaysTask,
        totalWeeksEstimate: result.totalWeeksEstimate,
        levelConfig: result.levelConfig,
        activeGoals: result.activeGoals,
      });
      setTrackProgress(result.tracks || {});
      if (result.user) setUser(result.user);
      setShowOnboarding(false);
      setActiveView('dashboard');
      refreshDashboard();
    } catch (err) {
      console.error('Roadmap error:', err);
    } finally {
      setLoadingRoadmap(false);
    }
  };

  const handleStartTrack = (trackKey, chapterNumber = 1) => {
    const chapters = trackProgress?.[trackKey]?.chapters || [];
    const found = chapters.find((c) => c.number === chapterNumber);
    setActiveSession({
      trackKey,
      chapterNumber,
      chapterTitle: found?.title || TRACK_INFO[trackKey]?.name || 'Practice Session',
    });
    setActiveView(trackKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProgressUpdated = (res) => {
    if (res?.trackProgress) setTrackProgress(res.trackProgress);
    if (res?.stats) {
      setUser((prev) => (prev ? { ...prev, stats: res.stats } : prev));
    }
    refreshUsage();
    refreshDashboard();
  };

  const handleOpenCelebration = (trackKey, latestResult = null) => {
    const tp = trackProgress?.[trackKey] || {};
    const summary = dashboardData?.trackScoreSummary?.[trackKey] || {};
    setCelebration({
      trackKey,
      startingScore: summary.startingScore || tp.firstScore || latestResult?.confidenceScore || latestResult?.overallScore || 62,
      finalScore: latestResult?.overallScore || latestResult?.confidenceScore || summary.finalScore || tp.bestScore || 86,
      totalSessions: Math.max(summary.sessionCount || 0, tp.totalSessions || 1),
    });
  };

  const handleReturnFromPractice = () => {
    refreshDashboard();
    refreshUsage();
    setActiveView('journey');
  };

  const currentLevel = normalizeLevel(profile?.level || user?.profile?.level || 'L1');
  const showMainAppNav = Boolean(user && profile && !showOnboarding);

  return (
    <div className="min-h-screen text-ink flex flex-col">
      {/* Sticky Navbar */}
      <header className="bg-cream/85 backdrop-blur-md border-b-2 border-ink/8 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => {
              if (!profile) setShowOnboarding(false);
              else setActiveView('dashboard');
            }}
            className="text-left cursor-pointer shrink-0"
          >
            <BrandMark />
          </button>

          {!user ? (
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowAuth(true)}
                className="btn-3d btn-cream px-4 py-2 text-sm"
              >
                Sign In
              </button>
              <button
                onClick={() => setShowAuth(true)}
                className="btn-3d btn-saffron px-4 py-2 text-sm hidden sm:inline-flex"
              >
                Shuru Karo
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-bold">
              {showMainAppNav && (
                <>
                  <nav className="hidden md:flex items-center gap-1.5 mr-1 p-1 rounded-2xl bg-cream-deep/80 border border-ink/8">
                    <button
                      onClick={() => setActiveView('dashboard')}
                      className={`px-3.5 py-1.5 rounded-xl font-display text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                        activeView === 'dashboard'
                          ? 'bg-white text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-saffron" /> Dashboard
                    </button>
                    <button
                      onClick={() => setActiveView('journey')}
                      className={`px-3.5 py-1.5 rounded-xl font-display text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                        activeView === 'journey'
                          ? 'bg-white text-ink shadow-xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Compass className="w-3.5 h-3.5 text-teal" /> My Journey
                    </button>
                  </nav>

                  {usage && (
                    <button
                      onClick={() => setShowUsage(true)}
                      className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-soft hover:bg-teal-100 text-teal-dark border border-teal/30 cursor-pointer transition"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {usage.consumed}/{usage.hardLimit} {usage.mockMode ? '(Mock)' : '(Live)'}
                    </button>
                  )}

                  <button
                    onClick={() => setShowOnboarding(true)}
                    title="Edit Goals & Schedule"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-ink-muted hover:text-ink hover:bg-cream-deep cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Goals
                  </button>
                </>
              )}

              <button
                onClick={() => setShowProfile(true)}
                title="Your Profile"
                className="w-9 h-9 rounded-full bg-saffron text-white font-display font-bold text-sm border-2 border-white shadow-sm ring-2 ring-saffron/30 flex items-center justify-center cursor-pointer overflow-hidden"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  (user.name || 'U')[0].toUpperCase()
                )}
              </button>

              <button
                onClick={handleLogout}
                title="Logout"
                className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl text-coral bg-rose-50 hover:bg-rose-100 border border-rose-200 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-7 sm:py-9 ${showMainAppNav ? 'pb-24 md:pb-12' : ''}`}>
        {!profile && !showOnboarding ? (
          <LandingPage
            onStart={() => (user ? setShowOnboarding(true) : setShowAuth(true))}
          />
        ) : !profile || showOnboarding ? (
          <div className="space-y-5">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink">
                {profile ? 'Update your focus plan' : "Let's build your confidence plan"}
              </h2>
              <p className="text-sm font-semibold text-ink-muted mt-1.5">
                Pick only the track(s) that matter right now. We build realistic weekly blocks around your schedule.
              </p>
            </div>
            <Onboarding
              initialProfile={profile}
              onCancel={profile ? () => setShowOnboarding(false) : null}
              onComplete={handleOnboardingComplete}
            />
            {loadingRoadmap && (
              <p className="text-center text-sm font-display font-bold text-saffron animate-pulse">
                Building your smart weekly schedule &amp; chapter ladder...
              </p>
            )}
          </div>
        ) : activeView === 'interview' ? (
          <LiveHRInterview
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'presentation' ? (
          <PresentationPractice
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'gd' ? (
          <GDPractice
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'workplace' ? (
          <WorkplacePractice
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'everyday' ? (
          <EverydayPractice
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'writing' ? (
          <WritingPractice
            level={currentLevel}
            chapterNumber={activeSession.chapterNumber}
            chapterTitle={activeSession.chapterTitle}
            onBack={handleReturnFromPractice}
            onProgressUpdated={handleProgressUpdated}
            onGoalCompleted={handleOpenCelebration}
          />
        ) : activeView === 'journey' ? (
          <JourneyView
            profile={profile}
            roadmap={roadmap}
            trackProgress={trackProgress}
            onStartChapter={handleStartTrack}
            onOpenCelebration={(tk) => handleOpenCelebration(tk)}
          />
        ) : (
          <ProfileDashboard
            user={user}
            profile={profile}
            roadmap={roadmap}
            dashboardData={dashboardData}
            loading={dashboardLoading}
            onStartTrack={handleStartTrack}
            onOpenJourney={() => setActiveView('journey')}
            onOpenCelebration={(tk) => handleOpenCelebration(tk)}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      {showMainAppNav && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t-2 border-ink/10 px-4 py-2 flex items-center justify-around">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-display font-bold cursor-pointer ${
              activeView === 'dashboard' ? 'text-saffron' : 'text-ink-muted'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveView('journey')}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-display font-bold cursor-pointer ${
              activeView === 'journey' ? 'text-teal' : 'text-ink-muted'
            }`}
          >
            <Compass className="w-5 h-5" />
            My Journey
          </button>
          <button
            onClick={() => setShowOnboarding(true)}
            className="flex flex-col items-center gap-0.5 text-[11px] font-display font-bold text-ink-muted cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" />
            Goals
          </button>
        </nav>
      )}

      {/* Modals */}
      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          onAuthSuccess={(loggedInUser) => {
            setShowAuth(false);
            hydrateFromUser(loggedInUser);
            if (!loggedInUser.profile) {
              setShowOnboarding(true);
            } else {
              setActiveView('dashboard');
            }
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
          onEditGoals={() => setShowOnboarding(true)}
        />
      )}

      {celebration && (
        <GoalCompletionModal
          trackKey={celebration.trackKey}
          startingScore={celebration.startingScore}
          finalScore={celebration.finalScore}
          totalSessions={celebration.totalSessions}
          onClose={() => setCelebration(null)}
          onViewProgress={() => setActiveView('dashboard')}
          onStartNextLevel={() => setShowOnboarding(true)}
        />
      )}
    </div>
  );
}
