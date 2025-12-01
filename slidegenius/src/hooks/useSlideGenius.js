import { useState } from 'react';
import { parseContent } from '../Logic/ContentParser';
import { generateSlides as generateSlidesFromGenerator } from '../Logic/SlideGenerator';
import { generativeModel } from '../Logic/gemini';
import { getMasterReferenceImage, generateImage } from '../Logic/ImageGenerator';
import { exportSlidesToPptx } from '../Logic/exportSlides';
import { defaultPromptTemplates, fillPrompt } from '../Logic/promptTemplates';
import { isImageSearchConfigured, searchStockImages } from '../Logic/imageSearch';

const cleanJsonText = (text = '') => text.replace(/```json|```/gi, '').trim();

const escapeRegExp = (text = '') => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const countOccurrences = (haystack = '', needle = '') => {
    if (!haystack || !needle) return 0;
    const regex = new RegExp(`\\b${escapeRegExp(needle)}\\b`, 'gi');
    return (haystack.match(regex) || []).length;
};

const nounMatchesText = (text = '', noun = '') => countOccurrences(text, noun) > 0;

/**
 * Custom hook for managing the state and logic of the slide generation application.
 */
export const useSlideGenius = () => {
    // State for the source text used to generate slides.
    const [sourceText, setSourceText] = useState('');
    // State for the array of slides.
    const [slides, setSlides] = useState([]);
    // State for the loading status of the application.
    const [isLoading, setIsLoading] = useState(false);
    // State for the selected slide style.
    const [selectedStyle, setSelectedStyle] = useState('minimalist, clean, professional');
    // State for the style reference parameter.
    const [styleReferenceParam, setStyleReferenceParam] = useState('');
    // State for the selected seed images (can be multiple).
    const [seedImages, setSeedImages] = useState([]);
    // State for prompt templates used when talking to Gemini.
    const [promptTemplates, setPromptTemplates] = useState(defaultPromptTemplates);
    // New states for seed image selection
    const [seedImageOptions, setSeedImageOptions] = useState([]);
    const [showSeedImageSelection, setShowSeedImageSelection] = useState(false);
    const [generatingSeedImages, setGeneratingSeedImages] = useState(false);
    const [currentGeneratingSeedImageIndex, setCurrentGeneratingSeedImageIndex] = useState(0); // New state
    // Noun-driven seed anchors
    const [nounSeeds, setNounSeeds] = useState([]);
    const [nounSeedSource, setNounSeedSource] = useState('');
    const [isExtractingNouns, setIsExtractingNouns] = useState(false);
    const [nounExtractionError, setNounExtractionError] = useState('');
    const [nounImageOptions, setNounImageOptions] = useState({});
    const [nounSearchStatus, setNounSearchStatus] = useState({});
    // Keep the manager visible even when the user opens it manually.
    const openSeedImageManager = async () => {
        setShowSeedImageSelection(true);
        await extractNounSeedsFromText();
        if (!generatingSeedImages && seedImageOptions.length === 0 && sourceText.trim()) {
            generateSeedImageOptions();
        }
    };
    const closeSeedImageManager = () => setShowSeedImageSelection(false);
    // State for the font size.
    const [fontSize, setFontSize] = useState(16);
    // State for the font color.
    const [fontColor, setFontColor] = useState('#ffffff');
    // State for the text alignment.
    const [textAlign, setTextAlign] = useState('left');

    /**
     * Handles changes to the selected style.
     * @param {string} style - The new style.
     */
    const handleStyleChange = (style) => {
        setSelectedStyle(style);
        setSeedImages([]); // Reset seed images when style changes
        setShowSeedImageSelection(false);
        setSeedImageOptions([]);
    };

    /**
     * Updates an individual prompt template.
     * @param {string} key - Template key to update.
     * @param {string} value - New template text.
     */
    const updatePromptTemplate = (key, value) => {
        setPromptTemplates((prev) => ({ ...prev, [key]: value }));
    };

    /**
     * Builds a concise query string for stock image search based on noun context.
     */
    const buildNounSearchQuery = (noun = {}) => {
        const parts = [
            noun?.noun || noun?.name || '',
            noun?.description || '',
            noun?.prompt || '',
            selectedStyle,
        ];
        return parts
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 180);
    };

    /**
     * Fetches up to 3 stock image candidates for a noun using Unsplash/Google search.
     */
    const searchNounSeedImages = async (nounId, force = false, nounPool = nounSeeds) => {
        const noun = (nounPool || nounSeeds || []).find((item) => item.id === nounId);
        if (!nounId || !noun) return [];
        if (!force && nounImageOptions[nounId]?.length) {
            return nounImageOptions[nounId];
        }

        if (!isImageSearchConfigured()) {
            setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'unconfigured' }));
            return [];
        }

        setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'loading' }));
        try {
            const query = buildNounSearchQuery(noun) || noun.noun;
            const results = await searchStockImages(query, 3);
            setNounImageOptions((prev) => ({ ...prev, [nounId]: results }));
            setNounSearchStatus((prev) => ({ ...prev, [nounId]: results.length ? 'done' : 'empty' }));
            return results;
        } catch (error) {
            console.error('Noun image search failed:', error);
            setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'error' }));
            return [];
        }
    };

    /**
     * Searches for nouns that still need images and stores the top results.
     */
    const searchImagesForNounList = async (nounsToSearch = nounSeeds) => {
        const queue = Array.isArray(nounsToSearch) ? nounsToSearch : nounSeeds;
        for (const noun of queue) {
            if (!noun || noun.imageUrl) continue;
            await searchNounSeedImages(noun.id, true, queue);
        }
        return queue;
    };

    /**
     * Extracts key nouns (people, places, objects, things) from the source text and prepares seed slots for them.
     * @param {boolean} force - When true, re-run extraction even if we already have nouns for this text.
     */
    const extractNounSeedsFromText = async (force = false) => {
        const trimmedText = sourceText.trim();
        if (!trimmedText) {
            setNounSeeds([]);
            setNounSeedSource('');
            return [];
        }

        if (!force && nounSeeds.length > 0 && nounSeedSource === trimmedText) {
            return nounSeeds;
        }

        setIsExtractingNouns(true);
        setNounExtractionError('');

        try {
            const limitedText = trimmedText.length > 6000 ? `${trimmedText.slice(0, 6000)}...` : trimmedText;
            const nounPromptTemplate =
                promptTemplates.nounExtractionPrompt ||
                'From the following text, list up to 8 unique nouns that are places, objects, people, or key things. Prefer nouns that repeat. Respond ONLY with JSON array: [{"name": "noun", "description": "brief context"}]. Text: {{text}}';
            const nounPrompt = fillPrompt(nounPromptTemplate, { text: limitedText });

            const result = await generativeModel.generateContent(nounPrompt);
            const response = await result.response;
            const rawText = cleanJsonText(response.text());

            let parsed;
            try {
                parsed = JSON.parse(rawText);
            } catch (error) {
                console.error('Failed to parse noun JSON from Gemini:', rawText, error);
                throw new Error('Gemini did not return valid noun JSON.');
            }

            const nounList = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.nouns) ? parsed.nouns : [];
            const merged = [];
            const seen = new Set();

            nounList.forEach((entry, index) => {
                const rawName =
                    typeof entry === 'string'
                        ? entry
                        : entry?.name || entry?.noun || entry?.term || entry?.label || '';
                const name = (rawName || '').toString().trim();
                if (!name) return;
                const key = name.toLowerCase();
                if (seen.has(key)) return;
                seen.add(key);

                const existing = nounSeeds.find((noun) => noun.noun.toLowerCase() === key);
                const description = (entry?.description || entry?.context || '').toString().trim();
                const defaultPrompt = description
                    ? `Depict ${name} true to this context: ${description}`
                    : `Clear, consistent depiction of ${name}`;

                merged.push({
                    id: existing?.id || `noun-${Date.now()}-${index}`,
                    noun: name,
                    description,
                    prompt: existing?.prompt || entry?.prompt || defaultPrompt,
                    imageUrl: existing?.imageUrl || entry?.imageUrl || '',
                    occurrences: countOccurrences(trimmedText, name),
                });
            });

            setNounSeeds(merged);
            setNounSeedSource(trimmedText);
            searchImagesForNounList(merged);
            return merged;
        } catch (error) {
            console.error('Noun extraction failed:', error);
            setNounExtractionError(error.message || 'Failed to extract nouns.');
            return nounSeeds;
        } finally {
            setIsExtractingNouns(false);
        }
    };

    /**
     * Updates a noun's image URL (uploaded, generated, or pasted).
     * @param {string} nounId - The noun entry identifier.
     * @param {string} imageUrl - New image URL or data URI.
     */
    const setNounSeedImageUrl = (nounId, imageUrl) => {
        if (!nounId) return;
        setNounSeeds((prev) =>
            prev.map((noun) => (noun.id === nounId ? { ...noun, imageUrl: imageUrl || noun.imageUrl || '' } : noun))
        );
        setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'done' }));
    };

    /**
     * Assigns an external image URL to a noun entry.
     * @param {string} nounId
     * @param {string} url
     */
    const setNounSeedImageFromUrl = (nounId, url) => {
        if (!nounId || !url) return;
        setNounSeedImageUrl(nounId, url.trim());
    };

    /**
     * Updates a noun's label so the user can refine anchors.
     * @param {string} nounId
     * @param {string} nounValue
     */
    const updateNounSeedName = (nounId, nounValue) => {
        if (!nounId) return;
        const name = (nounValue || '').trim();
        setNounSeeds((prev) =>
            prev.map((noun) =>
                noun.id === nounId
                    ? {
                          ...noun,
                          noun: name,
                          occurrences: name ? countOccurrences(sourceText, name) : 0,
                      }
                    : noun
            )
        );
        setNounImageOptions((prev) => ({ ...prev, [nounId]: [] }));
        setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'idle' }));
    };

    /**
     * Updates a noun's generation prompt.
     * @param {string} nounId
     * @param {string} prompt
     */
    const updateNounSeedPrompt = (nounId, prompt) => {
        setNounSeeds((prev) => prev.map((noun) => (noun.id === nounId ? { ...noun, prompt } : noun)));
    };

    /**
     * Reads uploaded file(s) and assigns the image to a noun entry.
     * @param {string} nounId
     * @param {File|File[]} files
     */
    const setNounSeedImageFromFile = async (nounId, files) => {
        const fileList = Array.isArray(files) ? files : files ? [files] : [];
        if (!nounId || fileList.length === 0) return;

        try {
            const uploads = await Promise.all(
                fileList.map(
                    (file) =>
                        new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () => resolve(reader.result);
                            reader.onerror = reject;
                            reader.readAsDataURL(file);
                        })
                )
            );
            const firstImage = uploads[0];
            setNounSeedImageUrl(nounId, firstImage);
        } catch (error) {
            console.error('Failed to read uploaded noun seed image:', error);
            alert('We could not read that image. Please try again.');
        }
    };

    /**
     * Generates or regenerates a noun's seed image using its prompt and the selected style.
     * @param {string} nounId
     */
    const regenerateNounSeedImage = async (nounId) => {
        const noun = nounSeeds.find((item) => item.id === nounId);
        if (!noun) return null;

        try {
            setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'generating' }));
            const seedContext = [...seedImages, noun.imageUrl].filter(Boolean);
            const url = await generateImage(
                noun.prompt || `Depict ${noun.noun}`,
                selectedStyle,
                seedContext,
                `Keep the look of ${noun.noun} consistent. ${noun.description || ''}`
            );
            setNounSeedImageUrl(nounId, url);
            return url;
        } catch (error) {
            console.error('Failed to regenerate noun seed image:', error);
            return null;
        } finally {
            setNounSearchStatus((prev) => ({ ...prev, [nounId]: 'done' }));
        }
    };

    /**
     * Generates images for any nouns that do not yet have an assigned seed.
     * @param {Array} nounsToHydrate - Optional noun list to hydrate, defaults to state.
     */
    const hydrateNounSeedImages = async (nounsToHydrate = nounSeeds, allowGenerationFallback = false) => {
        const queue = Array.isArray(nounsToHydrate) ? nounsToHydrate : nounSeeds;
        const hydrated = [];
        for (const noun of queue) {
            if (!noun) continue;
            if (noun.imageUrl) {
                hydrated.push(noun);
                continue;
            }
            try {
                const results = await searchNounSeedImages(noun.id, true, queue);
                if (results.length > 0) {
                    hydrated.push(noun);
                    continue;
                }
                if (allowGenerationFallback) {
                    const url = await regenerateNounSeedImage(noun.id);
                    hydrated.push({ ...noun, imageUrl: url || noun.imageUrl || '' });
                } else {
                    hydrated.push(noun);
                }
            } catch (error) {
                console.error('Failed to hydrate noun seed image:', error);
                hydrated.push(noun);
            }
        }
        return hydrated;
    };

    /**
     * Generates 3 seed image options for the user to pick from.
     */
    const generateSeedImageOptions = async () => {
        setShowSeedImageSelection(true);
        setGeneratingSeedImages(true);
        setCurrentGeneratingSeedImageIndex(0); // Reset on start
        try {
            const trimmedText = sourceText.trim();
            if (!trimmedText) {
                alert('Add some source text first so we can craft seed images.');
                setGeneratingSeedImages(false);
                return;
            }
            const limitedText = trimmedText.length > 5000 ? `${trimmedText.slice(0, 5000)}...` : trimmedText;

            let textSummary = '';
            const summaryPrompt = fillPrompt(promptTemplates.seedSummaryPrompt, { text: limitedText });
            const summaryResult = await generativeModel.generateContent(summaryPrompt);
            const summaryResponse = await summaryResult.response;
            textSummary = summaryResponse.text();
            console.log("Source text summary for seed image generation:", textSummary);

            const seedPrompts = [];
            for (let i = 0; i < 3; i++) {
                setCurrentGeneratingSeedImageIndex(i + 1); // Update index for current image being generated
                const prompt = fillPrompt(promptTemplates.seedConceptPrompt, {
                    style: selectedStyle,
                    summary: textSummary,
                    text: limitedText,
                    option: i + 1,
                });
                const result = await generativeModel.generateContent(prompt);
                const response = await result.response;
                const seedConcept = response.text();
                // Use the modified generateImage to get a placeholder URL based on this concept
                const imageUrl = await generateImage(seedConcept, selectedStyle, [], seedConcept); // No seed images for seed options
                seedPrompts.push({ concept: seedConcept, url: imageUrl });
            }
            setSeedImageOptions((prev) => {
                const customSeeds = prev.filter((option) => option.source === 'url' || option.source === 'upload');
                return [...customSeeds, ...seedPrompts];
            });
            setShowSeedImageSelection(true);
        } catch (error) {
            console.error("Failed to generate seed image options:", error);
            alert("Failed to generate seed image options. See console for details.");
        } finally {
            setGeneratingSeedImages(false);
            setCurrentGeneratingSeedImageIndex(0); // Reset after completion
        }
    };

    /**
     * Add a custom seed image via URL.
     * @param {string} imageUrl - The URL provided by the user.
     */
    const addSeedImageFromUrl = (imageUrl) => {
        if (!imageUrl) return;
        const urlCandidates = Array.isArray(imageUrl)
            ? imageUrl
            : imageUrl
                .split(/[\n,]+/)
                .map((entry) => entry.trim())
                .filter(Boolean);
        if (urlCandidates.length === 0) return;

        setSeedImageOptions((prev) => {
            const existingUrls = new Set(prev.map((option) => option.url));
            const newEntries = urlCandidates
                .filter((url) => !existingUrls.has(url))
                .map((url) => ({ concept: 'Custom URL seed', url, source: 'url' }));
            return [...newEntries, ...prev];
        });
        setShowSeedImageSelection(true);
    };

    /**
     * Add a custom seed image via uploaded file.
     * @param {File} file - The uploaded image file.
     */
    const addSeedImageFromFile = async (files) => {
        const fileList = Array.isArray(files) ? files : files ? [files] : [];
        if (fileList.length === 0) return;

        try {
            const uploads = await Promise.all(
                fileList.map(
                    (file) =>
                        new Promise((resolve, reject) => {
                            const reader = new FileReader();
                            reader.onload = () =>
                                resolve({
                                    concept: file.name ? `Upload: ${file.name}` : 'Uploaded seed image',
                                    url: reader.result,
                                    source: 'upload',
                                });
                            reader.onerror = reject;
                            reader.readAsDataURL(file);
                        })
                )
            );

            setSeedImageOptions((prev) => {
                const existingUrls = new Set(prev.map((option) => option.url));
                const uniqueUploads = uploads.filter((upload) => !existingUrls.has(upload.url));
                return [...uniqueUploads, ...prev];
            });
            setShowSeedImageSelection(true);
        } catch (error) {
            console.error("Failed to read uploaded image:", error);
            alert("We could not read one of those images. Please try again.");
        }
    };

    /**
     * Toggles a seed image selection in/out of the active list.
     * @param {string} imageUrl - The URL of the seed image.
     */
    const toggleSeedImageSelection = (imageUrl) => {
        if (!imageUrl) return;
        setSeedImages((prev) =>
            prev.includes(imageUrl) ? prev.filter((url) => url !== imageUrl) : [...prev, imageUrl]
        );
    };

    /**
     * Applies the selected seed images and optionally triggers slide generation.
     */
    const applySeedImages = () => {
        const hasAnySeeds = seedImages.length > 0 || nounSeeds.some((noun) => !!noun.imageUrl);
        if (!hasAnySeeds) {
            alert('Select at least one seed image or add an image for a noun to continue.');
            return;
        }
        setShowSeedImageSelection(false);
        if (sourceText.trim()) {
            generateSlides();
        }
    };


    /**
     * Generates slides from the source text.
     */
    const generateSlides = async () => {
        if (!sourceText.trim()) {
            alert('Please enter some source text or drop a file.');
            return;
        }

        const extractedNouns = await extractNounSeedsFromText(true);
        const nounAnchors = extractedNouns.length ? extractedNouns : nounSeeds;
        const hasAnySeeds = seedImages.length > 0 || nounAnchors.some((noun) => !!noun.imageUrl);

        if (!hasAnySeeds) {
            // If no seed image is selected anywhere, initiate the selection process
            await generateSeedImageOptions();
            return; // Stop here, wait for user to select seed image
        }


        setIsLoading(true);
        setSlides([]);

        try {
            const file = new File([sourceText], "source.txt", { type: "text/plain" });
            const rawText = await parseContent(file);

            const slideGenerationPrompt = `Parse the following text into a series of distinct slide objects. Each slide object should have a "title" (string) and "bulletPoints" (array of strings). The response should be a JSON array of these slide objects. Ensure each slide has a clear, concise title and relevant bullet points summarizing the content.

                    Example Format:
                    [
                        {
                            "title": "Slide Title 1",
                            "bulletPoints": [
                                "Bullet point 1 for slide 1",
                                "Bullet point 2 for slide 1"
                            ]
                        },
                        {
                            "title": "Slide Title 2",
                            "bulletPoints": [
                                "Bullet point 1 for slide 2",
                                "Bullet point 2 for slide 2"
                            ]
                        }
                    ]

                    Text to parse:
                    ${rawText}`;

            const result = await generativeModel.generateContent(slideGenerationPrompt);
            const response = await result.response;
            const text = response.text();
            let parsedSlidesData;
            let cleanedText = text;
            try {
                // Clean the text to remove markdown and other unwanted characters
                cleanedText = text.replace(/```json\n|\n```/g, '').trim();
                parsedSlidesData = JSON.parse(cleanedText);
            } catch (e) {
                console.error("Failed to parse JSON from Gemini response:", cleanedText);
                alert("Failed to parse slide data from Gemini. Please try again or refine your input.");
                setIsLoading(false);
                return;
            }

            // Transform parsedSlidesData into the format expected by generateSlidesFromGenerator
            const processedChunks = parsedSlidesData.map(slideData => ({
                content: slideData, // { title, bulletPoints }
                isAnchor: false, // Default to false, can be made dynamic later if needed
                type: 'text' // Default to text, can be made dynamic later if needed
            }));

            const styleRef = await getMasterReferenceImage(selectedStyle);
            setStyleReferenceParam(styleRef);

            const generatedSlides = await generateSlidesFromGenerator(processedChunks, styleRef, promptTemplates, seedImages, nounAnchors);
            setSlides(generatedSlides);

            // Asynchronously generate images for each slide
            generatedSlides.forEach(async (slide, index) => {
                if (slide.visual && slide.visual.prompt) {
                    const slideNounContext = (slide.nounContext && slide.nounContext.length)
                        ? slide.nounContext
                        : nounAnchors.filter((noun) => nounMatchesText(`${slide.title} ${slide.content}`, noun.noun || noun.name));
                    const nounSeedImages = (slideNounContext || []).map((noun) => noun.imageUrl).filter(Boolean);
                    const mergedSeedImages = Array.from(new Set([...(slide.seedImages || seedImages || []), ...nounSeedImages])).filter(Boolean);
                    const imageUrl = await generateImage(
                        slide.visual.prompt,
                        styleRef,
                        mergedSeedImages,
                        `${slide.title}\n${slide.content}`
                    );
                    setSlides(prevSlides => {
                        const newSlides = [...prevSlides];
                        newSlides[index].visual.url = imageUrl;
                        newSlides[index].seedImages = mergedSeedImages;
                        newSlides[index].nounContext = slideNounContext;
                        newSlides[index].fullText = `${slide.title}\n${slide.content}`;
                        return newSlides;
                    });
                }
            });

        } catch (error) {
            console.error("Failed to generate slides:", error);
            alert("Failed to generate slides. See console for details.");
        }

        setIsLoading(false);
    };


    /**
     * Adds a new slide to the presentation.
     */
    const addSlide = () => {
        const newSlide = {
            type: 'text',
            title: 'New Slide',
            content: 'This is a new slide.',
            formatting: { fontSize, fontColor, textAlign },
        };
        setSlides([...slides, newSlide]);
    };

    /**
     * Deletes a slide from the presentation.
     * @param {number} index - The index of the slide to delete.
     */
    const deleteSlide = (index) => {
        const newSlides = [...slides];
        newSlides.splice(index, 1);
        setSlides(newSlides);
    };

    /**
     * Updates the content of a slide.
     * @param {number} index - The index of the slide to update.
     * @param {string} field - The field to update (e.g., 'title', 'content').
     * @param {string} value - The new value of the field.
     */
    const updateSlideContent = (index, field, value) => {
        const newSlides = [...slides];
        newSlides[index] = { ...newSlides[index], [field]: value };
        setSlides(newSlides);
    };

    /**
     * Updates the formatting of a slide.
     * @param {number} index - The index of the slide to update.
     * @param {string} field - The formatting field to update (e.g., 'fontSize', 'fontColor').
     * @param {string} value - The new value of the formatting field.
     */
    const updateSlideFormatting = (index, field, value) => {
        const newSlides = [...slides];
        newSlides[index].formatting = { ...newSlides[index].formatting, [field]: value };
        setSlides(newSlides);
    };

    /**
     * Exports the current slide deck to a PPTX file.
     */
    const exportSlides = async () => {
        try {
            await exportSlidesToPptx(slides);
        } catch (error) {
            // exportSlidesToPptx already alerts; this is just to keep the console trace.
            console.error("Export to PPTX failed:", error);
        }
    };

    // Derived convenience: the first seed image for quick previews.
    const primarySeedImage = seedImages[0] || nounSeeds.find((noun) => noun.imageUrl)?.imageUrl || null;

    return {
        sourceText,
        setSourceText,
        slides,
        isLoading,
        selectedStyle,
        styleReferenceParam,
        seedImages,
        primarySeedImage,
        setSeedImages,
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
        exportSlides,
        handleSeedImageManager: openSeedImageManager,
        closeSeedImageManager,
        // New exports for seed image selection
        seedImageOptions,
        showSeedImageSelection,
        generatingSeedImages,
        currentGeneratingSeedImageIndex, // New export
        generateSeedImageOptions,
        toggleSeedImageSelection,
        applySeedImages,
        addSeedImageFromUrl,
        addSeedImageFromFile,
        // Noun-based seed management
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
        // Prompt template controls
        promptTemplates,
        updatePromptTemplate,
    };
};
