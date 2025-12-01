import React, { useState } from 'react';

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
}) => {
    const [customUrl, setCustomUrl] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const showModal = showSeedImageSelection || generatingSeedImages;
    const selectedCount = seedImages?.length || 0;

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
                        <p className="text-sm text-slate-500 mt-1">Generate, upload, or paste an image URL to steer your slides.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold border border-blue-100">Style: {selectedStyle}</span>
                        <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-sm font-semibold border border-emerald-100">{selectedCount} selected</span>
                        <button
                            onClick={applySeedImages}
                            disabled={!selectedCount}
                            className="rounded-full bg-slate-900 text-white px-4 py-2 text-sm font-semibold shadow hover:bg-slate-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Use selected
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
                                <span className="text-xs text-slate-500">{seedImageOptions.length} options ready</span>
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
        </div>
    );
};

export default SeedImageSelector;
