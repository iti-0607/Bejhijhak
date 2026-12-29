import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  Sparkles,
} from 'lucide-react';
import {
  finishHRInterview,
  generateQuestionTTS,
  requestFollowUp,
  transcribeAnswer,
} from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { AudioWave, ScoreBreakdown } from './SharedUI';
import { playSarvamOrBrowserTTS } from '../lib/audio';

const QUESTIONS_BY_LEVEL = {
  L1: [
    'Tell me about yourself and what you are currently studying or working on.',
    'What is one strength that helps you do well in a team?',
  ],
  L2: [
    'Tell me about yourself and your background.',
    'What is one project you are most proud of, and what was your exact role?',
    'Tell me about a time you faced a tough challenge or mistake, and how you handled it.',
    'Why do you want to join our team, and where do you see yourself in two years?',
  ],
  L3: [
    'Walk me through a high-stakes project where you influenced others without formal authority.',
    'Tell me about a time you disagreed with a manager or senior teammate.',
    'Describe a decision you made with incomplete data under a tight deadline.',
    'Share a failure that genuinely changed how you work today.',
  ],
};

export default function LiveHRInterview({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Interview Prep',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];
  const baseQuestions = QUESTIONS_BY_LEVEL[effectiveLevel];

  const [questions, setQuestions] = useState(
    effectiveLevel === 'L1'
      ? [baseQuestions[(chapterNumber - 1) % baseQuestions.length]]
      : baseQuestions
  );
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('ask'); // ask | recording | transcribing | review | generating_followup | evaluating | done
  const [seconds, setSeconds] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');
  const [followUpAdded, setFollowUpAdded] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const lastSpokenStepRef = useRef(-1);

  const currentQuestion = questions[step] || questions[0];
  const maxSecs = effectiveLevel === 'L1' ? 60 : 55;

  useEffect(() => {
    if (phase === 'ask' && lastSpokenStepRef.current !== step) {
      lastSpokenStepRef.current = step;
      playSarvamOrBrowserTTS(currentQuestion, 'simran_en_customer', generateQuestionTTS);
    }
    return () => clearInterval(timerRef.current);
  }, [step, currentQuestion, phase]);

  useEffect(() => {
    if (phase === 'recording' && seconds >= maxSecs) {
      stopRecording();
    }
  }, [seconds, phase, maxSecs]);

  async function startRecording() {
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
        setPhase('transcribing');
        try {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          const res = await transcribeAnswer(blob);
          setCurrentTranscript(res.transcript || '');
          setPhase('review');
        } catch (err) {
          setError(`${err.message} — You can also type or paste your answer below.`);
          setPhase('review');
        }
      };

      mr.start();
      setSeconds(0);
      setPhase('recording');
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError('Microphone unavailable. Switch to typing below or allow mic permission.');
      setCurrentTranscript(
        'Um, actually I worked on a student portal project and basically I built the frontend and improved loading speed by 40 percent.'
      );
      setPhase('review');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }

  async function handleNext() {
    const cleaned = currentTranscript.trim();
    if (!cleaned) {
      setError('Please record or enter a short answer first.');
      return;
    }

    const updatedAnswers = [
      ...answers,
      {
        question: currentQuestion,
        transcript: cleaned,
        durationSeconds: Math.max(8, seconds || 20),
      },
    ];
    setAnswers(updatedAnswers);
    setCurrentTranscript('');
    setError('');

    // For L3, after the last base question, generate 1 dynamic AI follow-up!
    if (effectiveLevel === 'L3' && step === questions.length - 1 && !followUpAdded) {
      setPhase('generating_followup');
      try {
        const fu = await requestFollowUp(currentQuestion, cleaned);
        setQuestions((prev) => [...prev, fu.followUp]);
        setFollowUpAdded(true);
        setStep(step + 1);
        setPhase('ask');
        return;
      } catch {
        // Proceed straight to final scorecard if follow-up fails
      }
    }

    if (step + 1 < questions.length) {
      setStep(step + 1);
      setPhase('ask');
    } else {
      setPhase('evaluating');
      try {
        const finalReport = await finishHRInterview({
          answers: updatedAnswers,
          chapterNumber,
          chapterTitle,
          level: effectiveLevel,
        });
        setReport(finalReport);
        setPhase('done');
        if (onProgressUpdated) onProgressUpdated(finalReport);
        if (finalReport.trackCompletedNow && onGoalCompleted) {
          onGoalCompleted('interview', finalReport);
        }
      } catch (err) {
        setError(err.message);
        setPhase('review');
      }
    }
  }

  if (phase === 'done' && report) {
    const avgBreakdown = {
      fluency: Math.round(report.questions.reduce((s, q) => s + (q.breakdown?.fluency || 0), 0) / report.questions.length),
      pacing: Math.round(report.questions.reduce((s, q) => s + (q.breakdown?.pacing || 0), 0) / report.questions.length),
      clarity: Math.round(report.questions.reduce((s, q) => s + (q.breakdown?.clarity || 0), 0) / report.questions.length),
      grammar: Math.round(report.questions.reduce((s, q) => s + (q.breakdown?.grammar || 0), 0) / report.questions.length),
    };

    return (
      <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <span className="px-3 py-1 rounded-full bg-teal-soft text-teal-dark text-xs font-extrabold">
            Chapter {chapterNumber} • {effectiveLevel}
          </span>
        </div>

        <ScoreBreakdown
          breakdown={avgBreakdown}
          overallScore={report.overallScore}
          englishLevel={report.englishLevel}
          passScore={levelMeta.passScore}
        />

        <div className="card-chunky p-5 flex flex-wrap items-center justify-between gap-4 bg-mango-soft/60">
          <div>
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
              Coach Summary Tip
            </div>
            <p className="text-sm font-bold text-ink mt-0.5">{report.summaryTip}</p>
          </div>
          <div className="flex gap-4 text-xs font-extrabold text-ink">
            <span>Fillers: {report.totalFillers}</span>
            <span>Avg Pace: {report.avgWpm} WPM</span>
          </div>
        </div>

        <div className="space-y-4">
          {report.questions.map((q, idx) => (
            <div key={idx} className="card-chunky p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="font-display font-bold text-lg text-ink">
                  Q{idx + 1}. {q.question}
                </h3>
                <span className="px-3 py-1 rounded-full bg-saffron text-white font-display text-xs font-bold shrink-0">
                  {q.confidenceScore}/100 • {q.englishLevel}
                </span>
              </div>

              <p className="text-sm font-semibold text-ink-muted">
                <strong className="text-ink">Your verbatim answer:</strong> {q.userTranscript}
              </p>

              <div className="p-4 rounded-2xl bg-teal-soft/75 border border-teal/25 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark">
                    Refined Answer (Your Voice Kept)
                  </span>
                  <button
                    onClick={() => playSarvamOrBrowserTTS(q.refinedAnswer, 'simran_en_customer', generateQuestionTTS)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-dark hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Listen
                  </button>
                </div>
                <p className="text-sm font-bold text-ink leading-relaxed">{q.refinedAnswer}</p>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-bold text-ink-muted">
                <span>
                  Fillers: <strong className="text-saffron">{q.fillerCount}</strong>{' '}
                  {q.fillersFound?.length ? `(${q.fillersFound.join(', ')})` : ''}
                </span>
                <span>Pace: {q.wpm} WPM</span>
                <span className="text-teal-dark">Tip: {q.tip}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setStep(0);
              setAnswers([]);
              setReport(null);
              setPhase('ask');
              setFollowUpAdded(false);
              lastSpokenStepRef.current = -1;
            }}
            className="btn-3d btn-cream px-5 py-3 text-sm inline-flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" /> Retry Free
          </button>
          <button onClick={onBack} className="btn-3d btn-saffron px-6 py-3 text-sm inline-flex items-center gap-2">
            Done • Streak Updated <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-full text-[11px] font-display font-bold border ${levelMeta.badgeClass}`}>
            {effectiveLevel} •{' '}
            {effectiveLevel === 'L1'
              ? '1 Q Immediate Coach'
              : effectiveLevel === 'L2'
              ? '4 Q HR Round'
              : '4 Q + Dynamic Follow-Up'}
          </span>
          <span className="px-3 py-1 rounded-full bg-white border-2 border-ink/12 text-xs font-extrabold text-ink">
            Q{step + 1} / {questions.length}
          </span>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2">
        {questions.map((_, i) => (
          <div
            key={i}
            className={`h-2 flex-1 rounded-full transition-colors ${
              i < step ? 'bg-teal' : i === step ? 'bg-saffron' : 'bg-sand'
            }`}
          />
        ))}
      </div>

      <div className="card-chunky p-6 sm:p-8 border-b-[6px] border-b-saffron space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-saffron">
              Chapter {chapterNumber}: {chapterTitle}
              {followUpAdded && step === questions.length - 1 ? ' • Dynamic AI Follow-Up' : ''}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-snug">
              {currentQuestion}
            </h2>
          </div>
          <button
            onClick={() => playSarvamOrBrowserTTS(currentQuestion, 'simran_en_customer', generateQuestionTTS)}
            title="Play Indian-English voice (Bulbul v4 Flash)"
            className="btn-3d btn-teal p-3 shrink-0"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="text-xs font-bold text-coral bg-rose-50 p-3 rounded-xl border border-rose-200">
            {error}
          </div>
        )}

        {phase === 'ask' && (
          <div className="space-y-3">
            <button
              onClick={startRecording}
              className="btn-3d btn-saffron w-full py-4 text-lg inline-flex items-center justify-center gap-2.5"
            >
              <Mic className="w-5 h-5" /> Record Your Answer (max {maxSecs}s)
            </button>
            <button
              onClick={() => setPhase('review')}
              className="w-full py-2 text-xs font-extrabold text-ink-muted hover:text-ink cursor-pointer"
            >
              No mic right now? Type your spoken response instead
            </button>
          </div>
        )}

        {phase === 'recording' && (
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-saffron-soft border-2 border-saffron/30 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AudioWave active color="bg-saffron" bars={9} height="h-8" />
                <div>
                  <div className="font-display font-bold text-ink">Listening...</div>
                  <div className="text-xs font-bold text-ink-muted">
                    Pause silently instead of fillers. Take your time.
                  </div>
                </div>
              </div>
              <span className="font-display text-2xl font-bold text-saffron">
                {seconds}s
              </span>
            </div>
            <button
              onClick={stopRecording}
              className="btn-3d btn-ink w-full py-4 text-lg inline-flex items-center justify-center gap-2"
            >
              <Square className="w-4 h-4 fill-current" /> Stop &amp; Transcribe Verbatim
            </button>
          </div>
        )}

        {phase === 'transcribing' && (
          <div className="py-10 text-center space-y-3">
            <AudioWave active color="bg-teal" bars={7} height="h-8" />
            <p className="font-display font-bold text-teal-dark">
              Transcribing verbatim with Saaras v4 (preserving fillers)...
            </p>
          </div>
        )}

        {phase === 'generating_followup' && (
          <div className="py-10 text-center space-y-2">
            <Sparkles className="w-7 h-7 text-saffron mx-auto animate-pulse" />
            <p className="font-display font-bold text-ink">
              Generating your personalized L3 follow-up question...
            </p>
          </div>
        )}

        {phase === 'evaluating' && (
          <div className="py-10 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-teal border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-display font-bold text-teal-dark">
              Scoring fluency, WPM &amp; Sarvam 105B clarity...
            </p>
          </div>
        )}

        {phase === 'review' && (
          <div className="space-y-4">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Verbatim transcript (edit only if a name/word was misheard):
            </label>
            <textarea
              value={currentTranscript}
              onChange={(e) => setCurrentTranscript(e.target.value)}
              rows={4}
              placeholder="Speak or type your answer naturally..."
              className="w-full p-4 rounded-2xl border-2 border-ink/15 bg-cream/50 text-sm font-semibold text-ink focus:outline-none focus:border-teal"
            />
            <div className="flex flex-wrap gap-3">
              <button
                onClick={startRecording}
                className="btn-3d btn-cream px-4 py-3 text-sm inline-flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" /> Re-record
              </button>
              <button
                onClick={handleNext}
                className="btn-3d btn-teal flex-1 py-3 text-base inline-flex items-center justify-center gap-2"
              >
                {step + 1 < questions.length ? (
                  <>Next Question <ArrowRight className="w-4 h-4" /></>
                ) : effectiveLevel === 'L3' && !followUpAdded ? (
                  <>Continue to AI Follow-Up <Sparkles className="w-4 h-4" /></>
                ) : (
                  <>Finish &amp; Get Scorecard <CheckCircle2 className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
