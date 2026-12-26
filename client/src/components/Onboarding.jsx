import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

const GOALS = [
  { id: 'interview', label: 'Interview Ready', desc: 'HR, tech intros, project walkthroughs' },
  { id: 'presentation', label: 'Presentation Ready', desc: 'Public speaking & Q&A confidence' },
  { id: 'gd', label: 'Group Discussion', desc: 'Entering, agreeing, disagreeing naturally' },
  { id: 'workplace', label: 'Workplace Ready', desc: 'Meetings, updates, manager chats' },
  { id: 'everyday', label: 'Everyday English', desc: 'Casual talk & spontaneous speaking' },
  { id: 'writing', label: 'Professional Writing', desc: 'Unaided emails, Slack & LinkedIn' },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(1);
  const [level, setLevel] = useState('intermediate');
  const [language, setLanguage] = useState('hinglish');
  const [dailyMins, setDailyMins] = useState(20);
  const [selectedGoals, setSelectedGoals] = useState(['interview', 'workplace', 'everyday']);
  const [deadlines, setDeadlines] = useState({
    interview: 2,
    presentation: 3,
    gd: 2,
    workplace: 4,
    everyday: 6,
    writing: 3,
  });

  const toggleGoal = (id) => {
    setSelectedGoals((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleFinish = () => {
    if (selectedGoals.length === 0) return;
    onComplete({
      level,
      language,
      dailyMins,
      goals: selectedGoals,
      deadlinesMonths: deadlines,
      weaknessMap: {
        interview: level === 'beginner' ? 0.8 : 0.4,
        presentation: 0.5,
        gd: 0.4,
        workplace: 0.3,
        everyday: 0.2,
        writing: 0.3,
      },
    });
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-ink/15 p-6 md:p-8 shadow-xl shadow-orange-100/50">
      {/* Progress Header — Clean, no Sparkles icon */}
      <div className="flex items-center justify-between mb-6">
        <span className="inline-block px-3.5 py-1 rounded-full bg-orange-50 border-2 border-orange-200 text-saffron font-display font-bold text-xs uppercase tracking-wide">
          Step {step} of 3
        </span>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 w-10 rounded-full transition-colors ${
                s <= step ? 'bg-saffron' : 'bg-ink/10'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              Let's understand your starting point
            </h2>
            <p className="text-sm font-semibold text-ink/60 mt-1">
              No tests or judgment — just enough to build a journey that fits you.
            </p>
          </div>

          <div>
            <label className="block text-sm font-bold text-ink mb-2.5">
              Current speaking comfort
            </label>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { id: 'beginner', title: 'Hesitant', sub: 'Understand well, freeze when speaking' },
                { id: 'intermediate', title: 'Getting There', sub: 'Can speak, lose flow under pressure' },
                { id: 'confident', title: 'Refining', sub: 'Comfortable, want leadership polish' },
              ].map((item) => {
                const active = level === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLevel(item.id)}
                    className={`p-4 rounded-2xl border-2 text-left transition cursor-pointer ${
                      active
                        ? 'border-saffron border-b-4 border-b-saffron-dark bg-orange-50/70'
                        : 'border-ink/10 hover:border-ink/25 bg-white'
                    }`}
                  >
                    <div className={`font-display font-bold text-base ${active ? 'text-saffron-dark' : 'text-ink'}`}>
                      {item.title}
                    </div>
                    <div className="text-xs font-semibold text-ink/60 mt-1 leading-snug">
                      {item.sub}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Preferred coaching style
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border-2 border-ink/15 px-3.5 py-2.5 text-sm font-bold text-ink bg-white focus:outline-none focus:border-saffron"
              >
                <option value="english">Simple English</option>
                <option value="hinglish">English + Hinglish cues</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-ink mb-2">
                Daily time available
              </label>
              <select
                value={dailyMins}
                onChange={(e) => setDailyMins(Number(e.target.value))}
                className="w-full rounded-xl border-2 border-ink/15 px-3.5 py-2.5 text-sm font-bold text-ink bg-white focus:outline-none focus:border-saffron"
              >
                <option value={10}>10 mins / day</option>
                <option value={20}>20 mins / day</option>
                <option value={30}>30 mins / day</option>
                <option value={45}>45 mins / day</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full bg-saffron hover:bg-saffron/95 border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold text-lg py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
          >
            Choose My Goals <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              What do you want to master?
            </h2>
            <p className="text-sm font-semibold text-ink/60 mt-1">
              Select all that matter to you right now.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {GOALS.map((g) => {
              const active = selectedGoals.includes(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => toggleGoal(g.id)}
                  className={`p-4 rounded-2xl border-2 text-left flex items-start justify-between gap-2 transition cursor-pointer ${
                    active
                      ? 'border-saffron border-b-4 border-b-saffron-dark bg-orange-50/70'
                      : 'border-ink/10 hover:border-ink/25 bg-white'
                  }`}
                >
                  <div>
                    <div className="font-display font-bold text-ink text-base">{g.label}</div>
                    <div className="text-xs font-semibold text-ink/60 mt-0.5">{g.desc}</div>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border-2 ${
                      active
                        ? 'bg-saffron border-saffron text-white'
                        : 'border-ink/20 bg-white'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-5 py-3.5 rounded-2xl border-2 border-ink/15 hover:border-ink/30 text-ink font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              disabled={selectedGoals.length === 0}
              onClick={() => setStep(3)}
              className="flex-1 bg-saffron hover:bg-saffron/95 disabled:bg-ink/20 disabled:border-ink/25 border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold text-lg py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Set My Deadlines <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              When do you want to be ready?
            </h2>
            <p className="text-sm font-semibold text-ink/60 mt-1">
              Closer deadlines automatically get higher priority in your roadmap.
            </p>
          </div>

          <div className="space-y-3">
            {selectedGoals.map((goalId) => {
              const info = GOALS.find((g) => g.id === goalId);
              return (
                <div
                  key={goalId}
                  className="flex items-center justify-between p-4 bg-cream rounded-2xl border-2 border-ink/10"
                >
                  <span className="font-display font-bold text-ink text-base">{info?.label}</span>
                  <select
                    value={deadlines[goalId]}
                    onChange={(e) =>
                      setDeadlines({ ...deadlines, [goalId]: Number(e.target.value) })
                    }
                    className="rounded-xl border-2 border-ink/15 px-3.5 py-2 text-sm font-bold text-ink bg-white focus:outline-none focus:border-saffron"
                  >
                    <option value={1}>In 1 month</option>
                    <option value={2}>In 2 months</option>
                    <option value={3}>In 3 months</option>
                    <option value={4}>In 4 months</option>
                    <option value={6}>In 6 months</option>
                  </select>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="px-5 py-3.5 rounded-2xl border-2 border-ink/15 hover:border-ink/30 text-ink font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 bg-teal hover:bg-teal/95 border-b-4 border-teal-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold text-lg py-3.5 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer"
            >
              Generate My Roadmap <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}