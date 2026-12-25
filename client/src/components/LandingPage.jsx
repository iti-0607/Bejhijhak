import { ArrowRight, Flame, Mic, PenLine, Users, CheckCircle2 } from 'lucide-react';

export default function LandingPage({ onStart }) {
  return (
    <div className="space-y-10 pb-10">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-8 items-center pt-4">
        <div className="lg:col-span-7 space-y-5">
          {/* Clean desi pill — no sparkle icon */}
          <div className="inline-block px-4 py-1.5 rounded-full bg-white border-2 border-ink/15 text-ink font-extrabold text-xs tracking-wide uppercase">
            Ab English rukawat nahi banegi
          </div>

          <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight leading-[1.06] text-ink">
            Speak English <br />
            <span className="text-saffron relative inline-block">
              Bejhijhak.
              <svg
                viewBox="0 0 240 16"
                className="w-full h-3.5 -mt-1 text-mango"
                fill="none"
              >
                <path
                  d="M3 12C62 3 178 2 237 11"
                  stroke="currentColor"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-ink/80 font-bold max-w-xl leading-relaxed">
            Dimag mein idea solid hai, bas English mein bolte waqt{' '}
            <span className="text-saffron">jhijhak</span> aa jaati hai?
          </p>
          <p className="text-base text-ink/65 font-semibold max-w-xl -mt-2">
            Interviews, presentations, aur team meetings ke liye daily practice — apni aawaaz
            mein, bina kisi tension ke.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={onStart}
              className="px-8 py-4 rounded-2xl bg-saffron border-b-4 border-saffron-dark active:border-b-0 active:translate-y-1 text-white font-display text-xl font-bold flex items-center gap-2.5 cursor-pointer"
            >
              Shuru Karo
              <ArrowRight className="w-5 h-5" />
            </button>
            <span className="text-sm font-bold text-ink/60">
              60 sec mein apna daily roadmap banao
            </span>
          </div>
        </div>

        {/* High-Impact Before/After Hero Card (Instant "Aha!" moment) */}
        <div className="lg:col-span-5">
          <div className="bg-ink text-white rounded-3xl border-b-[6px] border-b-saffron p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase tracking-wider">
                <Flame className="w-4 h-4" /> Real Upgrade
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-white/90 text-xs font-extrabold">
                Office Chat
              </span>
            </div>

            {/* Before */}
            <div className="p-4 rounded-2xl bg-white/10 border border-white/10 space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-rose-300">
                Pehle (Jhijhak ke saath)
              </div>
              <p className="text-sm font-semibold text-white/80 leading-relaxed">
                "Sorry to bother you sir, actually I just wanted to ask if maybe we can shift the meeting?"
              </p>
            </div>

            {/* After */}
            <div className="p-4 rounded-2xl bg-white text-ink space-y-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Ab (Bejhijhak)
              </div>
              <p className="text-sm font-bold text-ink leading-relaxed">
                "Hi, can we move today's meeting to tomorrow morning?"
              </p>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs font-bold text-white/70">
              <span>Same matlab. Zero apology.</span>
              <span className="text-mango font-extrabold">+24 Confidence</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Cohesive Product Pillars — No Stars/Sparkles */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[5px] border-b-saffron p-6 space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-orange-100 text-saffron flex items-center justify-center mb-3">
            <Mic className="w-5 h-5" />
          </div>
          <h3 className="font-display text-xl font-bold text-ink">Bolke Practice Karo</h3>
          <p className="text-sm font-semibold text-ink/65">
            Interview aur presentation answers zor se bolo. Fillers pakdo, retry karo, aur fark khud dekho.
          </p>
        </div>

        <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[5px] border-b-teal p-6 space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-teal-100 text-teal flex items-center justify-center mb-3">
            <PenLine className="w-5 h-5" />
          </div>
          <h3 className="font-display text-xl font-bold text-ink">Pehle Khud Likho</h3>
          <p className="text-sm font-semibold text-ink/65">
            AI se copy-paste band. Pehle apna draft likho — hum sirf usko sharp aur confident banate hain.
          </p>
        </div>

        <div className="bg-white rounded-3xl border-2 border-ink/10 border-b-[5px] border-b-mango p-6 space-y-2">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
            <Users className="w-5 h-5" />
          </div>
          <h3 className="font-display text-xl font-bold text-ink">Roz 10 Min Ka Habit</h3>
          <p className="text-sm font-semibold text-ink/65">
            College aur office ke beech fit hone wale chhote challenges. No boring grammar lectures.
          </p>
        </div>
      </section>
    </div>
  );
}