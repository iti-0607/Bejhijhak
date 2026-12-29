import { ArrowRight, Mic, PenLine, CalendarCheck, CheckCircle2, Flame, Lock, ShieldCheck, Volume2 } from 'lucide-react';
import heroImg from '../assets/image.png';

const SAMPLE_LADDER = [
  { step: 1, title: 'Tell Me About Yourself', meta: 'Completed • 84/100', state: 'done' },
  { step: 2, title: 'Project Walkthrough', meta: 'Current • 10 min block', state: 'current' },
  { step: 3, title: 'Handling a Mistake', meta: 'Unlocks at 55+ score', state: 'locked' },
];

export default function LandingPage({ onStart }) {
  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center pt-4 lg:pt-8">
        <div className="lg:col-span-6 space-y-6 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-2 border-ink/10 shadow-xs text-xs font-extrabold text-teal-dark">
            <ShieldCheck className="w-4 h-4 text-teal" />
            Zero-Judgment Daily English Practice for India
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight leading-[1.04] text-ink">
            Speak English <br />
            <span className="text-saffron relative inline-block">
              Bejhijhak.
              <svg
                viewBox="0 0 260 18"
                className="w-full h-4 -mt-1 text-mango"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 13C66 3 190 2 256 12"
                  stroke="currentColor"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-ink font-bold max-w-lg leading-snug">
            Dimag mein idea solid hai, bas English mein bolte waqt jhijhak aa jaati hai?
          </p>

          <p className="text-base text-ink-muted font-semibold max-w-lg -mt-2 leading-relaxed">
            Practice interviews, presentations, group discussions, and office chats out loud in
            front of an encouraging AI coach. Keep your own voice—build unshakeable confidence one
            daily chapter at a time.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              onClick={onStart}
              className="btn-3d btn-saffron px-8 py-4 text-xl inline-flex items-center gap-2.5"
            >
              Shuru Karo
              <ArrowRight className="w-5 h-5" />
            </button>
            <div className="text-xs font-bold text-ink-muted leading-snug">
              <div className="text-ink font-extrabold">60-second setup</div>
              <div>No cartoon gimmicks. Unlimited retries.</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-extrabold text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-saffron" /> IST Daily Streaks
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-teal" /> Indian-English Voice
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-mango-dark" /> Keep Your Own Voice
            </span>
          </div>
        </div>

        {/* Framed Hero Image with tasteful UI badges */}
        <div className="lg:col-span-6 animate-fade-up" style={{ animationDelay: '0.08s' }}>
          <div className="relative">
            <div className="absolute -inset-2 bg-gradient-to-br from-mango/30 via-transparent to-teal/20 rounded-[2.2rem] blur-md" />
            <div className="relative bg-white p-3 rounded-[2rem] border-2 border-ink/10 border-b-[6px] border-b-ink/15 shadow-2xl shadow-orange-200/40">
              <div className="relative overflow-hidden rounded-[1.4rem] aspect-[4/3]">
                <img
                  src={heroImg}
                  alt="Confident young Indian professional practicing speaking aloud"
                  className="w-full h-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
                  <div className="bg-white/95 backdrop-blur-sm rounded-2xl px-3.5 py-2 border border-ink/10 shadow-md">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-teal">
                      Today&apos;s Rep • Done
                    </div>
                    <div className="font-display text-sm font-bold text-ink">
                      Confidence: 84/100 <span className="text-saffron">(+14)</span>
                    </div>
                  </div>
                  <div className="bg-ink/90 backdrop-blur-sm text-white rounded-2xl px-3.5 py-2 shadow-md flex items-center gap-2">
                    <Flame className="w-4 h-4 text-mango" />
                    <span className="font-display text-sm font-bold">12-day streak</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Core Value Cards */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="card-chunky p-6 space-y-3 bg-gradient-to-b from-saffron-soft/75 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-saffron text-white border-b-2 border-saffron-dark flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Bolke Practice Karo</h3>
          </div>
          <p className="text-sm font-semibold text-ink-muted leading-relaxed">
            Record real answers aloud. Verbatim transcription catches fillers like &ldquo;um&rdquo;,
            &ldquo;actually&rdquo;, and &ldquo;basically&rdquo; so you can retry with zero pressure.
          </p>
        </div>

        <div className="card-chunky p-6 space-y-3 bg-gradient-to-b from-teal-soft/80 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal text-white border-b-2 border-teal-dark flex items-center justify-center shrink-0">
              <PenLine className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Pehle Khud Likho</h3>
          </div>
          <p className="text-sm font-semibold text-ink-muted leading-relaxed">
            No lazy AI copy-paste. Draft your own email or LinkedIn post first—we highlight
            apologetic hedging and sharpen your exact message.
          </p>
        </div>

        <div className="card-chunky p-6 space-y-3 bg-gradient-to-b from-mango-soft/85 to-white">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-mango text-ink border-b-2 border-mango-dark flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Smart Daily Blocks</h3>
          </div>
          <p className="text-sm font-semibold text-ink-muted leading-relaxed">
            We never slice a 10-min interview into 2-min pieces. Your weekly schedule rotates full,
            realistic practice blocks around your deadlines.
          </p>
        </div>
      </section>

      {/* Clean Preview of the Vertical Milestone Ladder */}
      <section className="card-chunky p-6 sm:p-8 lg:p-10 grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-teal-soft text-teal-dark border border-teal/25 text-xs font-extrabold uppercase tracking-wide">
            Strict Focus • Zero Clutter
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-ink leading-tight">
            Only the goals you pick. One calm ladder to climb.
          </h2>
          <p className="text-sm sm:text-base font-semibold text-ink-muted leading-relaxed">
            If you only choose <strong>Interview Prep</strong>, your entire dashboard and journey
            focus solely on Interview Prep. Retry any chapter unlimited times—showing up daily keeps
            your streak alive.
          </p>
          <button
            onClick={onStart}
            className="btn-3d btn-teal px-6 py-3 text-base inline-flex items-center gap-2"
          >
            Build My Ladder <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-6">
          <div className="relative pl-10 space-y-4">
            <div className="absolute left-[18px] top-6 bottom-6 w-1 rounded-full bg-ink/10" />
            <div className="absolute left-[18px] top-6 h-[38%] w-1 rounded-full bg-teal" />

            {SAMPLE_LADDER.map((item) => (
              <div key={item.step} className="relative flex items-center">
                <div
                  className={`absolute -left-10 w-9 h-9 rounded-full flex items-center justify-center border-2 font-display font-bold text-xs ${
                    item.state === 'done'
                      ? 'bg-teal border-teal-dark text-white'
                      : item.state === 'current'
                      ? 'bg-saffron border-saffron-dark text-white animate-pulse-ring'
                      : 'bg-cream-deep border-ink/15 text-ink/40'
                  }`}
                >
                  {item.state === 'done' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : item.state === 'locked' ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    item.step
                  )}
                </div>

                <div
                  className={`flex-1 rounded-2xl border-2 px-4 py-3.5 flex items-center justify-between gap-2 ${
                    item.state === 'done'
                      ? 'bg-teal-soft/50 border-teal/30'
                      : item.state === 'current'
                      ? 'bg-saffron-soft/80 border-saffron border-b-4 border-b-saffron-dark'
                      : 'bg-cream/60 border-ink/10 opacity-75'
                  }`}
                >
                  <div>
                    <div className="font-display font-bold text-ink text-sm sm:text-base">
                      {item.step}. {item.title}
                    </div>
                    <div className="text-xs font-bold text-ink-muted">{item.meta}</div>
                  </div>
                  {item.state === 'current' && (
                    <span className="px-2.5 py-1 rounded-lg bg-saffron text-white font-display text-xs font-bold">
                      Start
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
