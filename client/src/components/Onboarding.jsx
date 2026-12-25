import { useState } from 'react';
import { ArrowRight, Check, Sparkles } from 'lucide-react';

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
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2 text-indigo-600 font-semibold text-sm">
          <Sparkles className="w-4 h-4" />
          Step {step} of 3
        </div>
        <div className="flex gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 w-8 rounded-full transition-colors ${
                s <= step ? 'bg-indigo-600' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Let's understand your starting point</h2>
            <p className="text-slate-600 mt-1">No tests or judgment — just enough to build a journey that fits you.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Current speaking comfort</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'beginner', title: 'Hesitant', sub: 'Understand well, freeze when speaking' },
                { id: 'intermediate', title: 'Getting There', sub: 'Can speak, lose flow under pressure' },
                { id: 'confident', title: 'Refining', sub: 'Comfortable, want leadership polish' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setLevel(item.id)}
                  className={`p-3 rounded-xl border text-left transition ${
                    level === item.id
                      ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="font-semibold text-slate-900 text-sm">{item.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Preferred coaching style</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="english">Simple English</option>
                <option value="hinglish">English + Hinglish cues</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Daily time available</label>
              <select
                value={dailyMins}
                onChange={(e) => setDailyMins(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value={10}>10 mins / day</option>
                <option value={20}>20 mins / day</option>
                <option value={30}>30 mins / day</option>
                <option value={45}>45 mins / day</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            Choose My Goals <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">What do you want to master?</h2>
            <p className="text-slate-600 mt-1">Select all that matter to you right now.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {GOALS.map((g) => {
              const active = selectedGoals.includes(g.id);
              return (
                <button
                  key={g.id}
                  onClick={() => toggleGoal(g.id)}
                  className={`p-3.5 rounded-xl border text-left flex items-start justify-between transition ${
                    active ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-semibold text-slate-900 text-sm">{g.label}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{g.desc}</div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      active ? 'bg-indigo-600 text-white' : 'border border-slate-300'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setStep(1)}
              className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium"
            >
              Back
            </button>
            <button
              disabled={selectedGoals.length === 0}
              onClick={() => setStep(3)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              Set My Deadlines <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">When do you want to be ready?</h2>
            <p className="text-slate-600 mt-1">Closer deadlines automatically get higher priority in your roadmap.</p>
          </div>

          <div className="space-y-3">
            {selectedGoals.map((goalId) => {
              const info = GOALS.find((g) => g.id === goalId);
              return (
                <div key={goalId} className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                  <span className="font-medium text-slate-800 text-sm">{info?.label}</span>
                  <select
                    value={deadlines[goalId]}
                    onChange={(e) => setDeadlines({ ...deadlines, [goalId]: Number(e.target.value) })}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white"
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
              onClick={() => setStep(2)}
              className="px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-medium"
            >
              Back
            </button>
            <button
              onClick={handleFinish}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition"
            >
              Generate My Roadmap <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}