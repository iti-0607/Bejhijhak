import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { generateQuestionTTS, transcribeAnswer, finishHRInterview } from '../services/api';

const HR_QUESTIONS = [
  'Tell me about yourself and your background.',
  'What is one project you are most proud of, and what was your role?',
  'Tell me about a time you faced a tough challenge or mistake, and how you handled it.',
  'Why do you want to join our team, and where do you see yourself in two years?',
];

export default function LiveHRInterview({ onBackToDashboard }) {
  const [step, setStep] = useState(0);
  const [phase, setPhase] = useState('ask'); // ask | recording | transcribing | review | evaluating | done
  const [seconds, setSeconds] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const lastSpokenStepRef = useRef(-1); // Prevents double TTS calls in React StrictMode

  const currentQuestion = HR_QUESTIONS[step];

  async function speakQuestion(text) {
    setError('');
    try {
      const { audioBase64, mock } = await generateQuestionTTS(text);
      if (audioBase64 && !mock) {
        const audio = new Audio(`data:audio/wav;base64,${audioBase64}`);
        await audio.play();
      } else if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-IN';
        window.speechSynthesis.speak(utter);
      }
    } catch (err) {
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-IN';
        window.speechSynthesis.speak(utter);
      } else {
        setError(err.message);
      }
    }
  }

  useEffect(() => {
    if (lastSpokenStepRef.current !== step) {
      lastSpokenStepRef.current = step;
      speakQuestion(currentQuestion);
    }
    return () => clearInterval(timerRef.current);
  }, [step, currentQuestion]);

  // Auto-stop at 28s to stay safely under Sarvam's 30s STT limit
  useEffect(() => {
    if (phase === 'recording' && seconds >= 28) {
      stopRecording();
    }
  }, [seconds, phase]);

  async function startRecording() {
    setError('');
    chunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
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
          setError(err.message);
          setPhase('ask');
        }
      };

      mr.start();
      setSeconds(0);
      setPhase('recording');
      timerRef.current = setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setError('Microphone permission denied. Please allow mic access.');
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  }

  async function nextQuestion() {
    const updated = [
      ...answers,
      {
        question: currentQuestion,
        transcript: currentTranscript.trim(),
        durationSeconds: Math.max(1, seconds),
      },
    ];
    setAnswers(updated);
    setCurrentTranscript('');

    if (step + 1 < HR_QUESTIONS.length) {
      setStep(step + 1);
      setPhase('ask');
    } else {
      setPhase('evaluating');
      try {
        const finalReport = await finishHRInterview(updated);
        setReport(finalReport);
        setPhase('done');
      } catch (err) {
        setError(err.message);
        setPhase('review');
      }
    }
  }

  if (phase === 'done' && report) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-6 font-['Nunito']">
        <div className="bg-[#0F766E] text-white border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A]">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-['Fredoka'] text-3xl font-bold">HR Round Complete</h2>
              <p className="text-white/90 mt-1">{report.summaryTip}</p>
            </div>
            <div className="text-right">
              <div className="font-['Fredoka'] text-4xl font-bold">{report.overallScore}/100</div>
              <div className="text-sm font-bold bg-white/20 px-3 py-1 rounded-full inline-block mt-1">
                Level: {report.englishLevel}
              </div>
            </div>
          </div>
          <div className="flex gap-6 mt-4 text-sm font-semibold">
            <span>Total Fillers: {report.totalFillers}</span>
            <span>Avg Pace: {report.avgWpm} WPM</span>
          </div>
        </div>

        <div className="space-y-4">
          {report.questions.map((q, idx) => (
            <div key={idx} className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-5 shadow-[3px_3px_0_#1B1D2A] space-y-3">
              <div className="flex justify-between items-start gap-2">
                <h3 className="font-['Fredoka'] font-bold text-lg text-[#1B1D2A]">
                  Q{idx + 1}. {q.question}
                </h3>
                <span className="shrink-0 text-xs font-bold px-2.5 py-1 rounded-full bg-[#E76F51] text-white">
                  {q.confidenceScore}/100 · {q.englishLevel}
                </span>
              </div>
              <p className="text-sm text-[#1B1D2A]/75">
                <strong>Your answer:</strong> {q.userTranscript || '(empty)'}
              </p>
              <div className="bg-[#E6F4F1] border border-[#0F766E]/30 rounded-xl p-3 text-sm text-[#1B1D2A]">
                <strong className="text-[#0F766E]">Refined confident version:</strong> {q.refinedAnswer}
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-bold text-[#1B1D2A]/70">
                <span>Fillers: {q.fillerCount} {q.fillersFound?.length ? `(${q.fillersFound.join(', ')})` : ''}</span>
                <span>Pace: {q.wpm} WPM</span>
                <span className="text-[#E76F51]">Tip: {q.tip}</span>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onBackToDashboard}
          className="px-6 py-3 rounded-xl bg-[#E76F51] text-white font-['Fredoka'] font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] cursor-pointer"
        >
          Back to Dashboard (Streak Updated!)
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6 font-['Nunito']">
      <div className="flex items-center justify-between">
        <button onClick={onBackToDashboard} className="text-sm font-bold text-[#1B1D2A]/70 hover:text-[#1B1D2A] cursor-pointer">
          ← Back to Dashboard
        </button>
        <span className="text-sm font-bold px-3 py-1 rounded-full bg-[#FFFBF2] border-2 border-[#1B1D2A]">
          Question {step + 1} of {HR_QUESTIONS.length}
        </span>
      </div>

      <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A] space-y-5">
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-['Fredoka'] text-2xl font-bold text-[#1B1D2A]">{currentQuestion}</h2>
          <button
            onClick={() => speakQuestion(currentQuestion)}
            title="Replay question audio"
            className="p-2.5 rounded-xl bg-[#0F766E] text-white border-2 border-[#1B1D2A] shrink-0 cursor-pointer"
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>

        {error && <div className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">{error}</div>}

        {phase === 'ask' && (
          <button
            onClick={startRecording}
            className="w-full py-4 rounded-xl bg-[#E76F51] text-white font-['Fredoka'] text-lg font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Mic className="w-5 h-5" /> Record Your Answer (max 28s)
          </button>
        )}

        {phase === 'recording' && (
          <button
            onClick={stopRecording}
            className="w-full py-4 rounded-xl bg-[#1B1D2A] text-white font-['Fredoka'] text-lg font-bold border-2 border-[#1B1D2A] flex items-center justify-center gap-2 animate-pulse cursor-pointer"
          >
            <Square className="w-5 h-5 fill-current" /> Stop & Transcribe ({seconds}s / 28s)
          </button>
        )}

        {phase === 'transcribing' && (
          <div className="py-6 text-center font-bold text-[#0F766E]">
            Transcribing your voice verbatim with Saaras v4...
          </div>
        )}

        {phase === 'evaluating' && (
          <div className="py-6 text-center font-bold text-[#0F766E]">
            Evaluating your full HR round with Sarvam 105B...
          </div>
        )}

        {phase === 'review' && (
          <div className="space-y-4">
            <label className="block text-sm font-bold text-[#1B1D2A]/70">
              Your verbatim transcript (edit only if a name/word was misheard):
            </label>
            <textarea
              value={currentTranscript}
              onChange={(e) => setCurrentTranscript(e.target.value)}
              rows={4}
              className="w-full p-3 rounded-xl border-2 border-[#1B1D2A] bg-white text-[#1B1D2A]"
            />
            <div className="flex gap-3">
              <button
                onClick={startRecording}
                className="px-4 py-3 rounded-xl bg-[#FFFBF2] border-2 border-[#1B1D2A] font-bold flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" /> Re-record
              </button>
              <button
                onClick={nextQuestion}
                className="flex-1 py-3 rounded-xl bg-[#0F766E] text-white font-['Fredoka'] font-bold border-2 border-[#1B1D2A] shadow-[3px_3px_0_#1B1D2A] flex items-center justify-center gap-2 cursor-pointer"
              >
                {step + 1 < HR_QUESTIONS.length ? (
                  <>Next Question <ArrowRight className="w-4 h-4" /></>
                ) : (
                  <>Finish & Get Scorecard <CheckCircle2 className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}