import React, { useEffect, useState } from 'react';

const SeedImageSelector = ({
    seedImageOptions,
    showSeedImageSelection,
    generatingSeedImages,
    seedImages,
    toggleSeedImageSelection,
    applySeedImages,
    selectedStyle,
    currentGeneratingSeedImageIndex,
    onGenerate,
    onClose,
    addSeedImageFromUrl,
    addSeedImageFromFile,
    primarySeedImage,
    nounSeeds = [],
    refreshNounSeeds,
    isExtractingNouns,
    nounExtractionError,
    onNounPromptChange,
    onNounImageUrlChange,
    onNounFileChange,
    onRegenerateNounImage,
    onHydrateNouns,
    nounImageOptions = {},
    nounSearchStatus = {},
    onSearchNounImages,
}) => {
    const [customUrl, setCustomUrl] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [nounUrlDrafts, setNounUrlDrafts] = useState({});
    const [nounSectionExpanded, setNounSectionExpanded] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const showModal = showSeedImageSelection || generatingSeedImages;
    const selectedCount = seedImages?.length || 0;
    const readyNounCount = nounSeeds?.filter((noun) => !!noun.imageUrl).length || 0;

    useEffect(() => {
        if (!showModal) return;
        nounSeeds
            .filter(
                (noun) =>
                    noun &&
                    !noun.imageUrl &&
                    !nounImageOptions[noun.id] &&
                    nounSearchStatus[noun.id] !== 'loading'
            )
            .forEach((noun) => onSearchNounImages?.(noun.id));
    }, [showModal, nounSeeds, nounImageOptions, nounSearchStatus, onSearchNounImages]);

    useEffect(() => {
        if (!imagePreview) return undefined;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setImagePreview(null);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [imagePreview]);

    const openImagePreview = (src, alt = '', meta = {}) => {
        if (!src) return;
        setImagePreview({
            src,
            alt: alt || 'Preview image',
            subtitle: meta.subtitle || '',
            source: meta.source || '',
            onUse: meta.onUse || null,
        });
    };

    const closeImagePreview = () => setImagePreview(null);

    const handleAddUrl = () => {
        const entries = customUrl
            .split(/[\n,]+/)
            .map((entry) => entry.trim())
            .filter(Boolean);
        if (entries.length === 0) {
            setErrorMessage('Paste one or more image URLs to add them.');
            setStatusMessage('');
            return;
        }
        addSeedImageFromUrl(entries);
        setStatusMessage(`Added ${entries.length} image${entries.length > 1 ? 's' : ''} from URL${entries.length > 1 ? 's' : ''}.`);
        setErrorMessage('');
        setCustomUrl('');
    };

    const handleFileChange = (event) => {
        const files = Array.from(event.target.files || []);
        event.target.value = '';
        if (!files.length) return;
        if (files.some((file) => !file.type.startsWith('image/'))) {
            setErrorMessage('Please upload image files only.');
            setStatusMessage('');
            return;
        }
        addSeedImageFromFile(files);
        setStatusMessage(`Uploaded ${files.length} image${files.length > 1 ? 's' : ''}.`);
        setErrorMessage('');
    };

    const handleNounPromptInput = (nounId, value) => {
        onNounPromptChange?.(nounId, value);
    };

    const handleNounUrlSave = (nounId) => {
        const url = (nounUrlDrafts[nounId] || '').trim();
        if (!url) {
            setErrorMessage('Paste an image URL for that noun.');
            setStatusMessage('');
            return;
        }
        onNounImageUrlChange?.(nounId, url);
        const nounLabel = nounSeeds.find((noun) => noun.id === nounId)?.noun || 'noun';
        setStatusMessage(`Updated "${nounLabel}" image from URL.`);
        setErrorMessage('');
        setNounUrlDrafts((prev) => ({ ...prev, [nounId]: '' }));
    };

    const handleNounUpload = (nounId, event) => {
        const files = Array.from(event.target.files || []);
        event.target.value = '';
        if (!files.length) return;
        onNounFileChange?.(nounId, files);
        const nounLabel = nounSeeds.find((noun) => noun.id === nounId)?.noun || 'noun';
        setStatusMessage(`Uploaded a seed image for "${nounLabel}".`);
        setErrorMessage('');
    };

    const handleRegenerateNoun = async (nounId) => {
        const nounLabel = nounSeeds.find((noun) => noun.id === nounId)?.noun || 'noun';
        setStatusMessage(`Generating a fresh image for "${nounLabel}"...`);
        await onRegenerateNounImage?.(nounId);
        setStatusMessage(`Refreshed the seed for "${nounLabel}".`);
    };

    const handleRefreshNouns = async () => {
        setStatusMessage('Rescanning text for nouns...');
        await refreshNounSeeds?.(true);
        setStatusMessage('Noun list updated from the source text.');
    };

    const handleHydrateNouns = async () => {
        setStatusMessage('Searching for noun image options...');
        await onHydrateNouns?.(nounSeeds);
        setStatusMessage('Pulled new noun image suggestions.');
    };
    const handleSearchNounImages = async (nounId, force = false) => {
        setErrorMessage('');
        setStatusMessage('');
        await onSearchNounImages?.(nounId, force);
    };

    const handleUseNounSuggestion = (nounId, url) => {
        onNounImageUrlChange?.(nounId, url);
        const nounLabel = nounSeeds.find((noun) => noun.id === nounId)?.noun || 'noun';
        setStatusMessage(`Locked in "${nounLabel}" from search.`);
    };

    const handleNounSectionToggle = () => setNounSectionExpanded((prev) => !prev);

    if (!showModal) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6 py-10">
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-indigo-500/10 blur-3xl"></div>
            <div className="relative z-10 w-full max-w-6xl bg-white/95 text-slate-900 rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                <div className="flex items-center justify-between px-8 pt-8 pb-4">
                    <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-blue-500 font-semibold">Seed Image Studio</p>
                        <h2 className="text-2xl font-bold mt-1">Curate the visual DNA</h2>
                        <p className="text-sm text-slate-500 mt-1">Search stock images for nouns first, then generate only if needed.</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap justify-end">
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold border border-blue-100">Style: {selectedStyle}</span>
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold border border-emerald-100">{selectedCount} selected</span>
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-sm font-semibold border border-slate-200">
                            Nouns: {readyNounCount}/{nounSeeds.length || 0}
                        </span>
                        <button
                            onClick={applySeedImages}
                            disabled={!selectedCount && !readyNounCount}
                            className="rounded-full bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Use seeds & nouns
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-full border border-slate-200 text-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-100 transition"
                        >
                            Close
                        </button>
                    </div>
                </div>

                {generatingSeedImages ? (
                    <div className="px-8 pb-10">
                        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 rounded-2xl p-10 flex flex-col items-center justify-center gap-4">
                            <div className="h-14 w-14 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"></div>
                            <div className="text-center space-y-1">
                                <p className="text-lg font-semibold text-slate-800">Generating seed image {currentGeneratingSeedImageIndex} of 3</p>
                                <p className="text-sm text-slate-600">Pulling concepts from your text in the "{selectedStyle}" mood.</p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-3 gap-8 px-8 pb-8">
                        <div className="lg:col-span-1 bg-slate-50/80 border border-slate-100 rounded-2xl p-5 space-y-5 shadow-inner">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-semibold text-slate-800">Create options</h3>
                                    <span className="text-xs text-slate-500">AI + custom</span>
                                </div>
                                <button
                                    className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition"
                                    onClick={onGenerate}
                                >
                                    Generate from text
                                </button>
                                <p className="text-xs text-slate-500">We will pull 3 fresh concepts based on the text you added.</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Add from web</label>
                                <textarea
                                    value={customUrl}
                                    onChange={(e) => setCustomUrl(e.target.value)}
                                    placeholder="Paste one or more image URLs (comma or newline separated)"
                                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[88px]"
                                />
                                <button
                                    className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition"
                                    onClick={handleAddUrl}
                                >
                                    Add URL{customUrl.trim().includes('\n') ? 's' : ''}
                                </button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Upload an image</label>
                                <label className="flex items-center justify-between w-full rounded-lg border border-dashed border-slate-300 bg-white px-4 py-3 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition">
                                    <span className="text-sm text-slate-700 font-medium">Choose file</span>
                                    <span className="text-xs text-slate-500">PNG, JPG, JPEG</span>
                                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                                </label>
                            </div>
                            <div className="space-y-3 border border-slate-200 rounded-2xl bg-white/80 p-4 shadow-inner">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500 font-semibold">Noun anchors</p>
                                        <p className="text-[11px] text-slate-500">Search stock images for each noun before generating new art.</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            className="px-3 py-1 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                                            onClick={handleNounSectionToggle}
                                        >
                                            {nounSectionExpanded ? 'Collapse' : 'Expand'}
                                        </button>
                                        <button
                                            className="px-3 py-1 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                                            onClick={handleRefreshNouns}
                                        >
                                            Rescan
                                        </button>
                                        <button
                                            className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                                            onClick={handleHydrateNouns}
                                        >
                                            Find images
                                        </button>
                                    </div>
                                </div>

                                {nounExtractionError && (
                                    <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
                                        {nounExtractionError}
                                    </div>
                                )}

                                {isExtractingNouns ? (
                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                        <div className="h-4 w-4 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                                        <span>Scanning text for nouns...</span>
                                    </div>
                                ) : nounSeeds.length === 0 ? (
                                    <div className="text-xs text-slate-600 bg-white rounded-lg border border-dashed border-slate-200 p-3">
                                        No nouns detected yet. Paste some text and tap Rescan to pull recurring places and objects.
                                    </div>
                                ) : (
                                    <div
                                        className={`space-y-3 overflow-y-auto pr-1 custom-scroll ${
                                            nounSectionExpanded ? 'max-h-[70vh]' : 'max-h-[360px]'
                                        }`}
                                    >
                                        {nounSeeds.map((noun) => {
                                            const urlDraft = nounUrlDrafts[noun.id] || '';
                                            const options = nounImageOptions[noun.id] || [];
                                            const searchState = nounSearchStatus[noun.id] || 'idle';
                                            return (
                                                <div key={noun.id} className="rounded-xl border border-slate-200 bg-white p-3 space-y-3 shadow-sm">
                                                    <div className="flex gap-3">
                                                        {noun.imageUrl ? (
                                                            <button
                                                                type="button"
                                                                className="relative h-16 w-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center text-[11px] text-slate-500 group"
                                                                onClick={() =>
                                                                    openImagePreview(noun.imageUrl, noun.noun, {
                                                                        subtitle: noun.description || '',
                                                                        source: 'Noun seed',
                                                                    })
                                                                }
                                                                title="Click to expand image"
                                                            >
                                                                <img src={noun.imageUrl} alt={noun.noun} className="w-full h-full object-cover transition group-hover:scale-105" />
                                                                <span className="absolute inset-x-0 bottom-0 bg-black/40 text-white text-[10px] px-1 py-0.5 opacity-0 group-hover:opacity-100 transition">
                                                                    Expand
                                                                </span>
                                                                {noun.occurrences ? (
                                                                    <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                                                                        {noun.occurrences}x
                                                                    </span>
                                                                ) : null}
                                                            </button>
                                                        ) : (
                                                            <div className="relative h-16 w-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center text-[11px] text-slate-500">
                                                                <span>Awaiting image</span>
                                                                {noun.occurrences ? (
                                                                    <span className="absolute -top-2 -right-2 bg-blue-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                                                                        {noun.occurrences}x
                                                                    </span>
                                                                ) : null}
                                                            </div>
                                                        )}
                                                        <div className="flex-1 space-y-2">
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="min-w-0">
                                                                    <p className="text-sm font-semibold text-slate-800 capitalize truncate">{noun.noun}</p>
                                                                    {noun.description && (
                                                                        <p className="text-[11px] text-slate-500 overflow-hidden text-ellipsis max-h-10">{noun.description}</p>
                                                                    )}
                                                                </div>
                                                                {noun.imageUrl ? (
                                                                    <span className="text-[11px] font-semibold text-emerald-600">locked</span>
                                                                ) : (
                                                                    <span className="text-[11px] font-semibold text-amber-600">needs image</span>
                                                                )}
                                                            </div>
                                                            <textarea
                                                                value={noun.prompt || ''}
                                                                onChange={(e) => handleNounPromptInput(noun.id, e.target.value)}
                                                                placeholder="Prompt to describe this noun's look"
                                                                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[64px]"
                                                            />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div className="col-span-2 flex gap-2">
                                                            <input
                                                                type="text"
                                                                value={urlDraft}
                                                                onChange={(e) => setNounUrlDrafts((prev) => ({ ...prev, [noun.id]: e.target.value }))}
                                                                placeholder="Paste image URL"
                                                                className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            />
                                                            <button
                                                                className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                                                                onClick={() => handleNounUrlSave(noun.id)}
                                                            >
                                                                Set URL
                                                            </button>
                                                        </div>
                                                        <label className="flex items-center justify-center w-full rounded-lg border border-dashed border-slate-300 bg-white px-3 py-2 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition text-xs font-semibold text-slate-700">
                                                            Upload
                                                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleNounUpload(noun.id, e)} />
                                                        </label>
                                                        <button
                                                            className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                                                            onClick={() => handleRegenerateNoun(noun.id)}
                                                        >
                                                            Generate instead
                                                        </button>
                                                    </div>

                                                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-2">
                                                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                                                            <span>Top image matches</span>
                                                            <button
                                                                className="px-2 py-1 rounded-full border border-slate-200 hover:bg-white text-[11px] font-semibold"
                                                                onClick={() => handleSearchNounImages(noun.id, true)}
                                                            >
                                                                Refresh search
                                                            </button>
                                                        </div>
                                                        {searchState === 'loading' ? (
                                                            <div className="flex items-center gap-2 text-xs text-slate-600">
                                                                <div className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin"></div>
                                                                <span>Searching Unsplash/Google...</span>
                                                            </div>
                                                        ) : searchState === 'unconfigured' ? (
                                                            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                                                                Add Unsplash or Google image search keys to .env to see suggestions.
                                                            </p>
                                                        ) : options.length > 0 ? (
                                                            <div className="grid grid-cols-3 gap-2">
                                                                {options.slice(0, 3).map((option, idx) => {
                                                                    const isActive = noun.imageUrl === option.url;
                                                                    return (
                                                                        <button
                                                                            key={`${option.url}-${idx}`}
                                                                            className={`relative aspect-square rounded-lg overflow-hidden border transition text-left ${
                                                                                isActive
                                                                                    ? 'border-blue-500 ring-2 ring-blue-200'
                                                                                    : 'border-slate-200 hover:border-blue-300'
                                                                            }`}
                                                                            onClick={() => handleUseNounSuggestion(noun.id, option.url)}
                                                                            type="button"
                                                                        >
                                                                            <img
                                                                                src={option.thumb || option.url}
                                                                                alt={option.alt || noun.noun}
                                                                                className="w-full h-full object-cover"
                                                                                onClick={(e) => {
                                                                                    e.preventDefault();
                                                                                    e.stopPropagation();
                                                                                    openImagePreview(option.url, option.alt || noun.noun, {
                                                                                        subtitle: option.source ? `Source: ${option.source}` : '',
                                                                                        onUse: () => handleUseNounSuggestion(noun.id, option.url),
                                                                                    });
                                                                                }}
                                                                            />
                                                                            <span className="absolute bottom-1 left-1 bg-white/80 text-[10px] px-2 py-0.5 rounded-full text-slate-700 font-semibold">
                                                                                {option.source || 'search'}
                                                                            </span>
                                                                            {isActive && (
                                                                                <span className="absolute top-1 right-1 bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full shadow">
                                                                                    Selected
                                                                                </span>
                                                                            )}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <p className="text-xs text-slate-600">No matches yet. Run a search or paste/generate instead.</p>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            {statusMessage && (
                                <div className="rounded-lg border border-green-100 bg-green-50 px-3 py-2 text-xs text-green-700">
                                    {statusMessage}
                                </div>
                            )}
                            {errorMessage && (
                                <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
                                    {errorMessage}
                                </div>
                            )}
                            {selectedCount > 0 && (
                                <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-3 space-y-3">
                                    <p className="text-xs font-semibold text-blue-700">Selected seeds ({selectedCount})</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {seedImages.slice(0, 6).map((url, idx) => (
                                            <div key={`${url}-${idx}`} className="aspect-square rounded-lg overflow-hidden border border-blue-100">
                                                <img src={url} alt={`Selected seed ${idx + 1}`} className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                    </div>
                                    {primarySeedImage && (
                                        <div className="rounded-lg overflow-hidden border border-blue-100 shadow-inner">
                                            <img src={primarySeedImage} alt="Primary seed" className="w-full h-28 object-cover" />
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="lg:col-span-2">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800">Seed gallery</h3>
                                    <p className="text-xs text-slate-500">Toggle cards to select multiple seeds, then apply.</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-500">{seedImageOptions.length} options ready</span>
                                    <span className="text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                                        Nouns locked: {readyNounCount}/{nounSeeds.length || 0}
                                    </span>
                                </div>
                            </div>

                            {seedImageOptions.length === 0 ? (
                                <div className="border border-dashed border-slate-200 rounded-2xl p-10 bg-white/70 text-center">
                                    <p className="text-slate-700 font-semibold">No seed images yet.</p>
                                    <p className="text-sm text-slate-500 mt-1">Generate from your text or add your own image to get started.</p>
                                </div>
                            ) : (
                                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {seedImageOptions.map((option, index) => {
                                        const isActive = seedImages?.includes(option.url);
                                        return (
                                            <button
                                                key={`${option.url}-${index}`}
                                                onClick={() => toggleSeedImageSelection(option.url)}
                                                className={`group relative text-left rounded-2xl border overflow-hidden transition ${
                                                    isActive
                                                        ? 'border-blue-500 shadow-lg shadow-blue-100'
                                                        : 'border-slate-200 hover:border-blue-300 hover:shadow-lg hover:shadow-blue-50'
                                                }`}
                                                type="button"
                                            >
                                                <div className="aspect-square bg-slate-100 overflow-hidden">
                                                    <img
                                                        src={option.url}
                                                        alt={`Seed option ${index + 1}`}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    />
                                                </div>
                                                <div className="p-3 space-y-1">
                                                    <p
                                                        className="text-sm font-semibold text-slate-800 whitespace-normal break-words leading-snug"
                                                        title={option.concept || 'Seed idea'}
                                                    >
                                                        {option.concept || 'Seed idea'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {option.source === 'upload' ? 'Uploaded' : option.source === 'url' ? 'From URL' : 'AI generated'}
                                                    </p>
                                                </div>
                                                {isActive && (
                                                    <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded-full shadow">
                                                        Selected
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {imagePreview && (
                <div
                    className="fixed inset-0 z-[70] flex items-center justify-center px-6 py-10"
                    onClick={closeImagePreview}
                    role="presentation"
                >
                    <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
                    <div
                        className="relative z-10 w-full max-w-4xl bg-white text-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
                            <div>
                                <p className="text-xs uppercase tracking-[0.2em] text-slate-500 font-semibold">Image preview</p>
                                <p className="text-sm font-semibold text-slate-800">{imagePreview.alt}</p>
                                {imagePreview.subtitle && <p className="text-xs text-slate-500">{imagePreview.subtitle}</p>}
                            </div>
                            <button
                                className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                                onClick={closeImagePreview}
                            >
                                Close
                            </button>
                        </div>
                        <div className="bg-black flex items-center justify-center">
                            <img
                                src={imagePreview.src}
                                alt={imagePreview.alt}
                                className="max-h-[72vh] w-full object-contain bg-black"
                            />
                        </div>
                        <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-t border-slate-200">
                            <span className="text-xs text-slate-600">
                                {imagePreview.source ? `Source: ${imagePreview.source}` : 'Click outside or Close to return'}
                            </span>
                            {imagePreview.onUse && (
                                <button
                                    className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition"
                                    onClick={() => {
                                        imagePreview.onUse?.();
                                        closeImagePreview();
                                    }}
                                >
                                    Use this image
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SeedImageSelector;
