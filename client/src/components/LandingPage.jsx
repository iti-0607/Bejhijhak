import { ArrowRight, Mic, BarChart3, CheckCircle2, Sparkles } from 'lucide-react';

export default function LandingPage({ onStart }) {
  return (
    <div className="space-y-16 font-['Nunito'] pb-8">
      {/* Hero Section */}
      <section className="grid md:grid-cols-2 gap-10 items-center pt-6">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF3D6] border border-[#E9C46A] text-[#9A5B00] text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" /> Built for students & working professionals
          </div>

          <h1 className="font-['Fredoka'] text-4xl md:text-5xl font-bold text-[#1B1D2A] leading-tight">
            You already know English.{' '}
            <span className="text-[#E76F51]">Speak it without hesitation.</span>
          </h1>

          <p className="text-base md:text-lg text-[#1B1D2A]/75 font-semibold leading-relaxed">
            No boring grammar rules. Practice real HR interviews, workplace updates, and everyday
            speaking in simple English—with honest feedback on filler words, pacing, and clarity.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="px-7 py-3.5 rounded-xl bg-[#E76F51] text-white font-['Fredoka'] text-lg font-bold border-2 border-[#1B1D2A] shadow-[4px_4px_0_#1B1D2A] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#1B1D2A] transition flex items-center gap-2 cursor-pointer"
            >
              Start Your Journey <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Clean visual preview card */}
        <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-3xl p-6 shadow-[6px_6px_0_#E9C46A] space-y-5">
          <div className="flex items-center justify-between border-b border-[#1B1D2A]/10 pb-3">
            <span className="font-['Fredoka'] font-bold text-[#1B1D2A]">Live HR Round Preview</span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#E6F4F1] text-[#0F766E]">
              English Level: B2
            </span>
          </div>

          <div className="bg-white border border-[#1B1D2A]/15 rounded-2xl p-4 space-y-2">
            <div className="text-xs font-bold text-[#1B1D2A]/50 uppercase">Question 1</div>
            <p className="font-['Fredoka'] text-lg font-bold text-[#1B1D2A]">
              "Tell me about yourself and your background."
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-[#FFF3D6] rounded-xl p-3 border border-[#E9C46A]">
              <div className="font-['Fredoka'] text-2xl font-bold text-[#1B1D2A]">84%</div>
              <div className="text-[11px] font-bold text-[#1B1D2A]/70">Confidence</div>
            </div>
            <div className="bg-[#E6F4F1] rounded-xl p-3 border border-[#9ED5CE]">
              <div className="font-['Fredoka'] text-2xl font-bold text-[#0F766E]">132</div>
              <div className="text-[11px] font-bold text-[#1B1D2A]/70">Words / min</div>
            </div>
            <div className="bg-[#FDE8E1] rounded-xl p-3 border border-[#F4A261]">
              <div className="font-['Fredoka'] text-2xl font-bold text-[#E76F51]">1</div>
              <div className="text-[11px] font-bold text-[#1B1D2A]/70">Filler Found</div>
            </div>
          </div>
        </div>
      </section>

      {/* How the Journey Works */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto">
          <h2 className="font-['Fredoka'] text-3xl font-bold text-[#1B1D2A]">
            How Bejhijhak Works
          </h2>
          <p className="text-[#1B1D2A]/70 font-semibold mt-2">
            Three simple steps to go from hesitation to steady, clear speaking.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A] space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#FFF3D6] border-2 border-[#E9C46A] flex items-center justify-center text-[#9A5B00]">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-['Fredoka'] text-xl font-bold text-[#1B1D2A]">
              1. Pick Your Level & Goals
            </h3>
            <p className="text-sm font-semibold text-[#1B1D2A]/70">
              Choose your current comfort level, target tracks (Interview, Presentation, Workplace),
              and daily time to get a focused plan.
            </p>
          </div>

          <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A] space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#FDE8E1] border-2 border-[#E76F51] flex items-center justify-center text-[#E76F51]">
              <Mic className="w-6 h-6" />
            </div>
            <h3 className="font-['Fredoka'] text-xl font-bold text-[#1B1D2A]">
              2. Practice Out Loud
            </h3>
            <p className="text-sm font-semibold text-[#1B1D2A]/70">
              Answer spoken HR interview questions or write your own message drafts first—no blind
              copy-pasting.
            </p>
          </div>

          <div className="bg-[#FFFBF2] border-2 border-[#1B1D2A] rounded-2xl p-6 shadow-[4px_4px_0_#1B1D2A] space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#E6F4F1] border-2 border-[#0F766E] flex items-center justify-center text-[#0F766E]">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="font-['Fredoka'] text-xl font-bold text-[#1B1D2A]">
              3. Track Real Progress
            </h3>
            <p className="text-sm font-semibold text-[#1B1D2A]/70">
              See your confidence score, filler words, WPM pace, refined answers, and daily streak
              heatmap grow over time.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-[#1B1D2A]/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#1B1D2A]/65 font-semibold">
        <div>
          <span className="font-['Fredoka'] text-lg font-bold text-[#E76F51]">Bejhijhak</span> ·
          Speak English without hesitation.
        </div>
        <div>Built for the Sarvam AI Year-End Hackathon · © 2026</div>
      </footer>
    </div>
  );
}