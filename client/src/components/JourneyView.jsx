import { useMemo, useState } from 'react';
import {
  Check,
  Lock,
  Play,
  RotateCcw,
  ArrowRight,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { LEVEL_META, TRACK_INFO, normalizeLevel } from '../lib/trackConfig';

export default function JourneyView({
  profile,
  roadmap,
  trackProgress,
  onStartChapter,
  onOpenCelebration,
}) {
  // Strict Zero-Clutter: ONLY selected tracks appear here
  const selectedGoals = useMemo(() => {
    const goals = profile?.goals || roadmap?.activeGoals || Object.keys(trackProgress || {});
    const valid = goals.filter((g) => Boolean(TRACK_INFO[g]));
    return valid.length ? valid : ['interview'];
  }, [profile, roadmap, trackProgress]);

  const [activeTrack, setActiveTrack] = useState(selectedGoals[0]);
  const safeTrack = selectedGoals.includes(activeTrack) ? activeTrack : selectedGoals[0];
  const meta = TRACK_INFO[safeTrack];
  const Icon = meta.icon;

  const levelCode = normalizeLevel(profile?.level || 'L1');
  const levelMeta = LEVEL_META[levelCode];
  const tp = trackProgress?.[safeTrack] || {};
  const chapters = tp.chapters || [];
  const passScore = tp.passScore || levelMeta.passScore;
  const completedCount = chapters.filter((c) => c.completed).length;
  const totalCount = chapters.length || 10;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const allDone = totalCount > 0 && completedCount >= totalCount;

  const distribution = roadmap?.distribution || {};
  const sessionsPerWeek = roadmap?.sessionsPerWeek || {};

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-teal-soft text-teal-dark border border-teal/25 text-[11px] font-extrabold uppercase tracking-wider mb-2">
            My Journey • {levelCode} ({levelMeta.title})
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
            Vertical Milestone Ladder
          </h1>
          <p className="text-sm font-semibold text-ink-muted mt-1">
            Pass each chapter with <strong>{passScore}+</strong> to unlock the next. Retry unlimited times—zero streak loss.
          </p>
        </div>

        {allDone && (
          <button
            onClick={() => onOpenCelebration(safeTrack)}
            className="btn-3d btn-mango px-5 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Trophy className="w-4 h-4" /> View Celebration
          </button>
        )}
      </div>

      {/* Track Switcher Tabs (ONLY if user picked >1 track) */}
      {selectedGoals.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {selectedGoals.map((key) => {
            const info = TRACK_INFO[key];
            const TIcon = info.icon;
            const active = key === safeTrack;
            const doneCount = (trackProgress?.[key]?.completedChapters || []).length;
            return (
              <button
                key={key}
                onClick={() => setActiveTrack(key)}
                className={`px-4 py-2.5 rounded-2xl border-2 text-sm font-display font-bold inline-flex items-center gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-ink text-white border-ink border-b-4 border-b-saffron'
                    : 'bg-white text-ink border-ink/12 hover:border-ink/30'
                }`}
              >
                <TIcon className="w-4 h-4" />
                {info.name}
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active ? 'bg-white/20 text-white' : 'bg-cream-deep text-ink-muted'
                  }`}
                >
                  {doneCount}/10
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Track Summary Card */}
      <div className={`card-chunky p-5 sm:p-6 border-b-[5px] ${meta.borderBottom}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${meta.iconBox}`}>
              <Icon className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">{meta.name}</h2>
              <p className="text-xs sm:text-sm font-semibold text-ink-muted">
                {completedCount} of {totalCount} milestones completed
                {sessionsPerWeek[safeTrack] ? ` • ${sessionsPerWeek[safeTrack]} sessions/week` : ''}
                {distribution[safeTrack] ? ` • ${distribution[safeTrack]}% share` : ''}
              </p>
            </div>
          </div>

          <div className="text-right min-w-[140px]">
            <div className="font-display text-2xl font-bold text-teal">{progressPct}%</div>
            <div className="w-36 h-3 rounded-full bg-cream-deep overflow-hidden p-0.5 mt-1 ml-auto">
              <div
                className={`h-full rounded-full transition-all duration-500 ${meta.barColor}`}
                style={{ width: `${Math.max(4, progressPct)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* The Clean Vertical Milestone Ladder */}
      <div className="max-w-3xl mx-auto pt-2">
        <div className="relative pl-14 sm:pl-16 space-y-4">
          {/* Background vertical line */}
          <div className="absolute left-[22px] sm:left-[26px] top-6 bottom-6 w-1.5 rounded-full bg-sand" />
          {/* Filled progress line */}
          <div
            className="absolute left-[22px] sm:left-[26px] top-6 w-1.5 rounded-full bg-teal transition-all duration-700"
            style={{
              height: `${totalCount > 1 ? Math.min(100, (completedCount / (totalCount - 1)) * 100) : 0}%`,
            }}
          />

          {chapters.map((chapter) => {
            const isCompleted = Boolean(chapter.completed);
            const isCurrent = !isCompleted && chapter.unlocked && chapter.number === (tp.currentChapter || 1);
            const isUnlocked = Boolean(chapter.unlocked || isCompleted);

            return (
              <div key={chapter.number} className="relative">
                {/* Rail Milestone Node */}
                <div
                  className={`absolute -left-14 sm:-left-16 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all ${
                    isCompleted
                      ? 'bg-teal border-white text-white shadow-md shadow-teal/25'
                      : isCurrent
                      ? 'bg-saffron border-white text-white animate-pulse-ring shadow-md shadow-saffron/30'
                      : isUnlocked
                      ? 'bg-white border-teal/50 text-teal-dark'
                      : 'bg-cream-deep border-white text-ink/35'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5 stroke-[3]" />
                  ) : isUnlocked ? (
                    <span className="font-display text-base font-bold">{chapter.number}</span>
                  ) : (
                    <Lock className="w-4 h-4" />
                  )}
                </div>

                {/* Rounded Chapter Card */}
                <div
                  className={`rounded-3xl border-2 px-5 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 transition ${
                    isCompleted
                      ? 'bg-teal-soft/55 border-teal/30 border-b-4 border-b-teal/40'
                      : isCurrent
                      ? 'bg-white border-saffron border-b-[5px] border-b-saffron-dark shadow-lg shadow-orange-200/45'
                      : isUnlocked
                      ? 'bg-white border-ink/12 border-b-4 border-b-ink/15'
                      : 'bg-cream/65 border-ink/8 opacity-70'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          isCompleted
                            ? 'bg-teal text-white'
                            : isCurrent
                            ? 'bg-saffron text-white'
                            : isUnlocked
                            ? 'bg-cream-deep text-ink-muted'
                            : 'bg-ink/8 text-ink/45'
                        }`}
                      >
                        {isCompleted
                          ? 'Completed'
                          : isCurrent
                          ? 'Current Milestone'
                          : isUnlocked
                          ? 'Available'
                          : 'Locked'}
                      </span>
                      <span className="text-[11px] font-bold text-ink-muted">
                        Difficulty {chapter.difficulty}/10
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-ink leading-snug">
                      Chapter {chapter.number}: {chapter.title}
                    </h3>
                    <p className="text-xs font-semibold text-ink-muted">
                      {isUnlocked
                        ? chapter.focus
                        : `Pass Chapter ${chapter.number - 1} with ${passScore}+ to unlock.`}
                    </p>
                  </div>

                  <div className="shrink-0 ml-auto">
                    {isCompleted ? (
                      <button
                        onClick={() => onStartChapter(safeTrack, chapter.number)}
                        className="btn-3d btn-cream px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Retry Free
                      </button>
                    ) : isCurrent ? (
                      <button
                        onClick={() => onStartChapter(safeTrack, chapter.number)}
                        className="btn-3d btn-saffron px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> Start
                      </button>
                    ) : isUnlocked ? (
                      <button
                        onClick={() => onStartChapter(safeTrack, chapter.number)}
                        className="btn-3d btn-teal px-4 py-2 text-xs inline-flex items-center gap-1.5"
                      >
                        Practice <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-ink/5 text-ink/40 text-xs font-extrabold">
                        <Lock className="w-3.5 h-3.5" /> Locked
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority Mix (Only Selected Tracks) */}
      {Object.keys(distribution).length > 0 && (
        <section className="card-chunky p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-saffron" />
            <h3 className="font-display text-lg font-bold text-ink">
              Your Priority Weight Breakdown
            </h3>
          </div>
          <div className="space-y-3">
            {selectedGoals.map((key) => {
              const info = TRACK_INFO[key];
              const pct = distribution[key] ?? 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between text-xs font-extrabold">
                    <span className="text-ink">{info.name}</span>
                    <span className="text-saffron-dark">{pct}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-cream-deep overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${info.barColor}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
