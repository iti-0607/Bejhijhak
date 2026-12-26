import { ArrowRight, Mic, PenLine, Users } from 'lucide-react';
import heroImg from '../assets/image.png';

export default function LandingPage({ onStart }) {
  return (
    <div className="space-y-12 pb-10">
      {/* Hero Section */}
      <section className="grid lg:grid-cols-12 gap-10 items-center pt-6">
        <div className="lg:col-span-6 space-y-6">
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

          <p className="text-lg sm:text-xl text-ink font-bold max-w-lg leading-relaxed">
            Dimag mein idea solid hai, bas English mein bolte waqt jhijhak aa jaati hai?
          </p>

          <p className="text-base text-ink/70 font-semibold max-w-lg -mt-2 leading-relaxed">
            Your English should never decide how big you can dream. Practice interviews,
            presentations, and daily conversations in your own voice — with zero tension.
          </p>

          <div className="space-y-2.5 pt-1">
            <button
              onClick={onStart}
              className="px-8 py-4 rounded-2xl bg-saffron border-b-4 border-saffron-dark active:border-b-0 active:translate-y-1 text-white font-display text-xl font-bold inline-flex items-center gap-2.5 cursor-pointer shadow-md shadow-orange-200/70"
            >
              Shuru Karo
              <ArrowRight className="w-5 h-5" />
            </button>
            <p className="text-sm font-semibold text-ink/60">
              60 seconds mein apna daily roadmap banao
            </p>
          </div>
        </div>

        {/* Clean Framed Hero Photo */}
        <div className="lg:col-span-6">
          <div className="relative bg-white p-2.5 rounded-3xl border-2 border-ink/10 shadow-xl shadow-orange-100/60">
            <div className="relative overflow-hidden rounded-2xl aspect-[4/3]">
              <img
                src={heroImg}
                alt="Confident young professional preparing for an interview"
                className="w-full h-full object-cover object-top"
              />

              {/* Top-left subtle pill */}
              <div className="absolute top-3.5 left-3.5 px-3.5 py-1.5 rounded-full bg-teal-50/95 backdrop-blur border border-teal/25 text-teal-dark font-bold text-xs shadow-sm">
                Interview &amp; Career Ready
              </div>

              {/* Bottom-left subtle pill */}
              <div className="absolute bottom-3.5 left-3.5 px-3.5 py-1.5 rounded-full bg-amber-50/95 backdrop-blur border border-orange-200 text-saffron-dark font-bold text-xs shadow-sm">
                Confidence Jump &bull; Bejhijhak
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Cohesive Feature Cards */}
      <section className="grid md:grid-cols-3 gap-5">
        <div className="bg-orange-50/70 rounded-3xl border-2 border-orange-200/80 p-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-100 text-saffron flex items-center justify-center shrink-0">
              <Mic className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Bolke Practice Karo</h3>
          </div>
          <p className="text-sm font-semibold text-ink/65 leading-relaxed">
            Interview aur presentation answers zor se bolo. Fillers pakdo, retry karo, aur fark khud dekho.
          </p>
        </div>

        <div className="bg-teal-50/60 rounded-3xl border-2 border-teal-200/80 p-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal flex items-center justify-center shrink-0">
              <PenLine className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Pehle Khud Likho</h3>
          </div>
          <p className="text-sm font-semibold text-ink/65 leading-relaxed">
            AI se copy-paste band. Pehle apna draft likho — hum sirf usko sharp aur confident banate hain.
          </p>
        </div>

        <div className="bg-amber-50/70 rounded-3xl border-2 border-amber-200/80 p-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-bold text-ink">Roz 10 Min Ka Habit</h3>
          </div>
          <p className="text-sm font-semibold text-ink/65 leading-relaxed">
            College aur office ke beech fit hone wale chhote challenges. No boring grammar lectures.
          </p>
        </div>
      </section>
    </div>
  );
}