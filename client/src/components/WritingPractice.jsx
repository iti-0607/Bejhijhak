import { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, RotateCcw, Send, AlertTriangle } from 'lucide-react';
import { submitWritingDraft } from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { ScoreBreakdown } from './SharedUI';

const LOCAL_HEDGING = [
  'sorry to bother',
  'just wanted to',
  'just checking',
  'i think maybe',
  'if possible',
  'maybe we can',
  'sorry again',
  'i might be wrong',
  'kindly',
  'actually',
  'basically',
];

const SCENARIOS = {
  L1: [
    {
      title: 'One-Day Leave Request Email',
      prompt:
        'Write a short, polite email asking your manager for leave this Friday for a family event. Zero unnecessary apology.',
      starter:
        'Sorry to bother you, I just wanted to ask if maybe I can take leave on Friday because I have a family event.',
    },
    {
      title: 'Crisp Status Update Email',
      prompt:
        'Tell your team lead that the login module is done and testing starts tomorrow morning.',
      starter:
        'Just checking in, actually I basically finished the login part and if possible I will start testing tomorrow.',
    },
  ],
  L2: [
    {
      title: 'Project Delay & Revised ETA',
      prompt:
        'Inform your manager that your report will be ready tomorrow at 3 PM instead of today, without over-apologizing.',
      starter:
        'Sorry again for the delay, I just wanted to say maybe I can send the report tomorrow afternoon.',
    },
    {
      title: 'Polite Follow-Up Reply',
      prompt: 'Follow up with a recruiter or client who has not replied for 4 days.',
      starter:
        'Sorry to bother you again, just checking if you got a chance to see my previous email?',
    },
  ],
  L3: [
    {
      title: 'LinkedIn Project Milestone Post',
      prompt:
        'Write a confident, humble 4–6 sentence LinkedIn post sharing a project you shipped and one lesson learned.',
      starter:
        'I just wanted to share maybe a small project I built. I might be wrong but I think it can help students.',
    },
    {
      title: 'Critical Client Email Reply',
      prompt:
        'A client is upset about a missed demo link. Respond calmly, take ownership, share the fix, and propose a new slot.',
      starter:
        'Sorry for the trouble, actually there was some issue on our side, kindly let us know if maybe we can reschedule.',
    },
  ],
};

