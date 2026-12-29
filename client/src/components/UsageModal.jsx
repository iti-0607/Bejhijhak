import { ShieldCheck, X } from 'lucide-react';

const SERVICE_LABELS = {
  stt: 'Saaras v4 Verbatim (STT)',
  saaras: 'Saaras v4 Verbatim (STT)',
  llm: 'Sarvam 105B (Coach & Roleplay)',
  tts: 'Bulbul v4 Flash (en-IN TTS)',
  bulbul: 'Bulbul v4 Flash (en-IN TTS)',
};

export default function UsageModal({ usage, onClose }) {
  if (!usage) return null;

  const pct =
    usage.hardLimit > 0 ? Math.min(100, Math.round((usage.consumed / usage.hardLimit) * 100)) : 0;

  return (
    <div className="fixed inset-0 z-50 bg-ink/45 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-teal p-6 relative space-y-5 shadow-2xl animate-pop-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-cream text-ink-muted hover:text-ink cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal-soft border-2 border-teal/25 text-teal flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink leading-tight">
              AI Credit Guard
            </h2>
            <p className="text-xs font-extrabold text-teal-dark uppercase tracking-wide">
              {usage.mockMode ? 'Mock Mode Active • 0 Spend' : 'Live Sarvam Mode'}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-cream border-2 border-ink/10 space-y-2.5">
          <div className="flex justify-between items-baseline">
            <span className="text-sm font-bold text-ink">Credits Used</span>
            <span className="font-display text-xl font-bold text-saffron">
              {usage.consumed} / {usage.hardLimit}
            </span>
          </div>
          <div className="w-full h-3.5 bg-ink/10 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-teal transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="flex justify-between text-xs font-bold text-ink-muted">
            <span>{usage.remaining} credits remaining</span>
            <span>{usage.totalCalls || 0} logged calls</span>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-extrabold text-ink-muted uppercase tracking-wider">
            Breakdown by Sarvam Service
          </p>
          {usage.byService && usage.byService.length > 0 ? (
            <div className="space-y-2">
              {usage.byService.map((row) => (
                <div
                  key={row._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-white border-2 border-ink/10 text-sm font-bold"
                >
                  <span className="text-ink">{SERVICE_LABELS[row._id] || row._id}</span>
                  <span className="text-teal-dark">
                    {row.credits} cr ({row.calls} calls)
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm font-semibold text-ink-muted p-3 rounded-xl bg-cream/60 border border-dashed border-ink/15">
              Zero live credits spent yet. Deterministic WPM, fillers, streaks &amp; unlocking always cost 0 credits!
            </p>
          )}
        </div>

        <button onClick={onClose} className="btn-3d btn-ink w-full py-3 text-sm">
          Close
        </button>
      </div>
    </div>
  );
}
