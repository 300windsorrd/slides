const defaultPromptTemplates = {
  seedSummaryPrompt: `Extract the core subject and 4-6 vivid visual keywords from the following text. Respond with one short sentence under 120 characters, no preamble or labels. Text: {{text}}`,
  seedConceptPrompt: `Create one unique, abstract visual concept for a slide deck in the style "{{style}}". Base it on this topic summary: "{{summary}}", and stay faithful to these key details: {{text}}. Include atmosphere, colors, and a focal element in under 120 characters.`,
  slideVisualPrompt: `Given slide title "{{title}}", slide text "{{content}}", presentation style "{{style}}", visual influence from seed images "{{seedImages}}", and noun anchors "{{nounNotes}}", write a concise (<150 chars) background image prompt that mirrors the slide text while keeping the listed nouns visually consistent.`,
  nounExtractionPrompt: `From the following text, list up to 8 unique nouns that are places, objects, people, or key things. Prefer nouns that repeat. Respond ONLY with JSON array: [{"name": "noun", "description": "brief context"}]. Text: {{text}}`,
};

/**
 * Replaces {{placeholder}} tokens in a template with provided values.
 * Unknown placeholders are replaced with an empty string to avoid leaking template markers to the model.
 */
const fillPrompt = (template, values) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key) => (values[key] ?? ''));

export { defaultPromptTemplates, fillPrompt };