export default function WritingPractice({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Professional Writing',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];
  const scenarioList = SCENARIOS[effectiveLevel];
  const [scenarioIdx, setScenarioIdx] = useState((chapterNumber - 1) % scenarioList.length);
  const scenario = scenarioList[scenarioIdx];

  const [draft, setDraft] = useState(scenario.starter);
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Instant 0-credit local hedging detector as the user types!
  const liveHedging = useMemo(() => {
    const lower = draft.toLowerCase();
    return LOCAL_HEDGING.filter((p) => lower.includes(p));
  }, [draft]);

  const wordCount = draft.trim() ? draft.trim().split(/\s+/).filter(Boolean).length : 0;

  const handleCheck = async () => {
    if (!draft.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await submitWritingDraft({
        draft,
        scenario: scenario.title,
        chapterNumber,
        chapterTitle,
        level: effectiveLevel,
        trackKey: 'writing',
      });
      setFeedback(res);
      if (onProgressUpdated) onProgressUpdated(res);
      if (res.trackCompletedNow && onGoalCompleted) onGoalCompleted('writing', res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <span className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${levelMeta.badgeClass}`}>
          {effectiveLevel} • Unaided Writing • Ch {chapterNumber}
        </span>
      </div>

      {/* Scenario Switcher */}
      <div className="flex flex-wrap gap-2">
        {scenarioList.map((sc, i) => (
          <button
            key={sc.title}
            onClick={() => {
              setScenarioIdx(i);
              setDraft(sc.starter);
              setFeedback(null);
            }}
            className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold cursor-pointer transition ${
              i === scenarioIdx
                ? 'bg-ink text-white border-ink'
                : 'bg-white text-ink-muted border-ink/12 hover:border-ink/30'
            }`}
          >
            {sc.title}
          </button>
        ))}
      </div>

      <div className="card-chunky p-6 sm:p-7 border-b-[6px] border-b-ink space-y-5">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-cream-deep text-ink font-display font-bold text-xs uppercase tracking-wide">
            Write Your Draft First
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-2">
            {scenario.title}
          </h2>
          <p className="text-sm font-semibold text-ink-muted mt-1">{scenario.prompt}</p>
        </div>

        <textarea
          rows={5}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your unaided email, reply, or post here..."
          className="w-full rounded-2xl border-2 border-ink/15 bg-cream/50 p-4 text-sm font-semibold text-ink focus:outline-none focus:border-teal"
        />

        {/* Real-time Local Hedging Radar (0 credits!) */}
        <div className="p-3.5 rounded-2xl bg-cream border border-ink/10 space-y-2">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <AlertTriangle
                className={`w-3.5 h-3.5 ${liveHedging.length > 0 ? 'text-saffron' : 'text-teal'}`}
              />
              Live Hedging Detector (0 credits)
            </span>
            <span className="text-ink-muted">{wordCount} words</span>
          </div>
          {liveHedging.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {liveHedging.map((phrase) => (
                <span
                  key={phrase}
                  className="px-2.5 py-0.5 rounded-lg bg-saffron-soft border border-orange-300 text-saffron-dark text-xs font-bold"
                >
                  &ldquo;{phrase}&rdquo;
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs font-bold text-teal-dark">
              Clean &amp; direct—no apologetic hedging spotted!
            </p>
          )}
        </div>

        {error && <p className="text-xs font-bold text-coral">{error}</p>}

        <div className="flex flex-wrap justify-end gap-2.5">
          {feedback && (
            <button
              onClick={() => setFeedback(null)}
              className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Edit &amp; Retry
            </button>
          )}
          <button
            onClick={handleCheck}
            disabled={loading || !draft.trim()}
            className="btn-3d btn-teal px-6 py-2.5 text-sm inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {loading ? 'Coaching...' : 'Check My Voice'}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="space-y-4">
          <ScoreBreakdown
            breakdown={feedback.breakdown}
            overallScore={feedback.confidenceScore}
            englishLevel={feedback.englishLevel}
            passScore={levelMeta.passScore}
            isWriting
          />

          <div className="card-chunky p-6 space-y-4">
            {feedback.hedgingTriggers?.length > 0 && (
              <div>
                <p className="text-[11px] font-extrabold text-saffron-dark uppercase tracking-wider mb-2">
                  Hedging Triggers Spotted
                </p>
                <div className="flex flex-wrap gap-2">
                  {feedback.hedgingTriggers.map((h) => (
                    <span
                      key={h}
                      className="px-3 py-1 rounded-xl bg-saffron-soft border border-orange-200 text-saffron-dark text-xs font-bold"
                    >
                      &ldquo;{h}&rdquo;
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-teal-soft/75 border border-teal/25 space-y-1">
              <p className="text-[11px] font-extrabold text-teal-dark uppercase tracking-wider">
                Stronger Rewrite (Same Meaning, Zero Apology)
              </p>
              <p className="text-sm font-bold text-ink leading-relaxed">
                {feedback.upgradedVersion}
              </p>
            </div>

            <div className="flex items-start gap-2.5 text-sm font-bold text-ink-muted">
              <CheckCircle2 className="w-5 h-5 text-teal shrink-0 mt-0.5" />
              <span>
                <strong className="text-ink">Next retry tip:</strong> {feedback.oneActionTip}
              </span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDraft(feedback.upgradedVersion)}
                className="btn-3d btn-cream px-4 py-2 text-xs"
              >
                Use Rewrite to Retry
              </button>
              <button onClick={onBack} className="btn-3d btn-saffron px-5 py-2 text-xs">
                Back to Ladder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
