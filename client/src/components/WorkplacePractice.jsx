import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import {
  generateQuestionTTS,
  submitSpeakingAttempt,
  transcribeAnswer,
} from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { AudioWave, ScoreBreakdown } from './SharedUI';
import { playSarvamOrBrowserTTS } from '../lib/audio';

const SCENARIOS = {
  L1: {
    title: 'Daily Standup Update',
    prompt:
      'Give your 45-second standup: what you finished yesterday, what you are working on today, and any blockers.',
    starter:
      'Yesterday I finished the login page fixes. Today I am working on dashboard charts. No major blockers right now.',
    upgrades: [
      { casual: 'I am trying to fix it', pro: 'I am investigating the root cause' },
      { casual: 'I think it will be done', pro: 'I am on track to wrap this up by 5 PM' },
      { casual: 'I am stuck on something', pro: 'I need quick alignment on one dependency' },
    ],
  },
  L2: {
    title: 'Manager Chat & Clarifying Tasks',
    prompt:
      'Your manager writes: "Can you revamp the deck before Friday?" Ask crisp clarifying questions without sounding apologetic.',
    starter:
      'Happy to take this on! Which key decision should the deck drive, and should I share a first draft by Thursday noon?',
    upgrades: [
      { casual: 'What do you want me to do?', pro: 'Which key outcome matters most here?' },
      { casual: 'When do you need it?', pro: 'Shall we align on a Thursday draft checkpoint?' },
      { casual: 'Sorry to bother you', pro: 'Quick question to align on scope:' },
    ],
  },
  L3: {
    title: 'Polite Pushback & Escalating Blockers',
    prompt:
      'A stakeholder requests an extra feature 2 days before launch. Push back respectfully while protecting launch quality.',
    starter:
      'To protect Friday’s launch quality, I recommend phasing this into v1.1. Right now we are also gated on the API schema and would appreciate a quick unblock.',
    upgrades: [
      { casual: 'We cannot do that right now', pro: 'I recommend phasing this into v1.1 to protect launch quality' },
      { casual: 'That team is delaying us', pro: 'We are currently gated on the API schema' },
      { casual: 'Are you sure about this?', pro: 'Let us weigh the scope vs. deadline trade-off' },
    ],
  },
};

export default function WorkplacePractice({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Workplace Ready',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];
  const scenario = SCENARIOS[effectiveLevel];

  const [transcript, setTranscript] = useState(scenario.starter);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    setError('');
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mrRef.current = mr;
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(timerRef.current);
        setRecording(false);
        try {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const res = await transcribeAnswer(blob);
          setTranscript(res.transcript || '');
        } catch (err) {
          setError(`${err.message} — Edit the text box below.`);
        }
      };
      mr.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError('Microphone unavailable — you can still practice & edit below.');
    }
  };

  const stopRecording = () => {
    if (mrRef.current && mrRef.current.state === 'recording') mrRef.current.stop();
  };

  const handleAnalyze = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await submitSpeakingAttempt({
        transcript,
        durationSeconds: Math.max(12, seconds || 20),
        scenario: scenario.title,
        trackKey: 'workplace',
        chapterNumber,
        chapterTitle,
        level: effectiveLevel,
      });
      setFeedback(res);
      if (onProgressUpdated) onProgressUpdated(res);
      if (res.trackCompletedNow && onGoalCompleted) onGoalCompleted('workplace', res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <span className={`px-3 py-1 rounded-full text-xs font-display font-bold border ${levelMeta.badgeClass}`}>
          {effectiveLevel} • Workplace Ready • Ch {chapterNumber}
        </span>
      </div>

      {/* Scenario Card */}
      <div className="card-chunky p-6 sm:p-7 border-b-[6px] border-b-teal space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-teal text-white border-b-2 border-teal-dark flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-ink">{scenario.title}</h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">{scenario.prompt}</p>
          </div>
        </div>

        {/* 3 Corporate Vocab Upgrades */}
        <div className="space-y-2">
          <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark">
            3 Corporate Vocab Upgrades (Click to insert)
          </div>
          <div className="grid md:grid-cols-3 gap-3">
            {scenario.upgrades.map((u, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setTranscript((prev) => `${prev.trim()} ${u.pro}.`.trim())}
                className="text-left p-3.5 rounded-2xl bg-teal-soft/65 hover:bg-teal-soft border-2 border-teal/20 transition cursor-pointer space-y-1"
              >
                <div className="text-[11px] font-bold text-ink-muted line-through">
                  &ldquo;{u.casual}&rdquo;
                </div>
                <div className="text-xs font-extrabold text-teal-dark flex items-start gap-1">
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{u.pro}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-2xl bg-cream border-2 border-ink/10">
          {!recording ? (
            <button onClick={startRecording} className="btn-3d btn-saffron px-4 py-2 text-xs inline-flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" /> Record Update
            </button>
          ) : (
            <button onClick={stopRecording} className="btn-3d btn-ink px-4 py-2 text-xs inline-flex items-center gap-1.5">
              <Square className="w-3.5 h-3.5 fill-current" /> Stop ({seconds}s)
            </button>
          )}
          <AudioWave active={recording} color="bg-teal" bars={6} height="h-5" />
        </div>

        <textarea
          rows={4}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          className="w-full rounded-2xl border-2 border-ink/15 bg-cream/40 p-4 text-sm font-semibold focus:outline-none focus:border-teal"
        />

        {error && <p className="text-xs font-bold text-coral">{error}</p>}

        <div className="flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={loading || !transcript.trim()}
            className="btn-3d btn-teal px-6 py-3 text-sm inline-flex items-center gap-2"
          >
            {loading ? 'Coaching...' : <>Analyze My Delivery <CheckCircle2 className="w-4 h-4" /></>}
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
          />
          <div className="card-chunky p-5 space-y-3">
            <div className="p-4 rounded-2xl bg-teal-soft/75 border border-teal/25">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark">
                  Executive-Ready Rewrite
                </span>
                <button
                  onClick={() =>
                    playSarvamOrBrowserTTS(feedback.upgradedVersion, 'simran_en_customer', generateQuestionTTS)
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-teal-dark cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Hear it
                </button>
              </div>
              <p className="text-sm font-bold text-ink">{feedback.upgradedVersion}</p>
            </div>
            <p className="text-sm font-bold text-ink-muted">
              <strong className="text-saffron-dark">Next Retry Tip:</strong> {feedback.oneActionTip}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setFeedback(null)}
                className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Retry Free
              </button>
              <button onClick={onBack} className="btn-3d btn-saffron px-5 py-2.5 text-sm">
                Back to Ladder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
