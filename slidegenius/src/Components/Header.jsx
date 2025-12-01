import React from 'react';

const Header = () => {
  return (
    <header className="relative z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <span className="text-xl font-black text-slate-950">S</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold leading-tight">SlideGenius</h1>
            <p className="text-sm text-slate-300">AI-powered slide builder with seed-driven visuals.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-blue-100">Real-time preview</span>
          <span className="px-3 py-1 rounded-full bg-white/10 border border-white/10 text-emerald-100">Seed image studio</span>
        </div>
      </div>
    </header>
  );
};

export default Header;
