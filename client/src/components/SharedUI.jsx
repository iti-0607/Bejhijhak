export function AudioWave({ active = false, color = 'bg-saffron', bars = 7, height = 'h-6' }) {
  const delays = [0, 0.14, 0.28, 0.08, 0.35, 0.2, 0.42];
  return (
    <div className={`inline-flex items-center gap-1 ${height}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={`w-1 rounded-full ${color} ${active ? 'wave-bar h-full' : 'h-1.5 opacity-45'}`}
          style={{
            animationDelay: `${delays[i % delays.length]}s`,
          }}
        />
      ))}
    </div>
  );
}

export function ScoreBreakdown({ breakdown, passScore, overallScore, englishLevel, isWriting = false }) {
  const passed = passScore ? overallScore >= passScore : true;
  const rows = [
    {
      label: isWriting ? 'Directness (No Hedging)' : 'Fluency & Fillers',
      value: breakdown?.fluency ?? 0,
      max: 25,
      source: 'Code • 0 cr',
      color: 'bg-teal',
    },
    {
      label: isWriting ? 'Conciseness & Flow' : 'Pacing / WPM',
      value: breakdown?.pacing ?? 0,
      max: 15,
      source: 'Code • 0 cr',
      color: 'bg-mango',
    },
    {
      label: 'Clarity & Structure',
      value: breakdown?.clarity ?? 0,
      max: 30,
      source: 'Sarvam 105B',
      color: 'bg-saffron',
    },
    {
      label: 'Grammar & Word Choice',
      value: breakdown?.grammar ?? 0,
      max: 30,
      source: 'Sarvam 105B',
      color: 'bg-orange-400',
    },
  ];

  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.max(0, Math.min(100, overallScore || 0));
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="bg-ink text-white rounded-3xl p-5 sm:p-6 border-b-[6px] border-b-teal space-y-5 animate-pop-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-24 h-24 shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="8"
                fill="none"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                stroke={passed ? '#FFB800' : '#FF5C00'}
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold leading-none">{overallScore}</span>
              <span className="text-[10px] font-bold text-white/60 uppercase">/ 100</span>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-mango text-ink font-display text-xs font-bold">
                Level {englishLevel || 'B1'}
              </span>
              {passScore && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                    passed ? 'bg-teal text-white' : 'bg-white/15 text-amber-200'
                  }`}
                >
                  {passed ? 'Chapter Passed ✓' : `Goal: ${passScore}+ (Retry Free!)`}
                </span>
              )}
            </div>
            <h4 className="font-display text-xl font-bold mt-1.5">
              Hybrid Confidence Score
            </h4>
            <p className="text-xs font-semibold text-white/65">
              40 pts deterministic speech math + 60 pts Sarvam 105B coaching
            </p>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        {rows.map((row) => (
          <div key={row.label} className="bg-white/8 border border-white/10 rounded-2xl p-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-white/90">{row.label}</span>
              <span className="text-white">
                {row.value}/{row.max}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/12 overflow-hidden">
              <div
                className={`h-full rounded-full ${row.color} transition-all duration-500`}
                style={{ width: `${Math.min(100, (row.value / row.max) * 100)}%` }}
              />
            </div>
            <div className="text-[10px] font-bold text-white/50 uppercase tracking-wider">
              {row.source}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

