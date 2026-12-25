import { useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Sparkles } from 'lucide-react';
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
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Journey
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <span className="text-xs font-semibold text-rose-600 uppercase tracking-wide">
            Unaided Writing Mode
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Upgrade a Manager Update
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Write your own message first. Bejhijhak coaches <strong>your</strong> draft instead of replacing your voice.
          </p>
        </div>

        <textarea
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your email or Slack message here..."
          className="w-full rounded-xl border border-slate-300 p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {draft.trim() ? draft.trim().split(/\s+/).length : 0} words
          </span>
          <div className="flex gap-2">
            {feedback && (
              <button
                onClick={() => setFeedback(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Retry
              </button>
            )}
            <button
              onClick={handleCheck}
              disabled={loading || !draft.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-medium inline-flex items-center gap-1.5 transition"
            >
              <Sparkles className="w-4 h-4" />
              {loading ? 'Checking...' : 'Check My Voice'}
            </button>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">Your Voice, Upgraded</h3>
            <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold">
              Confidence: {feedback.confidenceScore}/100
            </span>
          </div>

          {feedback.hedgingTriggers?.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase mb-2">
                Hesitation Triggers Spotted
              </p>
              <div className="flex flex-wrap gap-2">
                {feedback.hedgingTriggers.map((h) => (
                  <span
                    key={h}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-medium"
                  >
                    "{h}"
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700 uppercase mb-1">
              Stronger Version (Your Meaning Intact)
            </p>
            <p className="text-sm text-slate-900">{feedback.upgradedVersion}</p>
          </div>

          <div className="flex items-start gap-2.5 text-sm text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <span>
              <strong>Next retry tip:</strong> {feedback.oneActionTip}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}