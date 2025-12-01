import React, { useState } from 'react';
import './App.css';
import Header from './Components/Header';
import Controls from './Components/Controls';
import SlideThumbnail from './Components/SlideThumbnail';
import { useSlideGenius } from './hooks/useSlideGenius';
import SmartSlide from './Components/SmartSlide';
import SeedImageSelector from './Components/SeedImageSelector';

function App() {
  const {
    sourceText,
    setSourceText,
    slides,
    isLoading,
    selectedStyle,
    styleReferenceParam,
    seedImages,
    primarySeedImage,
    handleStyleChange,
    generateSlides,
    addSlide,
    deleteSlide,
    updateSlideContent,
    fontSize,
    setFontSize,
    fontColor,
    setFontColor,
    textAlign,
    setTextAlign,
    updateSlideFormatting,
    seedImageOptions,
    showSeedImageSelection,
    generatingSeedImages,
    generateSeedImageOptions,
    toggleSeedImageSelection,
    applySeedImages,
    currentGeneratingSeedImageIndex, // New prop
    exportSlides,
    promptTemplates,
    updatePromptTemplate,
    handleSeedImageManager,
    closeSeedImageManager,
    addSeedImageFromUrl,
    addSeedImageFromFile,
    nounSeeds,
    nounExtractionError,
    isExtractingNouns,
    extractNounSeedsFromText,
    updateNounSeedName,
    updateNounSeedPrompt,
    setNounSeedImageFromUrl,
    setNounSeedImageFromFile,
    regenerateNounSeedImage,
    hydrateNounSeedImages,
    nounImageOptions,
    nounSearchStatus,
    searchNounSeedImages,
  } = useSlideGenius();
  const [activeSlide, setActiveSlide] = useState(0);
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const sideGridTemplate = controlsCollapsed
    ? 'xl:grid-cols-[320px_minmax(0,1fr)_180px] lg:grid-cols-[280px_minmax(0,1fr)_180px]'
    : 'xl:grid-cols-[320px_minmax(0,1fr)_420px] lg:grid-cols-[280px_minmax(0,1fr)_360px]';

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.16),transparent_28%),radial-gradient(circle_at_80%_0%,rgba(14,165,233,0.18),transparent_22%),radial-gradient(circle_at_50%_80%,rgba(16,185,129,0.14),transparent_26%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-24 h-32 bg-gradient-to-r from-indigo-500/20 via-blue-500/10 to-emerald-400/20 blur-3xl" />
      <Header />
      <main className="relative z-10 flex-grow">
        <div className="max-w-7xl mx-auto px-6 pb-10 flex flex-col gap-6 h-full">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 shadow-lg">
              <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Slides</p>
              <div className="mt-2 flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Deck builder</h2>
                <span className="px-3 py-1 rounded-full bg-white/10 text-sm text-blue-100 border border-white/10">{slides.length} ready</span>
              </div>
              <p className="text-sm text-slate-200/80 mt-1">Craft structured slides from your input text and styling choices.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 shadow-lg">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-200">Seed images</p>
                  <h2 className="text-xl font-semibold mt-1">{seedImages.length ? 'Guiding images locked in' : 'No seeds selected'}</h2>
                  <p className="text-sm text-slate-200/80">Generate from your text, paste URLs, or upload files.</p>
                </div>
                <button
                  className="rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 px-4 py-2 text-sm font-semibold shadow-lg shadow-blue-500/20 hover:scale-[1.01] transition"
                  onClick={handleSeedImageManager}
                >
                  Manage
                </button>
              </div>
              {seedImages.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="flex -space-x-3">
                    {seedImages.slice(0, 4).map((imageUrl, idx) => (
                      <div
                        key={`${imageUrl}-${idx}`}
                        className="h-12 w-12 rounded-xl overflow-hidden border border-white/20 shadow"
                        title={imageUrl}
                      >
                        <img src={imageUrl} alt={`Seed ${idx + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl overflow-hidden border border-white/10 bg-white/10 shadow-inner">
                    <img src={primarySeedImage} alt="Selected seed" className="w-full h-28 object-cover" />
                  </div>
                  <p className="text-xs text-slate-300">Using {seedImages.length} seed {seedImages.length === 1 ? 'image' : 'images'} for guidance.</p>
                </div>
              )}
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-4 shadow-lg">
              <p className="text-xs uppercase tracking-[0.2em] text-amber-200">Style</p>
              <h2 className="text-xl font-semibold mt-1">Mood locked</h2>
              <p className="text-sm text-slate-200/80 break-words">{selectedStyle}</p>
            </div>
          </div>

          <div className={`grid grid-cols-1 ${sideGridTemplate} gap-6 flex-1 min-h-[620px]`}>
            {/* Left Side: Slide Thumbnails */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/80 via-slate-900/70 to-slate-950/80 shadow-2xl backdrop-blur-sm p-5 flex flex-col">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Slides</h2>
                <span className="text-xs text-slate-300">{slides.length || 'No'} in deck</span>
              </div>
              <div className="mt-4 space-y-3 overflow-y-auto pr-1 custom-scroll">
                {slides.map((slide, index) => (
                  <SlideThumbnail
                    key={index}
                    slide={slide}
                    index={index}
                    onClick={() => setActiveSlide(index)}
                    isActive={index === activeSlide}
                  />
                ))}
                {slides.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-white/10 bg-white/5 p-6 text-center text-sm text-slate-300">
                    Generate slides to see them lined up here.
                  </div>
                )}
              </div>
            </div>

            {/* Middle: Live Slide Preview */}
            <div className="rounded-3xl border border-white/10 bg-gradient-to-b from-slate-900/70 to-slate-950/80 shadow-2xl backdrop-blur-sm p-5 overflow-hidden">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold">Live preview</h2>
                {styleReferenceParam && (
                  <span className="text-xs text-slate-300">Style ref ready</span>
                )}
              </div>
              <div className="space-y-6 h-full overflow-y-auto pr-1 custom-scroll">
                {slides.length > 0 && (
                  <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl shadow-lg">
                    <SmartSlide
                      slide={slides[activeSlide]}
                      styleReference={styleReferenceParam}
                      handleContentChange={(field, value) =>
                        updateSlideContent(activeSlide, field, value)
                      }
                      handleFormattingChange={(field, value) =>
                        updateSlideFormatting(activeSlide, field, value)
                      }
                    />
                  </div>
                )}
                {isLoading && (
                  <div className="bg-slate-900/60 border border-white/5 p-6 rounded-2xl shadow-lg flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-14 w-14 border-4 border-blue-500/60 border-t-transparent"></div>
                  </div>
                )}
                {!isLoading && slides.length === 0 && (
                  <div className="text-center text-slate-300 bg-white/5 border border-white/10 p-10 rounded-2xl">
                    <p className="text-lg font-semibold">Your generated slides will appear here.</p>
                    <p className="text-sm text-slate-400 mt-2">Paste text, choose a style, manage your seed images, then generate.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side: Controls */}
            <Controls
              sourceText={sourceText}
              setSourceText={setSourceText}
              isLoading={isLoading}
              selectedStyle={selectedStyle}
              handleStyleChange={handleStyleChange}
              generateSlides={generateSlides}
              addSlide={addSlide}
              deleteSlide={() => deleteSlide(activeSlide)}
              fontSize={fontSize}
              setFontSize={setFontSize}
              fontColor={fontColor}
              setFontColor={setFontColor}
              textAlign={textAlign}
              setTextAlign={setTextAlign}
              promptTemplates={promptTemplates}
              updatePromptTemplate={updatePromptTemplate}
              exportSlides={exportSlides}
              handleSeedImageManager={handleSeedImageManager}
              isCollapsed={controlsCollapsed}
              onToggleCollapse={() => setControlsCollapsed(!controlsCollapsed)}
            />
          </div>
        </div>

        <SeedImageSelector
          seedImageOptions={seedImageOptions}
          showSeedImageSelection={showSeedImageSelection}
          generatingSeedImages={generatingSeedImages}
          seedImages={seedImages}
          toggleSeedImageSelection={toggleSeedImageSelection}
          applySeedImages={applySeedImages}
          selectedStyle={selectedStyle}
          currentGeneratingSeedImageIndex={currentGeneratingSeedImageIndex}
          onGenerate={generateSeedImageOptions}
          onClose={closeSeedImageManager}
          addSeedImageFromUrl={addSeedImageFromUrl}
          addSeedImageFromFile={addSeedImageFromFile}
          primarySeedImage={primarySeedImage}
          nounSeeds={nounSeeds}
          refreshNounSeeds={extractNounSeedsFromText}
          isExtractingNouns={isExtractingNouns}
          nounExtractionError={nounExtractionError}
          onNounPromptChange={updateNounSeedPrompt}
          onNounNameChange={updateNounSeedName}
          onNounImageUrlChange={setNounSeedImageFromUrl}
          onNounFileChange={setNounSeedImageFromFile}
          onRegenerateNounImage={regenerateNounSeedImage}
          onHydrateNouns={hydrateNounSeedImages}
          nounImageOptions={nounImageOptions}
          nounSearchStatus={nounSearchStatus}
          onSearchNounImages={searchNounSeedImages}
        />
      </main>
    </div>
  );
}

export default App;
