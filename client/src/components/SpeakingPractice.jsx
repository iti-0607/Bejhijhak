import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mic, RotateCcw, Square, TrendingUp } from 'lucide-react';
import { submitSpeakingAttempt } from '../services/api';

const FILLERS = ['um', 'uh', 'basically', 'like', 'actually', 'you know'];

function countFillers(text) {
  const lower = text.toLowerCase();
  return FILLERS.reduce((acc, word) => {
    const matches = lower.match(new RegExp(`\\b${word}\\b`, 'g'));
    return acc + (matches ? matches.length : 0);
  }, 0);
}

export default function SpeakingPractice({ onBack, onUsageChange }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState(null);
  const [transcript, setTranscript] = useState(
    'Um basically I worked on a project where like I built a web app and uh actually it helped students track their tasks.'
  );
  const [feedback, setFeedback] = useState(null);
  const [previousAttempt, setPreviousAttempt] = useState(null);
  const [loading, setLoading] = useState(false);

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      alert('Microphone permission denied or unavailable. You can still test with the transcript box below.');
    }
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    setRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleAnalyze = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    try {
      if (feedback) setPreviousAttempt(feedback);
      const res = await submitSpeakingAttempt({
        transcript,
        durationSeconds: Math.max(10, seconds || 15),
        fillerCount: countFillers(transcript),
        scenario: 'Interview Intro Challenge',
      });
      setFeedback(res.data);
      if (onUsageChange) onUsageChange();
    } catch (err) {
      console.error('Speaking analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const delta =
    previousAttempt && feedback
      ? feedback.confidenceScore - previousAttempt.confidenceScore
      : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink/60 hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Journey
      </button>

      <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-saffron p-6 md:p-7 shadow-lg shadow-orange-100/50 space-y-5">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-orange-50 border-2 border-orange-200 text-saffron font-display font-bold text-xs uppercase tracking-wide">
            Interview Speaking Mode
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink mt-2">
            Interview Intro Challenge
          </h2>
          <p className="text-sm font-semibold text-ink/65 mt-1">
            Prompt: <em>"Walk me through a project you are proud of in 60 seconds."</em>
          </p>
        </div>

        {/* Recorder Control */}
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-cream border-2 border-ink/10">
          {!recording ? (
            <button
              onClick={startRecording}
              className="px-5 py-2.5 rounded-xl bg-saffron hover:bg-saffron/95 border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white text-sm font-display font-bold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Mic className="w-4 h-4" /> Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 border-b-4 border-rose-800 active:border-b-0 active:translate-y-0.5 text-white text-sm font-display font-bold inline-flex items-center gap-2 transition cursor-pointer"
            >
              <Square className="w-4 h-4" /> Stop ({seconds}s)
            </button>
          )}
          <span className="text-xs font-bold text-ink/60">
            {recording
              ? 'Listening... speak naturally.'
              : audioUrl
              ? 'Recording captured!'
              : 'Short 15–60s clips save credits.'}
          </span>
          {audioUrl && <audio controls src={audioUrl} className="h-8 ml-auto" />}
        </div>

        {/* Editable Transcript */}
        <div>
          <label className="block text-[11px] font-extrabold text-ink/50 uppercase tracking-wider mb-1.5">
            Transcript (Mock mode — edit freely to test Retry Loop)
          </label>
          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full rounded-2xl border-2 border-ink/15 bg-cream/60 p-4 text-sm font-semibold text-ink focus:outline-none focus:border-saffron"
          />
          <div className="flex flex-wrap justify-between items-center gap-3 mt-3 text-xs font-bold text-ink/60">
            <span>
              Fillers detected locally:{' '}
              <strong className="text-saffron">{countFillers(transcript)}</strong>
            </span>
            <div className="flex gap-2.5">
              {feedback && (
                <button
                  onClick={() => setTranscript(feedback.upgradedVersion)}
                  className="px-4 py-2 rounded-xl border-2 border-ink/15 hover:border-ink/30 text-ink font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Try Upgraded
                </button>
              )}
              <button
                onClick={handleAnalyze}
                disabled={loading || !transcript.trim()}
                className="px-5 py-2 rounded-xl bg-saffron hover:bg-saffron/95 disabled:bg-ink/20 disabled:border-ink/25 border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {loading ? 'Analyzing...' : 'Analyze Speaking'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="bg-ink text-white rounded-3xl border-b-[6px] border-b-teal p-6 md:p-7 space-y-5 shadow-xl shadow-orange-100/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-white">Your Confidence Snapshot</h3>
            <div className="flex items-center gap-2">
              {delta !== null && (
                <span
                  className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1 ${
                    delta >= 0 ? 'bg-teal text-white' : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  {delta >= 0 ? `+${delta}` : delta} vs last attempt
                </span>
              )}
              <span className="px-3.5 py-1 rounded-full bg-mango text-ink text-sm font-display font-bold">
                {feedback.confidenceScore}/100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
              <div className="font-display text-2xl font-bold text-white">{feedback.metrics.wpm}</div>
              <div className="text-xs font-bold text-white/60">Words / min</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
              <div className="font-display text-2xl font-bold text-mango">
                {feedback.metrics.fillerCount}
              </div>
              <div className="text-xs font-bold text-white/60">Filler words</div>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10">
              <div className="font-display text-2xl font-bold text-white">
                {feedback.metrics.words}
              </div>
              <div className="text-xs font-bold text-white/60">Total words</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white text-ink space-y-1">
            <p className="text-[11px] font-extrabold text-teal uppercase tracking-wider">
              Crisper Version (Your Voice Intact)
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