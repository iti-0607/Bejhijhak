import { useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  HeartHandshake,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  Coffee,
  Smile,
} from 'lucide-react';
import {
  generateQuestionTTS,
  submitSpeakingAttempt,
  transcribeAnswer,
} from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { AudioWave, ScoreBreakdown } from './SharedUI';
import { playSarvamOrBrowserTTS } from '../lib/audio';

const PERSONAS = [
  {
    id: 'friend',
    name: 'Friend (Aarav)',
    subtitle: 'Relaxed, supportive, zero pressure',
    icon: Smile,
    cardStyle: 'bg-mango-soft border-mango',
    prompts: {
      L1: 'Hey! Long time no talk. How was your weekend? Tell me one fun thing you did.',
      L2: 'I watched a great film last night—what is something you watched or read recently and why did you like it?',
      L3: 'Give me a 60-second story about a surprising moment this year that changed how you look at something.',
    },
  },
  {
    id: 'family',
    name: 'Mother / Family',
    subtitle: 'Warm, patient everyday comfort',
    icon: HeartHandshake,
    cardStyle: 'bg-saffron-soft border-orange-300',
    prompts: {
      L1: 'Beta, how was your day today? Tell me one good thing that happened.',
      L2: 'Can you explain what project you are working on right now, in simple words so I can picture it?',
      L3: 'Tell me about a big goal you are working toward this year and why it matters so much to you.',
    },
  },
  {
    id: 'colleague',
    name: 'Colleague (Neha)',
    subtitle: 'Friendly chai-break office talk',
    icon: Coffee,
    cardStyle: 'bg-teal-soft border-teal/40',
    prompts: {
      L1: 'Hey! Grabbing chai before the next call—how is your week going so far?',
      L2: 'I am picking up a new skill this quarter. Anything you recommend learning and why?',
      L3: 'Do you think remote work makes teams stronger long-term? Give me your honest take in 60 seconds.',
    },
  },
];

export default function EverydayPractice({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Everyday English',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];

  const [personaId, setPersonaId] = useState('friend');
  const [replyText, setReplyText] = useState('');
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState('');

  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const persona = PERSONAS.find((p) => p.id === personaId) || PERSONAS[0];
  const promptText = persona.prompts[effectiveLevel];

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
          setReplyText(res.transcript || '');
        } catch (err) {
          setError(`${err.message} — Type your reply below.`);
        }
      };
      mr.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError('Microphone unavailable — type your natural reply below.');
    }
  };

  const stopRecording = () => {
    if (mrRef.current && mrRef.current.state === 'recording') mrRef.current.stop();
  };

  const handleSend = async () => {
    if (!replyText.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await submitSpeakingAttempt({
        transcript: replyText,
        durationSeconds: Math.max(10, seconds || 18),
        scenario: `Everyday English with ${persona.name}`,
        trackKey: 'everyday',
        chapterNumber,
        chapterTitle,
        level: effectiveLevel,
        persona: personaId,
      });
      setFeedback(res);
      if (res.personaReply) {
        playSarvamOrBrowserTTS(res.personaReply, 'simran_en_customer', generateQuestionTTS);
      }
      if (onProgressUpdated) onProgressUpdated(res);
      if (res.trackCompletedNow && onGoalCompleted) onGoalCompleted('everyday', res);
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
          {effectiveLevel} • Everyday English • Ch {chapterNumber}
        </span>
      </div>

      {/* Safe Persona Picker */}
      <div className="grid sm:grid-cols-3 gap-3">
        {PERSONAS.map((p) => {
          const PIcon = p.icon;
          const active = p.id === personaId;
          return (
            <button
              key={p.id}
              onClick={() => {
                setPersonaId(p.id);
                setFeedback(null);
                setReplyText('');
              }}
              className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer flex items-center gap-3 ${
                active ? `${p.cardStyle} border-b-4 border-b-ink/25` : 'bg-white border-ink/10 hover:border-ink/25'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-white border border-ink/10 flex items-center justify-center shrink-0">
                <PIcon className="w-5 h-5 text-ink" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-ink">{p.name}</div>
                <div className="text-[11px] font-semibold text-ink-muted">{p.subtitle}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Chat Stage */}
      <div className="card-chunky p-6 space-y-5 border-b-[6px] border-b-mango">
        <div className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-cream border-2 border-ink/10">
          <div className="space-y-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-saffron-dark">
              {persona.name} says:
            </span>
            <p className="font-display text-xl font-bold text-ink leading-snug">
              &ldquo;{promptText}&rdquo;
            </p>
          </div>
          <button
            onClick={() => playSarvamOrBrowserTTS(promptText, 'simran_en_customer', generateQuestionTTS)}
            className="btn-3d btn-teal p-2.5 shrink-0"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!recording ? (
            <button onClick={startRecording} className="btn-3d btn-saffron px-4 py-2 text-xs inline-flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5" /> Speak Reply
            </button>
          ) : (
            <button onClick={stopRecording} className="btn-3d btn-ink px-4 py-2 text-xs inline-flex items-center gap-1.5">
              <Square className="w-3.5 h-3.5 fill-current" /> Stop ({seconds}s)
            </button>
          )}
          <AudioWave active={recording} color="bg-saffron" bars={6} height="h-5" />
          <span className="text-xs font-bold text-ink-muted">
            {effectiveLevel === 'L1'
              ? 'Keep it short & friendly (2–3 sentences)'
              : effectiveLevel === 'L2'
              ? 'Share a reason + follow-up question'
              : 'Aim for a 60-second story or opinion'}
          </span>
        </div>

        <textarea
          rows={3}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Say it naturally—no fancy words required..."
          className="w-full rounded-2xl border-2 border-ink/15 bg-cream/40 p-4 text-sm font-semibold focus:outline-none focus:border-saffron"
        />

        {error && <p className="text-xs font-bold text-coral">{error}</p>}

        <div className="flex justify-end">
          <button
            onClick={handleSend}
            disabled={loading || !replyText.trim()}
            className="btn-3d btn-saffron px-6 py-3 text-sm inline-flex items-center gap-2"
          >
            {loading ? 'Listening...' : <>Reply to {persona.name.split(' ')[0]} <CheckCircle2 className="w-4 h-4" /></>}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="space-y-4">
          {feedback.personaReply && (
            <div className="card-chunky p-5 bg-teal-soft/75 border-teal/30 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark">
                  {persona.name} replies:
                </div>
                <p className="font-display text-lg font-bold text-ink mt-0.5">
                  &ldquo;{feedback.personaReply}&rdquo;
                </p>
              </div>
              <button
                onClick={() =>
                  playSarvamOrBrowserTTS(feedback.personaReply, 'simran_en_customer', generateQuestionTTS)
                }
                className="btn-3d btn-teal p-2.5 shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          )}

          <ScoreBreakdown
            breakdown={feedback.breakdown}
            overallScore={feedback.confidenceScore}
            englishLevel={feedback.englishLevel}
            passScore={levelMeta.passScore}
          />

          <div className="card-chunky p-5 space-y-3">
            <p className="text-sm font-bold text-ink">
              <strong className="text-teal-dark">Smoother phrasing:</strong> {feedback.upgradedVersion}
            </p>
            <p className="text-sm font-bold text-ink-muted">
              <strong className="text-saffron-dark">Tip:</strong> {feedback.oneActionTip}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setFeedback(null)}
                className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Retry Free
              </button>
              <button onClick={onBack} className="btn-3d btn-teal px-5 py-2.5 text-sm">
                Back to Ladder
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
