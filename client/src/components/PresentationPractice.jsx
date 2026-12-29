import { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';
import {
  generateQuestionTTS,
  submitSpeakingAttempt,
  transcribeAnswer,
} from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { AudioWave, ScoreBreakdown } from './SharedUI';
import { playSarvamOrBrowserTTS } from '../lib/audio';

const DECKS_BY_LEVEL = {
  L1: [
    {
      title: 'Why I Built My Favorite Project',
      tag: 'L1 • 1 Card • ~2 min',
      metric: 'Hook → Point → Close',
      bullets: [
        'Hook: Share the everyday problem you noticed',
        'Main Point: What you built or improved simply',
        'Close: One concrete lesson or result',
      ],
    },
  ],
  L2: [
    {
      title: 'Slide 1: The Problem Worth Solving',
      tag: 'L2 • Mini-Deck • 1 of 3',
      metric: '68% users stuck',
      bullets: [
        'Name the audience pain point in one line',
        'Give a short, relatable real-world moment',
        'Transition: "So here is what we tried next..."',
      ],
    },
    {
      title: 'Slide 2: Our Solution & Trade-off',
      tag: 'L2 • Mini-Deck • 2 of 3',
      metric: '3 Simple Steps',
      bullets: [
        'Explain your solution without jargon',
        'Share one tough choice you made',
        'Transition: "Now let us look at the impact..."',
      ],
    },
    {
      title: 'Slide 3: Results & Next Step',
      tag: 'L2 • Mini-Deck • 3 of 3',
      metric: '2.4x faster',
      bullets: [
        'State your clearest outcome or metric',
        'Mention what you would improve next',
        'Close with a confident call to action',
      ],
    },
  ],
  L3: [
    {
      title: 'Q3 Growth vs. Day-7 Retention Drop',
      tag: 'L3 • Data Card • ~6 min',
      metric: '+42% Signups',
      chartData: [
        { label: 'Signups', value: 86, color: 'bg-teal' },
        { label: 'Day-1 Active', value: 64, color: 'bg-saffron' },
        { label: 'Day-7 Retained', value: 38, color: 'bg-mango' },
      ],
      bullets: [
        'Diagnose why signups grew 42% while Day-7 retention fell to 38%',
        'Recommend ONE focused bet for the engineering team next month',
        'Stay calm—an executive Q&A question will appear right after!',
      ],
      surpriseQuestion:
        'That retention drop is concerning — if engineering can only ship ONE fix next month, which metric do you bet on and why?',
    },
  ],
};

export default function PresentationPractice({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Presentation Skills',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];
  const slides = DECKS_BY_LEVEL[effectiveLevel];

  const [slideIdx, setSlideIdx] = useState(0);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [qaMode, setQaMode] = useState(false);
  const [qaAnswer, setQaAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const slide = slides[slideIdx];

  const startRecording = async () => {
    setError('');
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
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
          setTranscript((prev) => `${prev ? `${prev} ` : ''}${res.transcript || ''}`.trim());
        } catch (err) {
          setError(`${err.message} — Type your pitch below to test.`);
        }
      };
      mr.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError('Microphone unavailable — feel free to type your presentation script below.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleEvaluate = async () => {
    if (effectiveLevel === 'L3' && slide.surpriseQuestion && !qaMode) {
      setQaMode(true);
      playSarvamOrBrowserTTS(slide.surpriseQuestion, 'simran_en_customer', generateQuestionTTS);
      return;
    }

    const fullText = qaMode ? `${transcript}\nQ&A Response: ${qaAnswer}` : transcript;
    if (!fullText.trim()) {
      setError('Record or write your presentation talk track first.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await submitSpeakingAttempt({
        transcript: fullText,
        durationSeconds: Math.max(25, seconds || 45),
        scenario: `${chapterTitle} (${slide.title})`,
        trackKey: 'presentation',
        chapterNumber,
        chapterTitle,
        level: effectiveLevel,
      });
      setFeedback(res);
      if (onProgressUpdated) onProgressUpdated(res);
      if (res.trackCompletedNow && onGoalCompleted) onGoalCompleted('presentation', res);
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
          {effectiveLevel} • Presentation • Ch {chapterNumber}
        </span>
      </div>

      {/* Interactive React Slide Card */}
      <div className="bg-ink text-white rounded-3xl p-6 sm:p-8 border-b-[6px] border-b-mango shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="px-3 py-1 rounded-full bg-mango text-ink font-display text-xs font-bold">
            {slide.tag}
          </span>
          <span className="px-3 py-1 rounded-full bg-white/12 text-xs font-extrabold text-amber-200">
            {slide.metric}
          </span>
        </div>

        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className={`${slide.chartData ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              {slide.title}
            </h2>
            <ul className="space-y-2.5">
              {slide.bullets.map((b, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm font-semibold text-white/85">
                  <span className="w-6 h-6 rounded-lg bg-white/12 text-mango font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {slide.chartData && (
            <div className="md:col-span-5 bg-white/8 border border-white/12 rounded-2xl p-4 space-y-3">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-white/60">
                Visual Funnel Snapshot
              </div>
              {slide.chartData.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{bar.label}</span>
                    <span>{bar.value}%</span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-white/12 overflow-hidden">
                    <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.value}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {slides.length > 1 && (
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              disabled={slideIdx === 0}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-35 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Prev Slide
            </button>
            <div className="flex gap-1.5">
              {slides.map((_, i) => (
                <span
                  key={i}
                  className={`h-2 rounded-full transition-all ${i === slideIdx ? 'w-6 bg-mango' : 'w-2 bg-white/25'}`}
                />
              ))}
            </div>
            <button
              onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
              disabled={slideIdx === slides.length - 1}
              className="px-3.5 py-2 rounded-xl bg-mango text-ink hover:brightness-105 disabled:opacity-35 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              Next Slide <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Surprise L3 Audience Q&A */}
      {qaMode && slide.surpriseQuestion && (
        <div className="card-chunky p-5 border-2 border-saffron bg-saffron-soft/75 space-y-3 animate-pop-in">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-saffron-dark">
              <MessageSquare className="w-4 h-4" /> Surprise Audience Q&amp;A
            </span>
            <button
              onClick={() => playSarvamOrBrowserTTS(slide.surpriseQuestion, 'simran_en_customer', generateQuestionTTS)}
              className="inline-flex items-center gap-1 text-xs font-bold text-saffron-dark cursor-pointer"
            >
              <Volume2 className="w-4 h-4" /> Replay
            </button>
          </div>
          <p className="font-display text-lg font-bold text-ink">{slide.surpriseQuestion}</p>
          <textarea
            rows={3}
            value={qaAnswer}
            onChange={(e) => setQaAnswer(e.target.value)}
            placeholder="Answer directly: pause, acknowledge the concern, and state your 1 clear bet..."
            className="w-full rounded-2xl border-2 border-ink/15 bg-white p-3.5 text-sm font-semibold focus:outline-none focus:border-saffron"
          />
        </div>
      )}

      {/* Recorder & Transcript Box */}
      {!feedback && (
        <div className="card-chunky p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-cream border-2 border-ink/10">
            <div className="flex items-center gap-3">
              {!recording ? (
                <button onClick={startRecording} className="btn-3d btn-saffron px-5 py-2.5 text-sm inline-flex items-center gap-2">
                  <Mic className="w-4 h-4" /> Record Pitch
                </button>
              ) : (
                <button onClick={stopRecording} className="btn-3d btn-ink px-5 py-2.5 text-sm inline-flex items-center gap-2">
                  <Square className="w-4 h-4 fill-current" /> Stop ({seconds}s)
                </button>
              )}
              <AudioWave active={recording} color="bg-saffron" bars={6} height="h-6" />
            </div>
            <span className="text-xs font-bold text-ink-muted">
              Checks WPM/fillers (code) + structure &amp; clarity (Sarvam 105B)
            </span>
          </div>

          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Present your slide(s) aloud, or type your talk track here..."
            className="w-full rounded-2xl border-2 border-ink/15 bg-cream/40 p-4 text-sm font-semibold focus:outline-none focus:border-teal"
          />

          {error && <p className="text-xs font-bold text-coral">{error}</p>}

          <div className="flex justify-end">
            <button
              onClick={handleEvaluate}
              disabled={loading}
              className="btn-3d btn-teal px-6 py-3 text-base inline-flex items-center gap-2"
            >
              {loading
                ? 'Evaluating...'
                : effectiveLevel === 'L3' && !qaMode
                ? <>Trigger Surprise Q&amp;A <ArrowRight className="w-4 h-4" /></>
                : <>Score Presentation <CheckCircle2 className="w-4 h-4" /></>}
            </button>
          </div>
        </div>
      )}

      {feedback && (
        <div className="space-y-4">
          <ScoreBreakdown
            breakdown={feedback.breakdown}
            overallScore={feedback.confidenceScore}
            englishLevel={feedback.englishLevel}
            passScore={levelMeta.passScore}
          />
          <div className="card-chunky p-6 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-cream">
                <div className="font-display text-2xl font-bold text-ink">{feedback.metrics.wpm}</div>
                <div className="text-[11px] font-bold text-ink-muted">WPM</div>
              </div>
              <div className="p-3 rounded-2xl bg-cream">
                <div className="font-display text-2xl font-bold text-saffron">{feedback.metrics.fillerCount}</div>
                <div className="text-[11px] font-bold text-ink-muted">Fillers</div>
              </div>
              <div className="p-3 rounded-2xl bg-cream">
                <div className="font-display text-2xl font-bold text-teal">{feedback.metrics.words}</div>
                <div className="text-[11px] font-bold text-ink-muted">Words</div>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-teal-soft/75 border border-teal/25">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark mb-1">
                Crisper Delivery (Same Idea)
              </div>
              <p className="text-sm font-bold text-ink">{feedback.upgradedVersion}</p>
            </div>
            <p className="text-sm font-bold text-ink-muted">
              <strong className="text-saffron-dark">Next Retry Tip:</strong> {feedback.oneActionTip}
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setFeedback(null);
                  setQaMode(false);
                }}
                className="btn-3d btn-cream px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Retry Free
              </button>
              <button onClick={onBack} className="btn-3d btn-saffron px-6 py-2.5 text-sm">
                Back to Ladder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
