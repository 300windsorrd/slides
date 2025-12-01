import React from 'react';

const alignmentOptions = [
  {
    value: 'left',
    label: 'Left',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M5 7h10" strokeLinecap="round" />
        <path d="M5 12h14" strokeLinecap="round" />
        <path d="M5 17h12" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: 'center',
    label: 'Center',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M7 7h10" strokeLinecap="round" />
        <path d="M5 12h14" strokeLinecap="round" />
        <path d="M7 17h10" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    value: 'right',
    label: 'Right',
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M9 7h10" strokeLinecap="round" />
        <path d="M5 12h14" strokeLinecap="round" />
        <path d="M7 17h12" strokeLinecap="round" />
      </svg>
    ),
  },
];

const FormattingControls = ({
  fontSize,
  setFontSize,
  fontColor,
  setFontColor,
  textAlign,
  setTextAlign,
}) => {
  const handleFontSizeChange = (value) => {
    if (value === '') return;
    const parsed = Number(value);
    if (!Number.isNaN(parsed)) {
      setFontSize(parsed);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-gray-800/80 via-gray-900/90 to-gray-900 shadow-2xl">
      <div className="pointer-events-none absolute inset-0 opacity-80 bg-[radial-gradient(circle_at_20%_20%,rgba(56,189,248,0.12),transparent_32%),radial-gradient(circle_at_80%_0%,rgba(236,72,153,0.1),transparent_26%),radial-gradient(circle_at_80%_80%,rgba(59,130,246,0.14),transparent_28%)]" />
      <div className="relative space-y-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500/80 via-cyan-400/80 to-emerald-400/80 text-gray-900 shadow-lg">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 5h14" strokeLinecap="round" />
                <path d="M7 9h10" strokeLinecap="round" />
                <path d="M9 13h6" strokeLinecap="round" />
                <path d="M11 17h2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">Formatting</h3>
              <p className="text-xs text-gray-300">Polish type, color, and alignment with live feedback.</p>
            </div>
          </div>
          <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-blue-50/80">
            Live
          </span>
        </div>

        <div className="space-y-3 rounded-xl border border-white/5 bg-black/40 p-3 shadow-inner">
          <div className="flex items-center justify-between text-sm font-semibold text-white">
            <span>Font size</span>
            <span className="rounded-full border border-blue-400/30 bg-blue-500/10 px-2 py-1 text-xs text-blue-100">{fontSize}px</span>
          </div>
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 via-cyan-400/15 to-emerald-400/20" />
            <input
              type="range"
              min="12"
              max="48"
              step="1"
              value={fontSize}
              onChange={(e) => handleFontSizeChange(e.target.value)}
              className="relative w-full cursor-pointer accent-cyan-400"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-gray-300">
            <span>Keep headings between 24-32px for balance.</span>
            <input
              type="number"
              min="10"
              max="64"
              className="w-20 rounded-md border border-white/10 bg-gray-900/80 px-2 py-1 text-right text-sm text-white focus:border-blue-400 focus:outline-none"
              value={fontSize}
              onChange={(e) => handleFontSizeChange(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/5 bg-black/35 p-3 shadow-inner">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-white">Color</div>
              <p className="text-xs text-gray-300">Aim for contrast; this color tints titles and body copy.</p>
              <p className="text-[11px] uppercase tracking-wide text-gray-400">{fontColor?.toUpperCase()}</p>
            </div>
            <div className="flex items-center gap-3">
              <div
                className="h-12 w-12 rounded-lg border border-white/10 shadow-inner"
                style={{
                  background: `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.18), transparent 30%), ${fontColor}`,
                }}
              />
              <input
                type="color"
                className="h-12 w-12 cursor-pointer rounded-lg border border-white/20 bg-transparent p-1 shadow-lg"
                value={fontColor}
                onChange={(e) => setFontColor(e.target.value)}
                aria-label="Choose font color"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-xl border border-white/5 bg-black/35 p-3 shadow-inner">
          <div className="flex items-center justify-between text-sm font-semibold text-white">
            <span>Alignment</span>
            <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2 py-1 text-[11px] uppercase tracking-wide text-emerald-100">
              Flow
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {alignmentOptions.map((option) => {
              const isActive = textAlign === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setTextAlign(option.value)}
                  className={`group flex flex-col items-center gap-2 rounded-lg border px-3 py-3 text-sm font-semibold transition-all duration-150 ${
                    isActive
                      ? 'border-blue-400/40 bg-gradient-to-br from-blue-500/20 via-cyan-400/10 to-emerald-400/15 text-white shadow-md shadow-blue-500/20'
                      : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <div className="flex h-8 w-full items-center justify-center">{option.icon}</div>
                  <span className="text-xs">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-white/5 bg-gray-900/80 p-3 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-white">Micro preview</span>
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-1 text-[10px] uppercase tracking-wide text-gray-200">
              Applies instantly
            </span>
          </div>
          <div
            className="mt-3 rounded-lg border border-white/5 bg-gradient-to-br from-gray-900/70 via-gray-800/70 to-gray-900/80 p-4 shadow-inner"
            style={{ color: fontColor, textAlign }}
          >
            <p className="text-sm leading-relaxed tracking-tight" style={{ fontSize: `${fontSize}px` }}>
              Present with clarity. Use contrast, pacing, and alignment to guide the reader through your story.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormattingControls;
