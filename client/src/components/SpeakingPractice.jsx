import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Mic, RotateCcw, Square, Sparkles, TrendingUp } from 'lucide-react';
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
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Journey
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
            Interview Speaking Mode
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Interview Intro Challenge
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Prompt: <em>"Walk me through a project you are proud of in 60 seconds."</em>
          </p>
        </div>

        {/* Recorder Control */}
        <div className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
          {!recording ? (
            <button
              onClick={startRecording}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium inline-flex items-center gap-2 transition"
            >
              <Mic className="w-4 h-4" /> Start Recording
            </button>
          ) : (
            <button
              onClick={stopRecording}
              className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium inline-flex items-center gap-2 transition"
            >
              <Square className="w-4 h-4" /> Stop ({seconds}s)
            </button>
          )}
          <span className="text-xs text-slate-500">
            {recording ? 'Listening... speak naturally.' : audioUrl ? 'Recording captured!' : 'Short 15–60s clips save credits.'}
          </span>
          {audioUrl && <audio controls src={audioUrl} className="h-8 ml-auto" />}
        </div>

        {/* Editable Transcript (auto-filled by Saaras in Live mode) */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">
            Transcript (Mock mode — edit freely to test Retry Loop)
          </label>
          <textarea
            rows={4}
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="flex justify-between items-center mt-2 text-xs text-slate-500">
            <span>Fillers detected locally: <strong>{countFillers(transcript)}</strong></span>
            <div className="flex gap-2">
              {feedback && (
                <button
                  onClick={() => setTranscript(feedback.upgradedVersion)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-medium inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Try Upgraded
                </button>
              )}
              <button
                onClick={handleAnalyze}
                disabled={loading || !transcript.trim()}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-medium inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loading ? 'Analyzing...' : 'Analyze Speaking'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900">Your Confidence Snapshot</h3>
            <div className="flex items-center gap-2">
              {delta !== null && (
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 ${delta >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  <TrendingUp className="w-3.5 h-3.5" />
                  {delta >= 0 ? `+${delta}` : delta} vs last attempt
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-semibold">
                {feedback.confidenceScore}/100
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-bold text-slate-900">{feedback.metrics.wpm}</div>
              <div className="text-xs text-slate-500">Words / min</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-bold text-slate-900">{feedback.metrics.fillerCount}</div>
              <div className="text-xs text-slate-500">Filler words</div>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-lg font-bold text-slate-900">{feedback.metrics.words}</div>
              <div className="text-xs text-slate-500">Total words</div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700 uppercase mb-1">
              Crisper Version (Your Voice Intact)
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