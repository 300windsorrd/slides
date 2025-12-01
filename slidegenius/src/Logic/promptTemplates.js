const defaultPromptTemplates = {
  seedSummaryPrompt: `Extract the core subject and 4-6 vivid visual keywords from the following text. Respond with one short sentence under 120 characters, no preamble or labels. Text: {{text}}`,
  seedConceptPrompt: `Create one unique, abstract visual concept for a slide deck in the style "{{style}}". Base it on this topic summary: "{{summary}}", and stay faithful to these key details: {{text}}. Include atmosphere, colors, and a focal element in under 120 characters.`,
  slideVisualPrompt: `Given slide title "{{title}}", slide text "{{content}}", presentation style "{{style}}", and visual influence from seed images "{{seedImages}}", write a concise (<150 chars) background image prompt that clearly mirrors the slide text.`,
};

/**
 * Replaces {{placeholder}} tokens in a template with provided values.
 * Unknown placeholders are replaced with an empty string to avoid leaking template markers to the model.
 */
const fillPrompt = (template, values) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key) => (values[key] ?? ''));

export { defaultPromptTemplates, fillPrompt };
