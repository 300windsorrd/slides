import React from 'react';

const SlideThumbnail = ({ slide, index, onClick, isActive }) => {
  const bullets = (slide?.content || '').split('\n').filter(Boolean).slice(0, 2);

  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-2xl border transition-all shadow-sm ${
        isActive
          ? 'border-blue-400/60 bg-blue-500/10 shadow-blue-500/20'
          : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
      }`}
    >
      <div className="flex items-center justify-between px-3 pt-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 border border-white/15 text-sm font-semibold">
            {index + 1}
          </span>
          <p className="font-semibold text-sm truncate max-w-[180px]">{slide?.title || `Slide ${index + 1}`}</p>
        </div>
        <span className="text-[11px] text-slate-300">{slide?.visual?.type === 'chart' ? 'Chart' : 'Visual'}</span>
      </div>
      <div className="px-3 pb-3">
        {bullets.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs text-slate-300">
            {bullets.map((line, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="mt-[6px] h-1 w-1 rounded-full bg-slate-400" />
                <span className="truncate">{line}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-400">No content yet.</p>
        )}
      </div>
    </button>
  );
};

export default SlideThumbnail;
