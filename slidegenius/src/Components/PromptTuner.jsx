import React, { useState } from 'react';

const promptFields = [
    {
        key: 'seedSummaryPrompt',
        label: 'Seed summary prompt',
        helper: 'Summarizes the uploaded text before seed image concepts are generated. Placeholders: {{text}}',
    },
    {
        key: 'seedConceptPrompt',
        label: 'Seed concept prompt',
        helper: 'Creates the three seed image concepts. Placeholders: {{style}}, {{summary}}, {{text}}, {{option}}',
    },
    {
        key: 'slideVisualPrompt',
        label: 'Slide visual prompt',
        helper: 'Builds per-slide image prompts. Placeholders: {{title}}, {{content}}, {{style}}, {{seedImages}}',
    },
];

const PromptTuner = ({ promptTemplates, onChange }) => {
    const [open, setOpen] = useState(false);

    const handleChange = (key, value) => {
        onChange(key, value);
    };

    return (
        <div className="rounded-xl border border-white/10 bg-white/5 shadow-inner">
            <button
                className="w-full flex justify-between items-center px-3 py-2 text-left text-sm font-semibold text-white hover:bg-white/5 transition rounded-t-xl"
                onClick={() => setOpen(!open)}
            >
                <div>
                    <span className="block">Prompt tuning (Gemini)</span>
                    <span className="text-xs text-slate-300">Edit the templates that drive seeds and visuals.</span>
                </div>
                <span className="px-2 py-1 rounded-lg border border-white/10 text-xs bg-white/5">
                    {open ? 'Hide' : 'Show'}
                </span>
            </button>
            {open && (
                <div className="p-4 space-y-4">
                    <p className="text-xs text-slate-300">
                        Edit the templates sent to Gemini. Keep them concise; placeholders will be replaced before sending.
                    </p>
                    {promptFields.map(({ key, label, helper }) => (
                        <div key={key} className="space-y-1">
                            <label className="text-sm font-semibold text-white">{label}</label>
                            <p className="text-xs text-slate-400">{helper}</p>
                            <textarea
                                className="w-full bg-slate-950/80 border border-white/10 rounded-md p-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                rows={3}
                                value={promptTemplates[key] || ''}
                                onChange={(e) => handleChange(key, e.target.value)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default PromptTuner;
