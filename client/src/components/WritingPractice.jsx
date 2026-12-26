import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Send } from 'lucide-react';
import { submitWritingDraft } from '../services/api';

export default function WritingPractice({ onBack, onUsageChange }) {
  const [draft, setDraft] = useState(
    'Sorry to bother you, I just wanted to ask if maybe we can move the review call to tomorrow?'
  );
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    if (!draft.trim()) return;
    setLoading(true);
    try {
      const res = await submitWritingDraft({
        draft,
        scenario: 'Upgrade a Manager Update',
      });
      setFeedback(res.data);
      if (onUsageChange) onUsageChange();
    } catch (err) {
      console.error('Writing feedback error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink/60 hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Journey
      </button>

      <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-teal p-6 md:p-7 shadow-lg shadow-orange-100/50 space-y-5">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-teal-50 border-2 border-teal-200 text-teal font-display font-bold text-xs uppercase tracking-wide">
            Unaided Writing Mode
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-2">
            Upgrade a Manager Update
          </h2>
          <p className="text-sm font-semibold text-ink/65 mt-1">
            Pehle apna draft khud likho. Bejhijhak coaches <strong>your</strong> voice instead of replacing it.
          </p>
        </div>

        <textarea
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your email or Slack message here..."
          className="w-full rounded-2xl border-2 border-ink/15 bg-cream/60 p-4 text-sm font-semibold text-ink focus:outline-none focus:border-teal"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-ink/50">
            {draft.trim() ? draft.trim().split(/\s+/).length : 0} words
          </span>
          <div className="flex gap-2.5">
            {feedback && (
              <button
                onClick={() => setFeedback(null)}
                className="px-4 py-2.5 rounded-xl border-2 border-ink/15 hover:border-ink/30 text-sm font-display font-bold text-ink inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Retry
              </button>
            )}
            <button
              onClick={handleCheck}
              disabled={loading || !draft.trim()}
              className="px-6 py-2.5 rounded-xl bg-teal hover:bg-teal/95 disabled:bg-ink/20 disabled:border-ink/25 border-b-4 border-teal-dark active:border-b-0 active:translate-y-0.5 text-white text-sm font-display font-bold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              {loading ? 'Checking...' : 'Check My Voice'}
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="bg-ink text-white rounded-3xl border-b-[6px] border-b-saffron p-6 md:p-7 space-y-5 shadow-xl shadow-orange-100/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-white">Your Voice, Upgraded</h3>
            <span className="px-3.5 py-1 rounded-full bg-mango text-ink text-sm font-display font-bold">
              Confidence: {feedback.confidenceScore}/100
            </span>
          </div>

          {feedback.hedgingTriggers?.length > 0 && (
            <div>
              <p className="text-[11px] font-extrabold text-amber-300 uppercase tracking-wider mb-2">
                Hesitation Triggers Spotted
              </p>
              <div className="flex flex-wrap gap-2">
                {feedback.hedgingTriggers.map((h) => (
                  <span
                    key={h}
                    className="px-3 py-1 rounded-xl bg-white/10 text-rose-300 border border-white/15 text-xs font-bold"
                  >
                    "{h}"
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-2xl bg-white text-ink space-y-1">
            <p className="text-[11px] font-extrabold text-teal uppercase tracking-wider">
              Stronger Version (Same Matlab, Zero Apology)
            </p>
            <p className="text-sm font-bold text-ink leading-relaxed">
              {feedback.upgradedVersion}
            </p>
          </div>

          <div className="flex items-start gap-2.5 text-sm font-semibold text-white/85">
            <CheckCircle2 className="w-5 h-5 text-mango shrink-0 mt-0.5" />
            <span>
              <strong className="text-white">Next retry tip:</strong> {feedback.oneActionTip}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}