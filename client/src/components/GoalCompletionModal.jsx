import { useMemo } from 'react';
import { Award, ArrowRight, BarChart3, TrendingUp } from 'lucide-react';
import { TRACK_INFO } from '../lib/trackConfig';

const CONFETTI_COLORS = ['#FF5C00', '#0B7A75', '#FFB800', '#FFF8EE', '#2A9D8F', '#FF8C42'];

export default function GoalCompletionModal({
  trackKey,
  startingScore = 0,
  finalScore = 0,
  totalSessions = 0,
  onViewProgress,
  onStartNextLevel,
  onClose,
}) {
  const trackName = TRACK_INFO[trackKey]?.name || 'Communication';
  const gain = finalScore - startingScore;

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 42 }).map((_, i) => ({
        id: i,
        left: `${(i * 2.4 + (i % 7) * 3) % 100}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 10) * 0.14}s`,
        duration: `${2.8 + (i % 5) * 0.45}s`,
        size: i % 3 === 0 ? 'w-3 h-3 rounded-full' : 'w-2.5 h-4 rounded-xs',
      })),
    []
  );

  return (
    <div className="fixed inset-0 z-[60] bg-ink/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-hidden">
      {/* Warm Teal-Saffron Confetti Rain */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className={`absolute -top-6 confetti-piece ${piece.size}`}
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
          />
        ))}
      </div>

      <div className="relative w-full max-w-lg bg-cream rounded-[2rem] border-4 border-white border-b-[8px] border-b-saffron p-7 sm:p-9 text-center shadow-2xl space-y-6 animate-pop-in">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-mango via-saffron to-saffron-dark text-white flex items-center justify-center mx-auto border-4 border-white shadow-xl shadow-orange-300/60">
          <Award className="w-10 h-10" />
        </div>

        <div className="space-y-2.5">
          <span className="inline-block px-3.5 py-1 rounded-full bg-teal text-white font-display text-xs font-bold uppercase tracking-wider">
            {trackName} Complete
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">
            You are a genius, you did it! 🎉
          </h2>
          <p className="text-sm sm:text-base font-semibold text-ink-muted leading-relaxed">
            You showed up every day, faced the hesitation, and finished your {trackName} journey.
            That&apos;s real confidence.
          </p>
        </div>

        {/* Starting vs Final Confidence Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-2xl border-2 border-ink/10 p-3.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
              Started At
            </div>
            <div className="font-display text-2xl font-bold text-ink mt-1">
              {startingScore || 0}
            </div>
            <div className="text-[10px] font-bold text-ink-muted">/ 100</div>
          </div>

          <div className="bg-teal-soft rounded-2xl border-2 border-teal/30 p-3.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal-dark">
              Final Score
            </div>
            <div className="font-display text-2xl font-bold text-teal-dark mt-1 flex items-center justify-center gap-1">
              {finalScore || 0}
              {gain > 0 && <TrendingUp className="w-4 h-4 text-saffron" />}
            </div>
            <div className="text-[10px] font-extrabold text-saffron-dark">
              {gain > 0 ? `+${gain} growth` : 'Strong finish'}
            </div>
          </div>

          <div className="bg-mango-soft rounded-2xl border-2 border-mango/50 p-3.5">
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
              Sessions
            </div>
            <div className="font-display text-2xl font-bold text-ink mt-1">
              {totalSessions || 1}
            </div>
            <div className="text-[10px] font-bold text-ink-muted">completed</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            onClick={() => {
              onClose();
              onViewProgress();
            }}
            className="btn-3d btn-cream flex-1 py-3.5 text-sm inline-flex items-center justify-center gap-2"
          >
            <BarChart3 className="w-4 h-4 text-teal" /> View My Progress
          </button>
          <button
            onClick={() => {
              onClose();
              onStartNextLevel();
            }}
            className="btn-3d btn-saffron flex-1 py-3.5 text-sm inline-flex items-center justify-center gap-2"
          >
            Start Next Level / Pick a New Goal <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
