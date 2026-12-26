import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw } from 'lucide-react';

const DRILLS = [
  {
    context: 'Asking to move a meeting',
    hesitant: '"Sorry to bother you sir, actually I just wanted to ask if maybe we can shift the meeting?"',
    options: [
      {
        text: '"Hi, can we move today\'s meeting to tomorrow morning?"',
        isBest: true,
        why: 'Direct, polite, and zero unnecessary apology.',
      },
      {
        text: '"If it is not too much trouble, maybe we can shift it sometime?"',
        isBest: false,
        why: 'Still hedges with "maybe" and "if it is not too much trouble".',
      },
    ],
  },
  {
    context: 'Sharing a delay on a project',
    hesitant: '"Actually I am really sorry, basically I couldn\'t finish the task on time because of some issues."',
    options: [
      {
        text: '"I\'ll need an extra day to finish this well — I\'ll share the update by tomorrow 4 PM."',
        isBest: true,
        why: 'Takes ownership and gives a clear next deadline.',
      },
      {
        text: '"Sorry again, I was just trying my best but things got delayed."',
        isBest: false,
        why: 'Apologizes without telling the team what happens next.',
      },
    ],
  },
  {
    context: 'Disagreeing in a group discussion',
    hesitant: '"Um, I might be wrong, but maybe we should think about another idea?"',
    options: [
      {
        text: '"I see your point. Here\'s another angle we should consider..."',
        isBest: true,
        why: 'Respectful and confident — doesn\'t shrink your own idea.',
      },
      {
        text: '"Sorry to interrupt, I don\'t know if this makes sense, but..."',
        isBest: false,
        why: 'Downplays your idea before anyone even hears it.',
      },
    ],
  },
];

export default function LeaderDrill({ onBack }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = DRILLS[index];

  const handlePick = (idx) => {
    if (picked !== null) return;
    setPicked(idx);
    if (current.options[idx].isBest) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (index + 1 >= DRILLS.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink/60 hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to My Journey
      </button>

      {!done ? (
        <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[6px] border-b-mango p-6 md:p-7 shadow-lg shadow-orange-100/50 space-y-6">
          <div className="flex items-center justify-between">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border-2 border-amber-200 text-amber-800 font-display font-bold text-xs uppercase tracking-wide">
              Quick Win • {index + 1} of {DRILLS.length}
            </span>
            <span className="text-xs font-extrabold text-ink/50 uppercase">
              {current.context}
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-ink text-white space-y-1">
            <p className="text-[11px] font-extrabold text-rose-300 uppercase tracking-wider">
              Pehle (Jhijhak ke saath)
            </p>
            <p className="text-sm sm:text-base font-semibold text-white/90 leading-relaxed">
              {current.hesitant}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm font-bold text-ink">
              Which reply sounds more like a confident leader?
            </p>
            {current.options.map((opt, idx) => {
              const isSelected = picked === idx;
              const showRight = picked !== null && opt.isBest;
              const showWrong = isSelected && !opt.isBest;

              return (
                <button
                  key={idx}
                  onClick={() => handlePick(idx)}
                  className={`w-full text-left p-4 rounded-2xl border-2 transition cursor-pointer ${
                    showRight
                      ? 'border-teal bg-teal-50/70 border-b-4 border-b-teal-dark'
                      : showWrong
                      ? 'border-rose-400 bg-rose-50 border-b-4 border-b-rose-600'
                      : 'border-ink/15 hover:border-saffron bg-cream/40'
                  }`}
                >
                  <p className="text-sm font-bold text-ink">{opt.text}</p>
                  {picked !== null && (isSelected || opt.isBest) && (
                    <p
                      className={`text-xs font-bold mt-2 flex items-center gap-1.5 ${
                        opt.isBest ? 'text-teal-dark' : 'text-rose-700'
                      }`}
                    >
                      {opt.isBest && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      {opt.why}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="flex justify-end">
              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-saffron hover:bg-saffron/95 border-b-4 border-saffron-dark active:border-b-0 active:translate-y-0.5 text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                {index + 1 >= DRILLS.length ? 'See Result' : 'Next Phrase'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-ink text-white rounded-3xl border-b-[6px] border-b-mango p-8 text-center space-y-5 shadow-xl shadow-orange-100/50">
          <div className="inline-block px-4 py-1.5 rounded-full bg-mango text-ink font-display font-bold text-sm">
            Score: {score} / {DRILLS.length}
          </div>
          <h2 className="font-display text-3xl font-bold">
            {score === DRILLS.length
              ? 'Solid! Zero hesitation.'
              : 'Good run — keep sharpening your tone.'}
          </h2>
          <p className="text-sm font-semibold text-white/75 max-w-md mx-auto">
            Next time you catch yourself typing "sorry to bother you" or "just wanted to", pause and lead with the actual point.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={handleRestart}
              className="px-5 py-2.5 rounded-xl border-2 border-white/20 hover:border-white/40 text-white font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Practice Again
            </button>
            <button
              onClick={onBack}
              className="px-6 py-2.5 rounded-xl bg-saffron border-b-4 border-saffron-dark text-white font-display font-bold text-sm cursor-pointer"
            >
              Back to My Journey
            </button>
          </div>
        </div>
      )}
    </div>
  );
}