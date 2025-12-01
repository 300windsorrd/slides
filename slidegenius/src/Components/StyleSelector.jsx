import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const styleOptions = [
  {
    name: 'Minimal',
    seed: 'minimalist, clean, professional',
    description: 'Whitespace, crisp typography, focused layouts.',
    accent: 'from-blue-500/80 via-cyan-400/60 to-emerald-400/50',
    preview: [
      'linear-gradient(135deg, #60a5fa, #34d399)',
      'linear-gradient(135deg, #0ea5e9, #6366f1)',
      'linear-gradient(135deg, #a5b4fc, #c7d2fe)',
    ],
  },
  {
    name: 'Playful',
    seed: 'playful, vibrant, creative',
    description: 'Bold colors, rounded shapes, energetic motion.',
    accent: 'from-amber-400/80 via-pink-400/70 to-rose-500/60',
    preview: [
      'linear-gradient(135deg, #f59e0b, #ec4899)',
      'linear-gradient(135deg, #fb7185, #fbbf24)',
      'linear-gradient(135deg, #a855f7, #22d3ee)',
    ],
  },
  {
    name: 'Corporate',
    seed: 'corporate, modern, sleek',
    description: 'Structured grids, confident contrast, sharp lines.',
    accent: 'from-sky-500/80 via-indigo-500/60 to-blue-900/60',
    preview: [
      'linear-gradient(135deg, #0ea5e9, #1d4ed8)',
      'linear-gradient(135deg, #1f2937, #0f172a)',
      'linear-gradient(135deg, #22d3ee, #6366f1)',
    ],
  },
  {
    name: 'Elegant',
    seed: 'elegant, sophisticated, classic',
    description: 'Refined contrast, soft gradients, editorial feel.',
    accent: 'from-slate-200/80 via-purple-300/60 to-indigo-500/60',
    preview: [
      'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
      'linear-gradient(135deg, #a855f7, #6366f1)',
      'linear-gradient(135deg, #0f172a, #312e81)',
    ],
  },
];

const StyleSelector = ({ onStyleChange, selectedStyle }) => {
  const [rippleTarget, setRippleTarget] = useState({ name: null, key: 0 });

  const handleSelect = (style) => {
    setRippleTarget({ name: style.name, key: Date.now() });
    onStyleChange(style.seed);
  };

  return (
    <div className="p-4 bg-gray-800/80 rounded-lg border border-white/5 shadow-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-bold text-white">Select a Style</h3>
        <span className="text-xs text-gray-400">Tap to preview the vibe</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {styleOptions.map((style) => {
          const isActive = selectedStyle === style.seed;
          const rippleKey = rippleTarget.key;
          const isRippling = rippleTarget.name === style.name;

          return (
            <motion.button
              key={style.name}
              type="button"
              onClick={() => handleSelect(style)}
              className="relative p-[1px] rounded-xl overflow-hidden group focus:outline-none"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 340, damping: 22 }}
              aria-pressed={isActive}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/0 to-white/0 opacity-0 group-hover:opacity-50 transition-opacity duration-300" />
              <motion.div
                className="relative h-full w-full rounded-[11px] bg-gray-900/80 backdrop-blur-sm border border-white/5 px-3 py-3 shadow-lg overflow-hidden"
                animate={
                  isActive
                    ? { scale: 1, boxShadow: '0px 12px 40px rgba(59,130,246,0.28)' }
                    : { scale: 1, boxShadow: '0px 6px 26px rgba(0,0,0,0.35)' }
                }
              >
                <AnimatePresence>
                  {isActive && (
                    <motion.div
                      key={`${style.name}-glow`}
                      className={`absolute -inset-[1px] rounded-[12px] bg-gradient-to-br ${style.accent}`}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 0.7, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.35 }}
                    />
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {isRippling && (
                    <motion.div
                      key={`${style.name}-ripple-${rippleKey}`}
                      className="absolute inset-0 rounded-[12px] bg-white/25"
                      initial={{ opacity: 0.4, scale: 0.85 }}
                      animate={{ opacity: 0, scale: 1.25 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      onAnimationComplete={() =>
                        setRippleTarget((prev) => (prev.key === rippleKey ? { name: null, key: 0 } : prev))
                      }
                    />
                  )}
                </AnimatePresence>

                <div className="relative flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-semibold">{style.name}</span>
                      <span
                        className={`h-2.5 w-2.5 rounded-full border border-white/30 ${
                          isActive ? 'bg-white' : 'bg-white/20'
                        }`}
                      />
                    </div>
                    <p className="text-xs text-gray-300 leading-snug">{style.description}</p>
                  </div>

                  <div className="flex items-center gap-1">
                    {style.preview.map((swatch, idx) => (
                      <span
                        key={`${style.name}-swatch-${idx}`}
                        className="h-10 w-2 rounded-full shadow"
                        style={{ background: swatch }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default StyleSelector;
