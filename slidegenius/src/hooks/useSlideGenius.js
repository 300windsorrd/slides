import { useState } from 'react';
import { parseContent } from '../Logic/ContentParser';
import { generateSlides as generateSlidesFromGenerator } from '../Logic/SlideGenerator';
import { generativeModel } from '../Logic/gemini';
import { getMasterReferenceImage, generateImage } from '../Logic/ImageGenerator';
import { exportSlidesToPptx } from '../Logic/exportSlides';
import { defaultPromptTemplates, fillPrompt } from '../Logic/promptTemplates';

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
    // Keep the manager visible even when the user opens it manually.
    const openSeedImageManager = () => {
        setShowSeedImageSelection(true);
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
        if (seedImages.length === 0) {
            alert('Select at least one seed image to continue.');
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

        if (seedImages.length === 0) {
            // If no seed image is selected, initiate the selection process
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
            try {
                // Clean the text to remove markdown and other unwanted characters
                const cleanedText = text.replace(/```json\n|\n```/g, '').trim();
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

            const generatedSlides = await generateSlidesFromGenerator(processedChunks, styleRef, promptTemplates, seedImages);
            setSlides(generatedSlides);

            // Asynchronously generate images for each slide
            generatedSlides.forEach(async (slide, index) => {
                if (slide.visual && slide.visual.prompt) {
                    const imageUrl = await generateImage(
                        slide.visual.prompt,
                        styleRef,
                        seedImages,
                        `${slide.title}\n${slide.content}`
                    );
                    setSlides(prevSlides => {
                        const newSlides = [...prevSlides];
                        newSlides[index].visual.url = imageUrl;
                        newSlides[index].seedImages = seedImages;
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
    const primarySeedImage = seedImages[0] || null;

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
        // Prompt template controls
        promptTemplates,
        updatePromptTemplate,
    };
};
