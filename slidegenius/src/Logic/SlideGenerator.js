import { fillPrompt } from './promptTemplates';

const escapeRegExp = (text = '') => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const nounMatchesText = (text = '', noun = '') => {
    if (!text || !noun) return false;
    const regex = new RegExp(`\\b${escapeRegExp(noun)}\\b`, 'i');
    return regex.test(text);
};

const isDataHeavy = (text) => {
    // Placeholder for data detection logic.
    // In a real scenario, this would use regex, NLP, or a model to identify tables, stats, etc.
    // For now, let's assume any chunk with more than 3 numbers is data-heavy.
    const numberCount = (text.match(/\d/g) || []).length;
    return numberCount > 3;
};

const generateChartConfig = (text) => {
    // Placeholder for chart generation logic.
    // This would parse the data and create a Recharts-compatible config.
    return {
        type: 'chart',
        config: {
            data: [
                { name: 'A', value: 100 + Math.random() * 300 },
                { name: 'B', value: 200 + Math.random() * 200 },
                { name: 'C', value: 150 + Math.random() * 250 },
            ],
            bars: [{ dataKey: 'value', fill: '#8884d8' }],
        },
    };
};

const generateVisualPrompt = (title, content, promptTemplate, styleReference, seedImages, nounContext = []) => {
    // Creates a prompt for the image generator based on a configurable template.
    const template = promptTemplate
        || 'Given the slide title "{{title}}", full slide text "{{content}}", presentation style "{{style}}", seed images "{{seedImages}}", and noun anchors "{{nounNotes}}", generate a concise (<150 chars) background image prompt that stays faithful to the slide text and keeps noun depictions consistent.';

    const nounImages = (nounContext || []).map((noun) => noun?.imageUrl).filter(Boolean);
    const baseSeeds = Array.isArray(seedImages) ? seedImages : (seedImages ? [seedImages] : []);
    const mergedSeeds = Array.from(new Set([...baseSeeds, ...nounImages])).filter(Boolean);

    const seedText = mergedSeeds.join(', ');
    const slideText = [title, content].filter(Boolean).join(' | ');
    const nounNotes = (nounContext || [])
        .map((noun) => {
            const label = noun?.noun || noun?.name || noun?.term || '';
            const detail = noun?.prompt || noun?.description || '';
            if (!label) return '';
            return detail ? `${label}: ${detail}` : label;
        })
        .filter(Boolean)
        .join(' | ');

    const promptText = fillPrompt(template, {
        title: title || '',
        content: slideText || '',
        style: styleReference || '',
        seedImages: seedText,
        nounNotes,
    });
    return { type: 'image', prompt: promptText, nounNotes, seedImages: mergedSeeds };
};

const generateSlides = async (chunks, styleReference, promptTemplates, seedImages, nounSeeds = []) => {
    const slideObjects = [];

    for (const chunk of chunks) {
        let title = '';
        let content = '';

        if (typeof chunk.content === 'object' && chunk.content.title && chunk.content.bulletPoints) {
            title = chunk.content.title;
            content = chunk.content.bulletPoints.join('\n');
        } else {
            // Fallback for anchor text or other content that wasn't summarized
            const lines = chunk.content.split('\n');
            if (lines.length > 1 && lines[0].length < 80) { // Assume first line is title if short
                title = lines.shift();
                content = lines.join('\n');
            } else if (chunk.content.length < 100) {
                title = chunk.content;
                content = '';
            }
        }

        const slideTextForNouns = [title, content].filter(Boolean).join(' ');
        const nounContext = (nounSeeds || []).filter((noun) => nounMatchesText(slideTextForNouns, noun?.noun || noun?.name || ''));
        let visual = null;
        if (chunk.isAnchor) {
            // Anchor chunks are meant to be visual anchors
            if (isDataHeavy(content)) {
                visual = generateChartConfig(content);
            } else {
                visual = generateVisualPrompt(title, content, promptTemplates?.slideVisualPrompt, styleReference, seedImages, nounContext);
                visual.styleReference = styleReference;
            }
        } else {
            // For regular slides, generate a visual prompt from the title and content
            visual = generateVisualPrompt(title, content, promptTemplates?.slideVisualPrompt, styleReference, seedImages, nounContext);
        }

        const nounSeedImages = nounContext.map((noun) => noun.imageUrl).filter(Boolean);
        const mergedSeeds = Array.from(new Set([...(seedImages || []), ...nounSeedImages])).filter(Boolean);

        slideObjects.push({
            id: `slide-${Date.now()}-${Math.random()}`,
            title,
            content,
            visual,
            seedImages: mergedSeeds,
            nounContext,
            fullText: [title, content].filter(Boolean).join('\n'),
        });
    }

    return slideObjects;
};

export { generateSlides };
