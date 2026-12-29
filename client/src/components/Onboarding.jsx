import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Check, Clock, Calendar } from 'lucide-react';
import { LEVEL_META, TRACK_INFO, TRACK_ORDER } from '../lib/trackConfig';

const DAILY_TIME_OPTIONS = [10, 20, 30, 40, 60];

export default function Onboarding({ onComplete, initialProfile = null, onCancel = null }) {
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState(
    initialProfile?.level === 'L1' || initialProfile?.level === 'L2' || initialProfile?.level === 'L3'
      ? initialProfile.level
      : 'L1'
  );
  const [language, setLanguage] = useState(initialProfile?.language || 'hinglish');
  const [dailyMins, setDailyMins] = useState(
    DAILY_TIME_OPTIONS.includes(initialProfile?.dailyMins) ? initialProfile.dailyMins : 20
  );
  const [selectedGoals, setSelectedGoals] = useState(
    initialProfile?.goals?.length ? initialProfile.goals : ['interview']
  );
  const [deadlines, setDeadlines] = useState({
    interview: 2,
    presentation: 3,
    gd: 2,
    workplace: 4,
    everyday: 6,
    writing: 3,
    ...(initialProfile?.deadlines || {}),
  });

  const toggleGoal = (id) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const moveGoal = (idx, dir) => {
    setSelectedGoals((prev) => {
      const next = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  // Live preview of share % using urgency = 1 / deadlineMonths
  const sharePreview = useMemo(() => {
    const weights = selectedGoals.map((track) => ({
      track,
      w: 1 / Math.max(1, Math.min(6, Number(deadlines[track]) || 3)),
    }));
    const sum = weights.reduce((a, b) => a + b.w, 0) || 1;
    let allocated = 0;
    const out = {};
    weights.forEach((item, idx) => {
      const pct = idx === weights.length - 1 ? 100 - allocated : Math.round((item.w / sum) * 100);
      allocated += pct;
      out[item.track] = pct;
    });
    return out;
  }, [selectedGoals, deadlines]);

  const scheduleStyleText = useMemo(() => {
    if (selectedGoals.length === 1) {
      return `Every day is focused purely on ${TRACK_INFO[selectedGoals[0]].name} (${dailyMins} min/day).`;
    }
    const hasSpeaking = selectedGoals.some((k) => TRACK_INFO[k].category === 'speaking');
    const hasLight = selectedGoals.some((k) => TRACK_INFO[k].category !== 'speaking');
    if (dailyMins >= 20 && hasSpeaking && hasLight) {
      return `2 complementary blocks/day (1 speaking + 1 dialogue/writing) inside ${dailyMins} min/day.`;
    }
    return `1 focused track per day rotating across the week (${dailyMins} min full blocks, never chopped).`;
  }, [selectedGoals, dailyMins]);

  const handleFinish = () => {
    if (selectedGoals.length === 0) return;
    onComplete({
      level,
      language,
      dailyMins,
      goals: selectedGoals,
      deadlines,
      deadlinesMonths: deadlines,
    });
  };

  return (
    <div className="max-w-3xl mx-auto card-chunky p-6 sm:p-8 lg:p-9 shadow-xl shadow-orange-100/60 animate-fade-up space-y-6">
      {/* Step Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="px-3.5 py-1 rounded-full bg-saffron-soft border-2 border-orange-200 text-saffron-dark font-display font-bold text-xs uppercase tracking-wide">
            Step {step} of 3
          </span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs font-bold text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>
        <div className="flex gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                s <= step ? 'w-12 bg-saffron' : 'w-8 bg-ink/10'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Step 1: Level & Daily Time */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Where are you starting today?
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              No exam or judgment—we just match chapter depth and pass thresholds to your comfort.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            {['L1', 'L2', 'L3'].map((code) => {
              const meta = LEVEL_META[code];
              const active = level === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLevel(code)}
                  className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                    active
                      ? 'border-saffron border-b-4 border-b-saffron-dark bg-saffron-soft/75 -translate-y-0.5'
                      : 'border-ink/10 hover:border-ink/25 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-display font-bold border ${meta.badgeClass}`}
                      >
                        {code}
                      </span>
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-ink-muted">
                        Pass ≥ {meta.passScore}
                      </span>
                    </div>
                    <div className="font-display font-bold text-ink text-base leading-snug">
                      {meta.title}
                    </div>
                    <div className="text-xs font-semibold text-ink-muted mt-1 leading-relaxed">
                      {meta.desc}
                    </div>
                  </div>
                  <div className="text-[11px] font-extrabold text-saffron">{meta.hindiHint}</div>
                </button>
              );
            })}
          </div>

          {/* Daily Time Budget */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-sm font-extrabold text-ink">
              <Clock className="w-4 h-4 text-teal" /> Daily Time Budget
            </label>
            <div className="grid grid-cols-5 gap-2">
              {DAILY_TIME_OPTIONS.map((mins) => {
                const active = dailyMins === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => setDailyMins(mins)}
                    className={`py-3 px-2 rounded-2xl border-2 text-center transition cursor-pointer ${
                      active
                        ? 'bg-teal text-white border-teal-dark border-b-4'
                        : 'bg-cream/60 border-ink/10 text-ink hover:border-teal/50'
                    }`}
                  >
                    <div className="font-display text-lg font-bold leading-none">{mins}</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${active ? 'text-white/85' : 'text-ink-muted'}`}>
                      min/day
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-semibold text-ink-muted">
              Weekly budget: <strong className="text-ink">{dailyMins * 7} minutes/week</strong> allocated in real, un-chopped sessions.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wide text-ink-muted mb-1.5">
                Coaching Cue Language
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'hinglish', label: 'Hinglish + EN' },
                  { id: 'english', label: 'Simple English' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setLanguage(opt.id)}
                    className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold cursor-pointer transition ${
                      language === opt.id
                        ? 'border-ink bg-ink text-white'
                        : 'border-ink/12 bg-white text-ink hover:border-ink/30'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="btn-3d btn-saffron w-full py-3.5 text-lg inline-flex items-center justify-center gap-2"
          >
            Pick My Target Tracks <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Step 2: Strict Target Track Selection */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Which track(s) matter right now?
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              Strict zero-clutter rule: unselected tracks stay <strong>completely hidden</strong> from your Dashboard & Journey.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {TRACK_ORDER.map((key) => {
              const info = TRACK_INFO[key];
              const Icon = info.icon;
              const active = selectedGoals.includes(key);
              const priorityIndex = selectedGoals.indexOf(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleGoal(key)}
                  className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition cursor-pointer ${
                    active
                      ? 'border-saffron border-b-4 border-b-saffron-dark bg-saffron-soft/65'
                      : 'border-ink/10 hover:border-ink/25 bg-white'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${info.iconBox}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-ink text-base">{info.name}</span>
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 text-xs font-bold ${
                          active
                            ? 'bg-saffron border-saffron text-white'
                            : 'border-ink/20 bg-white'
                        }`}
                      >
                        {active ? priorityIndex + 1 : ''}
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-ink-muted mt-0.5 leading-snug">
                      {info.desc}
                    </p>
                    <span className="inline-block mt-1.5 text-[10px] font-extrabold uppercase tracking-wider text-ink/55">
                      Min session floor: {info.floorMins}m (full {info.fullMins}m)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="btn-3d btn-cream px-5 py-3.5 text-sm inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              disabled={selectedGoals.length === 0}
              onClick={() => setStep(3)}
              className="btn-3d btn-saffron flex-1 py-3.5 text-lg inline-flex items-center justify-center gap-2"
            >
              Set Priority & Deadlines ({selectedGoals.length}) <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Priority Order & Deadlines */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Order priority &amp; deadlines
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              Urgency weight = <code className="bg-cream-deep px-1.5 py-0.5 rounded font-bold text-ink">1 / deadlineMonths</code>, normalized to 100%.
            </p>
          </div>

          <div className="space-y-3">
            {selectedGoals.map((goalId, idx) => {
              const info = TRACK_INFO[goalId];
              const Icon = info.icon;
              return (
                <div
                  key={goalId}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-4 bg-cream/70 rounded-2xl border-2 border-ink/10"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveGoal(idx, -1)}
                        className="p-0.5 rounded hover:bg-sand disabled:opacity-25 cursor-pointer"
                        title="Move up priority"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === selectedGoals.length - 1}
                        onClick={() => moveGoal(idx, 1)}
                        className="p-0.5 rounded hover:bg-sand disabled:opacity-25 cursor-pointer"
                        title="Move down priority"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${info.iconBox}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-display font-bold text-ink text-sm sm:text-base flex items-center gap-2">
                        #{idx + 1} {info.name}
                        <span className="px-2 py-0.5 rounded-full bg-white border border-ink/10 text-[11px] font-extrabold text-teal-dark">
                          {sharePreview[goalId] || 0}%
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-ink-muted">
                        Min {info.floorMins} min/session • Full {info.fullMins} min
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <Calendar className="w-3.5 h-3.5 text-ink-muted mr-1 hidden sm:block" />
                    {[1, 2, 3, 4, 5, 6].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDeadlines({ ...deadlines, [goalId]: m })}
                        className={`w-8 h-8 rounded-xl text-xs font-display font-bold border-2 cursor-pointer transition ${
                          Number(deadlines[goalId]) === m
                            ? 'bg-saffron text-white border-saffron-dark'
                            : 'bg-white border-ink/12 text-ink hover:border-saffron/50'
                        }`}
                        title={`${m} month${m > 1 ? 's' : ''}`}
                      >
                        {m}m
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Schedule Algorithm Preview */}
          <div className="p-4 rounded-2xl bg-teal-soft/80 border-2 border-teal/25 flex items-start gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal text-white flex items-center justify-center shrink-0 mt-0.5">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-teal-dark">
                Your Smart Weekly Rotation Preview
              </div>
              <p className="text-xs font-semibold text-ink/80 mt-0.5 leading-relaxed">
                {scheduleStyleText}
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="btn-3d btn-cream px-5 py-3.5 text-sm inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="btn-3d btn-teal flex-1 py-3.5 text-lg inline-flex items-center justify-center gap-2"
            >
              Generate My Roadmap <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
