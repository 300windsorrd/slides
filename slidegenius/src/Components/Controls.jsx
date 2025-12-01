import React from 'react';
import StyleSelector from './StyleSelector';
import FormattingControls from './FormattingControls';
import FileDropzone from './FileDropzone';
import PromptTuner from './PromptTuner';

const Controls = ({
  sourceText,
  setSourceText,
  isLoading,
  selectedStyle,
  handleStyleChange,
  generateSlides,
  addSlide,
  deleteSlide,
  fontSize,
  setFontSize,
  fontColor,
  setFontColor,
  textAlign,
  setTextAlign,
  handleSeedImageManager,
  exportSlides,
  promptTemplates,
  updatePromptTemplate,
  isCollapsed,
  onToggleCollapse,
}) => {
  return (
    <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-950/80 shadow-2xl backdrop-blur-sm p-5 flex flex-col gap-4 overflow-y-auto custom-scroll">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Source & controls</h2>
          <p className="text-sm text-slate-300">Drop in text, pick a mood, manage seed images, then generate.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1 rounded-full border border-white/15 bg-white/5 text-xs text-slate-100 hover:bg-white/10 transition"
            onClick={onToggleCollapse}
            type="button"
          >
            {isCollapsed ? 'Expand' : 'Minimize'}
          </button>
          <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-200">Guided</span>
        </div>
      </div>

      {isCollapsed ? (
        <p className="text-sm text-slate-300 border border-dashed border-white/10 rounded-xl p-4 bg-white/5">
          Panel minimized. Expand to edit source text, styles, and export controls.
        </p>
      ) : (
        <>
          <FileDropzone setSourceText={setSourceText} />
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-200">Paste text</label>
            <textarea
              className="w-full min-h-[180px] bg-slate-900/70 border border-white/10 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner placeholder:text-slate-500"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              placeholder="Paste or write the narrative you want to turn into slides..."
              rows={8}
            ></textarea>
          </div>

          <StyleSelector onStyleChange={handleStyleChange} selectedStyle={selectedStyle} />
          <FormattingControls
            fontSize={fontSize}
            setFontSize={setFontSize}
            fontColor={fontColor}
            setFontColor={setFontColor}
            textAlign={textAlign}
            setTextAlign={setTextAlign}
          />
          <PromptTuner promptTemplates={promptTemplates} onChange={updatePromptTemplate} />

          <div className="grid sm:grid-cols-2 gap-3">
            <button
              className="col-span-2 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/30 transition-transform hover:translate-y-[-1px] disabled:opacity-60"
              onClick={generateSlides}
              disabled={isLoading}
            >
              {isLoading ? 'Generating...' : 'Generate slides'}
            </button>
        <button
          className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-semibold py-3 px-4 rounded-xl transition-transform hover:translate-y-[-1px] disabled:opacity-60 disabled:cursor-not-allowed"
          onClick={exportSlides}
          disabled={isLoading}
        >
          Export PPTX
        </button>
            <button
              className="bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 px-4 rounded-xl transition-transform hover:translate-y-[-1px]"
              onClick={handleSeedImageManager}
            >
              Manage seed images
            </button>
            <button
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-3 px-4 rounded-xl transition-transform hover:translate-y-[-1px]"
              onClick={addSlide}
            >
              Add slide
            </button>
            <button
              className="bg-rose-500 hover:bg-rose-600 text-white font-semibold py-3 px-4 rounded-xl transition-transform hover:translate-y-[-1px]"
              onClick={deleteSlide}
            >
              Delete slide
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Controls;
