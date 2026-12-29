import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Mic,
  Square,
  Users,
  Volume2,
  Calendar,
  Send,
  RotateCcw,
} from 'lucide-react';
import {
  fetchGDSlots,
  generateQuestionTTS,
  submitGDTurn,
  toggleGDSlot,
  transcribeAnswer,
} from '../services/api';
import { LEVEL_META, normalizeLevel } from '../lib/trackConfig';
import { AudioWave, ScoreBreakdown } from './SharedUI';
import { playSarvamOrBrowserTTS } from '../lib/audio';

const GD_TOPICS = [
  {
    id: 'ai-jobs',
    title: 'Will AI Create More Jobs Than It Replaces in India?',
    hint: 'Enter with a clear stand, then respond to Ananya & Rohan.',
  },
  {
    id: 'wfh-office',
    title: 'Hybrid Work vs. 5-Day Office for Young Professionals',
    hint: 'Balance mentorship & team energy with focus & commute.',
  },
  {
    id: 'degrees-skills',
    title: 'Are Traditional College Degrees Losing Value?',
    hint: 'Weigh structured campus ecosystems against real portfolios.',
  },
];

export default function GDPractice({
  level = 'L1',
  chapterNumber = 1,
  chapterTitle = 'Group Discussion',
  onBack,
  onProgressUpdated,
  onGoalCompleted,
}) {
  const effectiveLevel = normalizeLevel(level);
  const levelMeta = LEVEL_META[effectiveLevel];

  const [tab, setTab] = useState('ai'); // 'ai' | 'community'
  const [topicId, setTopicId] = useState(GD_TOPICS[(chapterNumber - 1) % GD_TOPICS.length].id);
  const [turns, setTurns] = useState([]);
  const [inputText, setInputText] = useState('');
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [loading, setLoading] = useState(false);
  const [finalResult, setFinalResult] = useState(null);
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');

  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const selectedTopic = GD_TOPICS.find((t) => t.id === topicId) || GD_TOPICS[0];

  useEffect(() => {
    if (tab === 'community') {
      fetchGDSlots()
        .then((res) => setSlots(res.slots || []))
        .catch(() => {});
    }
  }, [tab]);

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
          setInputText(res.transcript || '');
        } catch (err) {
          setError(`${err.message} — Type your GD point below.`);
        }
      };
      mr.start();
      setSeconds(0);
      setRecording(true);
      timerRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } catch {
      setError('Mic unavailable — type your GD point below to join the table!');
    }
  };

  const stopRecording = () => {
    if (mrRef.current && mrRef.current.state === 'recording') mrRef.current.stop();
  };

  const handleSubmitTurn = async (finalize = false) => {
    if (!inputText.trim()) {
      setError('Share your point aloud or type it first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await submitGDTurn({
        topicId,
        userTurn: inputText.trim(),
        durationSeconds: Math.max(12, seconds || 20),
        turnNumber: turns.length + 1,
        chapterNumber,
        chapterTitle,
        level: effectiveLevel,
        finalize,
      });

      setTurns((prev) => [
        ...prev,
        {
          user: inputText.trim(),
          agreePeer: res.agreePeer,
          challengePeer: res.challengePeer,
          tip: res.oneActionTip,
        },
      ]);
      setInputText('');

      if (finalize) {
        setFinalResult(res);
        if (onProgressUpdated) onProgressUpdated(res);
        if (res.trackCompletedNow && onGoalCompleted) onGoalCompleted('gd', res);
      } else {
        playSarvamOrBrowserTTS(res.challengePeer.text, 'simran_en_customer', generateQuestionTTS);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSlot = async (slotId) => {
    try {
      const res = await toggleGDSlot(slotId);
      setSlots(res.slots || []);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-muted hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex gap-2 p-1 rounded-2xl bg-cream-deep border border-ink/10">
          <button
            onClick={() => setTab('ai')}
            className={`px-4 py-1.5 rounded-xl text-xs font-display font-bold cursor-pointer transition ${
              tab === 'ai' ? 'bg-teal text-white shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Phase 1: AI Mode
          </button>
          <button
            onClick={() => setTab('community')}
            className={`px-4 py-1.5 rounded-xl text-xs font-display font-bold cursor-pointer transition ${
              tab === 'community' ? 'bg-saffron text-white shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Phase 2: Live Lobby
          </button>
        </div>
      </div>

      {tab === 'ai' ? (
        <div className="space-y-5">
          {/* Topic Selector */}
          <div className="card-chunky p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-dark">
                Pick Your GD Topic • 2 AI Peers (Agree + Challenge)
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold border ${levelMeta.badgeClass}`}>
                {effectiveLevel} • Pass {levelMeta.passScore}+
              </span>
            </div>

            <div className="grid sm:grid-cols-3 gap-2.5">
              {GD_TOPICS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTopicId(t.id);
                    setTurns([]);
                    setFinalResult(null);
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left text-xs font-bold leading-snug cursor-pointer transition ${
                    t.id === topicId
                      ? 'bg-teal-soft border-teal border-b-4 border-b-teal-dark text-ink'
                      : 'bg-cream/50 border-ink/10 text-ink-muted hover:border-teal/40'
                  }`}
                >
                  {t.title}
                </button>
              ))}
            </div>

            <p className="text-xs font-semibold text-ink-muted">
              <strong className="text-ink">Goal:</strong> {selectedTopic.hint}
            </p>
          </div>

          {/* Conversation Stage */}
          {turns.length > 0 && (
            <div className="space-y-3">
              {turns.map((turn, idx) => (
                <div key={idx} className="space-y-2.5 animate-fade-up">
                  <div className="ml-auto max-w-[85%] bg-ink text-white rounded-2xl rounded-tr-sm p-4 text-sm font-semibold">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-mango mb-1">
                      You (Turn {idx + 1})
                    </div>
                    {turn.user}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="bg-teal-soft border-2 border-teal/25 rounded-2xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-teal-dark">
                          {turn.agreePeer.name}
                        </span>
                        <button
                          onClick={() =>
                            playSarvamOrBrowserTTS(turn.agreePeer.text, 'simran_en_customer', generateQuestionTTS)
                          }
                          className="p-1 rounded-lg bg-white text-teal-dark cursor-pointer"
                          title="Play voice (Bulbul v4 Flash)"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-ink leading-relaxed">
                        {turn.agreePeer.text}
                      </p>
                    </div>

                    <div className="bg-saffron-soft border-2 border-orange-200 rounded-2xl p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-saffron-dark">
                          {turn.challengePeer.name}
                        </span>
                        <button
                          onClick={() =>
                            playSarvamOrBrowserTTS(turn.challengePeer.text, 'simran_en_customer', generateQuestionTTS)
                          }
                          className="p-1 rounded-lg bg-white text-saffron-dark cursor-pointer"
                          title="Play voice (Bulbul v4 Flash)"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-ink leading-relaxed">
                        {turn.challengePeer.text}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Input Box */}
          {!finalResult ? (
            <div className="card-chunky p-5 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                {!recording ? (
                  <button onClick={startRecording} className="btn-3d btn-saffron px-4 py-2 text-xs inline-flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5" /> Speak Turn
                  </button>
                ) : (
                  <button onClick={stopRecording} className="btn-3d btn-ink px-4 py-2 text-xs inline-flex items-center gap-1.5">
                    <Square className="w-3.5 h-3.5 fill-current" /> Stop ({seconds}s)
                  </button>
                )}
                <AudioWave active={recording} color="bg-teal" bars={6} height="h-5" />
                <span className="text-xs font-bold text-ink-muted ml-auto">
                  Jump in to agree, disagree politely, or summarize
                </span>
              </div>

              <textarea
                rows={3}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder='e.g., "I see Rohan’s point, and to summarize both angles I think upskilling matters most..."'
                className="w-full rounded-2xl border-2 border-ink/15 bg-cream/40 p-3.5 text-sm font-semibold focus:outline-none focus:border-teal"
              />

              {error && <p className="text-xs font-bold text-coral">{error}</p>}

              <div className="flex flex-wrap gap-2.5 justify-end">
                <button
                  onClick={() => handleSubmitTurn(false)}
                  disabled={loading}
                  className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" /> Reply &amp; Hear Peers
                </button>
                <button
                  onClick={() => handleSubmitTurn(true)}
                  disabled={loading}
                  className="btn-3d btn-teal px-5 py-2.5 text-sm inline-flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Finish &amp; Score GD
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <ScoreBreakdown
                breakdown={finalResult.breakdown}
                overallScore={finalResult.confidenceScore}
                englishLevel={finalResult.englishLevel}
                passScore={levelMeta.passScore}
              />
              <div className="card-chunky p-5 space-y-3">
                <p className="text-sm font-bold text-ink">
                  <strong className="text-teal-dark">Refined Turn:</strong> {finalResult.refinedAnswer}
                </p>
                <p className="text-sm font-bold text-ink-muted">
                  <strong className="text-saffron-dark">Tip:</strong> {finalResult.oneActionTip}
                </p>
                <div className="flex gap-3 pt-1">
                  <button
                    onClick={() => {
                      setFinalResult(null);
                      setTurns([]);
                    }}
                    className="btn-3d btn-cream px-4 py-2.5 text-sm inline-flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-4 h-4" /> New Debate
                  </button>
                  <button onClick={onBack} className="btn-3d btn-saffron px-5 py-2.5 text-sm">
                    Back to Ladder
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Phase 2: Community GD Slot Lobby */
        <div className="space-y-4">
          <div className="card-chunky p-6 bg-gradient-to-r from-saffron-soft to-mango-soft border-b-[5px] border-b-saffron">
            <h2 className="font-display text-2xl font-bold text-ink">
              Live Peer GD Lobby (Community)
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              Coordinate calm, judgment-free live group discussions with fellow learners across India.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {slots.map((slot) => (
              <div key={slot.id} className="card-chunky p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-teal-soft text-teal-dark text-[11px] font-extrabold">
                      {slot.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-ink-muted">
                      <Calendar className="w-3.5 h-3.5" /> {slot.time}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-ink">{slot.title}</h3>
                  <p className="text-xs font-semibold text-ink-muted">
                    Topic: <strong className="text-ink">{slot.topic}</strong>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-ink/8">
                  <div className="text-xs font-bold text-ink-muted inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-teal" />
                    {slot.spots}/{slot.maxSpots} joined • Host: {slot.host}
                  </div>
                  <button
                    onClick={() => handleToggleSlot(slot.id)}
                    className={`btn-3d px-4 py-2 text-xs ${slot.joined ? 'btn-teal' : 'btn-saffron'}`}
                  >
                    {slot.joined ? 'Seat Saved ✓' : 'Reserve Seat'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
