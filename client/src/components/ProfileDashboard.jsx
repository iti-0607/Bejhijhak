import { useMemo, useState } from 'react';
import {
  Flame,
  Calendar,
  Award,
  MessageSquareWarning,
  ArrowRight,
  Clock,
  CheckCircle2,
  Play,
  Compass,
  Trophy,
} from 'lucide-react';
import {
  LEVEL_META,
  TRACK_INFO,
  formatShortDate,
  getISTDateKey,
  normalizeLevel,
} from '../lib/trackConfig';

const MOTIVATION_LINES = [
  'You already know English. Today is just about speaking without hesitation.',
  'A calm one-second pause sounds stronger than any filler word.',
  'Clarity beats complex vocabulary in every single interview.',
  'Showing up for one honest rep today keeps the streak—and your courage—alive.',
  'Stop apologizing for taking up space. Lead with your main point.',
  'Confidence is not perfection; it is finishing your sentence steadily.',
  'Every time you speak aloud, jhijhak gets a little quieter.',
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getHeatmapColor(count) {
  if (!count) return 'bg-cream-deep/90';
  if (count === 1) return 'bg-[#9ED5CE]';
  if (count === 2) return 'bg-[#2A9D8F]';
  if (count === 3) return 'bg-mango';
  return 'bg-saffron';
}

export default function ProfileDashboard({
  user,
  profile,
  roadmap,
  dashboardData,
  loading,
  onStartTrack,
  onOpenJourney,
  onOpenCelebration,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);
  const [quote] = useState(
    () => MOTIVATION_LINES[Math.floor(Math.random() * MOTIVATION_LINES.length)]
  );

  // Strict Zero-Clutter: ONLY show selected tracks from profile.goals
  const selectedGoals = useMemo(() => {
    const goals = profile?.goals || roadmap?.activeGoals || Object.keys(user?.trackProgress || {});
    const filtered = goals.filter((g) => Boolean(TRACK_INFO[g]));
    return filtered.length ? filtered : ['interview'];
  }, [profile, roadmap, user]);

  const levelCode = normalizeLevel(profile?.level || user?.profile?.level || 'L1');
  const levelMeta = LEVEL_META[levelCode];
  const trackProgress = dashboardData?.trackProgress || user?.trackProgress || {};
  const weeklySchedule = roadmap?.weeklySchedule || user?.roadmap?.weeklySchedule || [];
  const todaysTask = dashboardData?.todaysTask || roadmap?.todaysTask || weeklySchedule[0] || null;
  const sessionsPerWeek = roadmap?.sessionsPerWeek || user?.roadmap?.sessionsPerWeek || {};
  const distribution = roadmap?.distribution || user?.roadmap?.distribution || {};

  // Build IST-aligned 365-day heatmap grid
  const { weeks, monthLabels } = useMemo(() => {
    const todayKey = dashboardData?.todayKey || getISTDateKey(new Date());
    const todayMs = new Date(`${todayKey}T00:00:00+05:30`).getTime();
    const days = [];
    for (let i = 364; i >= 0; i--) {
      const d = new Date(todayMs - i * 86400000);
      const key = getISTDateKey(d);
      days.push({
        key,
        date: d,
        month: d.getMonth(),
        count: dashboardData?.heatmap?.[key] || 0,
      });
    }
    const wk = [];
    const mLabels = [];
    let lastMonth = -1;
    for (let i = 0; i < days.length; i += 7) {
      const slice = days.slice(i, i + 7);
      wk.push(slice);
      const firstMonth = slice[0].month;
      if (firstMonth !== lastMonth) {
        mLabels.push({ index: wk.length - 1, label: MONTHS[firstMonth] });
        lastMonth = firstMonth;
      }
    }
    return { weeks: wk, monthLabels: mLabels };
  }, [dashboardData]);

  const istTodayName = useMemo(
    () => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short' }).format(new Date()),
    []
  );

  if (loading && !dashboardData) {
    return (
      <div className="py-16 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-saffron border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-display text-lg font-bold text-ink-muted">Loading your daily dashboard...</p>
      </div>
    );
  }

  const currentStreak = dashboardData?.currentStreak ?? user?.stats?.currentStreak ?? 0;
  const totalActiveDays = dashboardData?.totalActiveDays ?? user?.stats?.totalActiveDays ?? 0;
  const avgConfidence = dashboardData?.avgConfidence ?? 0;
  const totalFillers = dashboardData?.totalFillers ?? 0;
  const totalSessions = dashboardData?.totalSessions ?? 0;
  const maxStreak = dashboardData?.maxStreak ?? user?.stats?.maxStreak ?? 0;
  const latestLevel = dashboardData?.latestLevel || 'B1';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Gentle Motivation Banner */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-mango-soft/90 border-2 border-mango/50 text-ink">
        <span className="w-2.5 h-2.5 rounded-full bg-saffron shrink-0" />
        <p className="text-xs sm:text-sm font-bold leading-snug">{quote}</p>
      </div>

      {/* Hero Row: Greeting + Today's Task */}
      <div className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 card-chunky p-6 flex flex-col justify-between gap-4 bg-white">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-display font-bold border ${levelMeta.badgeClass}`}>
                {levelCode} • {levelMeta.title}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-cream-deep text-ink text-xs font-extrabold">
                CEFR {latestLevel}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-ink leading-tight">
              Namaste, {user?.name?.split(' ')[0] || 'Learner'}!
            </h1>
            <p className="text-sm font-semibold text-ink-muted">
              {selectedGoals.length === 1
                ? `Focused purely on ${TRACK_INFO[selectedGoals[0]].name}.`
                : `Balancing ${selectedGoals.length} selected tracks with ${profile?.dailyMins || 20} min/day.`}{' '}
              Unlimited retries, zero streak penalty.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={onOpenJourney}
              className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
            >
              <Compass className="w-4 h-4 text-teal" /> View Ladder
            </button>
            <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cream text-xs font-extrabold text-ink-muted">
              <Trophy className="w-3.5 h-3.5 text-mango-dark" />
              {user?.stats?.totalPoints || dashboardData?.totalPoints || 0} pts
            </div>
          </div>
        </div>

        {/* Today's Task Card (Generated by Weekly Session-Block Rotation) */}
        <div className="lg:col-span-7 bg-ink text-white rounded-3xl border-b-[6px] border-b-saffron p-6 shadow-xl shadow-orange-200/40 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-saffron text-white text-[11px] font-extrabold uppercase tracking-wider">
                Today&apos;s Task • {istTodayName} (IST)
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold mt-2 leading-tight">
                {todaysTask?.blocks?.length > 1
                  ? `${todaysTask.blocks.length} Focused Blocks Ready`
                  : todaysTask?.blocks?.[0]?.name || TRACK_INFO[selectedGoals[0]].name}
              </h2>
            </div>
            <div className="px-3 py-1.5 rounded-2xl bg-white/10 border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 shrink-0">
              <Clock className="w-3.5 h-3.5 text-mango" />
              {todaysTask?.totalMinutes || profile?.dailyMins || 20} min
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {(todaysTask?.blocks?.length
              ? todaysTask.blocks
              : [
                  {
                    trackKey: selectedGoals[0],
                    name: TRACK_INFO[selectedGoals[0]].name,
                    minutes: profile?.dailyMins || 15,
                    role: 'Daily Focus',
                  },
                ]
            ).map((block, idx) => {
              const meta = TRACK_INFO[block.trackKey] || TRACK_INFO[selectedGoals[0]];
              const Icon = meta.icon;
              const tp = trackProgress[block.trackKey];
              const nextChapterNum = tp?.currentChapter || 1;
              return (
                <div
                  key={`${block.trackKey}-${idx}`}
                  className="bg-white/10 border border-white/15 rounded-2xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.iconBox}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-mango">
                        {block.role} • {block.minutes} min
                      </div>
                      <div className="font-display font-bold text-sm truncate">{meta.name}</div>
                      <div className="text-[11px] font-semibold text-white/65">
                        Chapter {nextChapterNum}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onStartTrack(block.trackKey, nextChapterNum)}
                    className="btn-3d btn-saffron px-3.5 py-2 text-xs inline-flex items-center gap-1 shrink-0"
                  >
                    <Play className="w-3 h-3 fill-current" /> Start
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4 Core KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Current Streak',
            value: `${currentStreak}`,
            suffix: currentStreak === 1 ? 'day' : 'days',
            icon: Flame,
            iconBg: 'bg-saffron-soft text-saffron',
            sub: `Max: ${maxStreak} days`,
          },
          {
            label: 'Active Days',
            value: `${totalActiveDays}`,
            suffix: 'IST',
            icon: Calendar,
            iconBg: 'bg-teal-soft text-teal',
            sub: `${totalSessions} total reps`,
          },
          {
            label: 'Avg Confidence',
            value: `${avgConfidence}`,
            suffix: '/100',
            icon: Award,
            iconBg: 'bg-mango-soft text-mango-dark',
            sub: `Latest level: ${latestLevel}`,
          },
          {
            label: 'Fillers Tracked',
            value: `${totalFillers}`,
            suffix: 'words',
            icon: MessageSquareWarning,
            iconBg: 'bg-rose-50 text-coral',
            sub: 'Caught & coached',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-chunky p-4 sm:p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">
                  {stat.label}
                </span>
                <span className={`w-8 h-8 rounded-xl flex items-center justify-center ${stat.iconBg}`}>
                  <Icon className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-bold text-ink">{stat.value}</span>
                <span className="text-xs font-bold text-ink-muted">{stat.suffix}</span>
              </div>
              <div className="text-[11px] font-bold text-ink-muted/80">{stat.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Selected Track(s) ONLY — Zero Clutter Rule */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">
              {selectedGoals.length === 1 ? 'Your Active Track' : 'Your Selected Tracks'}
            </h2>
            <p className="text-xs font-bold text-ink-muted">
              Only the tracks you chose during onboarding appear here.
            </p>
          </div>
          <button
            onClick={onOpenJourney}
            className="text-xs font-extrabold text-teal hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Open Milestone Ladder <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className={`grid gap-4 ${selectedGoals.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2 lg:grid-cols-3'}`}>
          {selectedGoals.map((trackKey) => {
            const meta = TRACK_INFO[trackKey];
            const Icon = meta.icon;
            const tp = trackProgress[trackKey] || {};
            const completedCount = tp.completedChapters?.length || 0;
            const totalChapters = tp.chapters?.length || 10;
            const pct = Math.round((completedCount / totalChapters) * 100);
            const allDone = completedCount >= totalChapters;
            const nextChapter = tp.currentChapter || 1;
            const share = distribution[trackKey];
            const wkCount = sessionsPerWeek[trackKey];

            return (
              <div
                key={trackKey}
                className={`card-chunky p-5 flex flex-col justify-between gap-4 border-b-[5px] ${meta.borderBottom}`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${meta.iconBox}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink leading-tight">
                          {meta.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] font-bold text-ink-muted">
                          {share ? <span>{share}% priority</span> : null}
                          {wkCount ? <span>• {wkCount}x/week</span> : null}
                          <span>• {meta.tag}</span>
                        </div>
                      </div>
                    </div>
                    {allDone && (
                      <button
                        onClick={() => onOpenCelebration(trackKey)}
                        className="px-2.5 py-1 rounded-full bg-mango text-ink text-[11px] font-display font-bold cursor-pointer"
                      >
                        Done!
                      </button>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-ink-muted leading-relaxed">
                    {meta.desc}
                  </p>

                  {/* Chapter Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-extrabold">
                      <span className="text-ink">
                        {completedCount} / {totalChapters} chapters completed
                      </span>
                      <span className="text-teal">{pct}%</span>
                    </div>
                    <div className="w-full h-3 rounded-full bg-cream-deep overflow-hidden p-0.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="text-[11px] font-bold text-ink-muted">
                    {tp.bestScore > 0 ? (
                      <span className="inline-flex items-center gap-1 text-teal-dark">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Best: {tp.bestScore}/100
                      </span>
                    ) : (
                      <span>Up next: Chapter {nextChapter}</span>
                    )}
                  </div>
                  <button
                    onClick={() => onStartTrack(trackKey, nextChapter)}
                    className="btn-3d btn-saffron px-5 py-2 text-sm inline-flex items-center gap-1.5"
                  >
                    {allDone ? 'Practice Again' : 'Start'} <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Rotation Strip */}
      {weeklySchedule.length > 0 && (
        <section className="card-chunky p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">This Week&apos;s Session Blocks</h3>
              <p className="text-xs font-semibold text-ink-muted">
                Preserves realistic minimum session floors—no chopped 2-minute interviews.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-cream-deep text-xs font-extrabold text-ink">
              {(profile?.dailyMins || 20) * 7} min/week
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {weeklySchedule.map((dayObj) => {
              const isToday = dayObj.day === istTodayName;
              return (
                <div
                  key={dayObj.day}
                  className={`rounded-2xl border-2 p-3 space-y-2 ${
                    isToday
                      ? 'bg-saffron-soft border-saffron border-b-4 border-b-saffron-dark'
                      : 'bg-cream/55 border-ink/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-display text-xs font-bold ${isToday ? 'text-saffron-dark' : 'text-ink'}`}>
                      {dayObj.day}
                    </span>
                    {isToday && (
                      <span className="text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-saffron text-white">
                        Today
                      </span>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {dayObj.blocks.map((b, i) => (
                      <div
                        key={`${b.trackKey}-${i}`}
                        className="text-[10px] font-extrabold leading-tight bg-white rounded-lg px-2 py-1.5 border border-ink/10"
                      >
                        <div className="text-ink truncate">
                          {TRACK_INFO[b.trackKey]?.shortName || b.name}
                        </div>
                        <div className="text-teal-dark">{b.minutes}m</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 365-Day LeetCode-Style Activity Heatmap (IST-Aligned) */}
      <section className="card-chunky p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-bold text-ink">
              {totalSessions} practice {totalSessions === 1 ? 'session' : 'sessions'} in the past year
            </h3>
            <p className="text-xs font-semibold text-ink-muted">
              IST-aligned (Asia/Kolkata) •{' '}
              {hoveredDay
                ? `${formatShortDate(hoveredDay.key)}: ${hoveredDay.count} session${hoveredDay.count === 1 ? '' : 's'}`
                : 'Hover any square to inspect daily practice'}
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-muted">
            <span>Less</span>
            <span className="w-3 h-3 rounded-[3px] bg-cream-deep/90" />
            <span className="w-3 h-3 rounded-[3px] bg-[#9ED5CE]" />
            <span className="w-3 h-3 rounded-[3px] bg-[#2A9D8F]" />
            <span className="w-3 h-3 rounded-[3px] bg-mango" />
            <span className="w-3 h-3 rounded-[3px] bg-saffron" />
            <span>More</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-2">
          <div className="inline-block min-w-max">
            <div className="flex gap-1 mb-1 pl-8 text-[10px] font-bold text-ink-muted">
              {weeks.map((_, wi) => {
                const hit = monthLabels.find((m) => m.index === wi);
                return (
                  <div key={wi} className="w-3 text-left overflow-visible whitespace-nowrap">
                    {hit ? hit.label : ''}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-2">
              <div className="flex flex-col justify-between text-[10px] font-bold text-ink-muted py-0.5 w-6">
                <span>Mon</span>
                <span>Wed</span>
                <span>Fri</span>
              </div>
              <div className="inline-flex gap-1">
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1">
                    {week.map((day) => (
                      <div
                        key={day.key}
                        onMouseEnter={() => setHoveredDay(day)}
                        onMouseLeave={() => setHoveredDay(null)}
                        title={`${day.key}: ${day.count} session${day.count === 1 ? '' : 's'}`}
                        className={`w-3 h-3 rounded-[3px] transition-transform hover:scale-125 ${getHeatmapColor(
                          day.count
                        )}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
