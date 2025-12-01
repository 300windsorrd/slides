import { visionModel } from './gemini';

// This function would generate a master reference image for a style.
const getMasterReferenceImage = async (style) => {
    console.log(`Generating master reference for style: ${style}`);
    // For now, we'll just return a string that represents the style.
    // In a real scenario, you could generate a seed image here.
    return style;
};

// This function generates an image using a prompt and a style reference.
const generateImage = async (initialPromptRequest, styleReferenceParam, seedImages = [], slideText = '') => {
  const normalizedSeeds = Array.isArray(seedImages)
    ? seedImages.filter(Boolean)
    : seedImages
      ? [seedImages]
      : [];
  const seedInstruction = normalizedSeeds.length
    ? `Seed images to honor: ${normalizedSeeds.join(', ')}`
    : '';
  const contextualPrompt = [initialPromptRequest, slideText ? `Slide text to respect: ${slideText}` : '', seedInstruction]
    .filter(Boolean)
    .join('\n');

  // Use the visionModel (gemini-2.5-pro) to generate a more refined image generation prompt.
  // The initialPromptRequest is the text from generateVisualPrompt, which asks Gemini to create a prompt.
  const promptRefinementResult = await visionModel.generateContent(contextualPrompt);
  const promptRefinementResponse = await promptRefinementResult.response;
  const refinedPrompt = promptRefinementResponse.text();

  let finalImageGenerationPrompt = refinedPrompt;
  if (styleReferenceParam && styleReferenceParam !== 'Minimalist') { // Assuming 'Minimalist' doesn't add a specific style instruction
    finalImageGenerationPrompt = `${finalImageGenerationPrompt}, in the style of ${styleReferenceParam}`;
  }
  if (seedInstruction) {
    // In a real scenario, seed images would be used directly by the generation service.
    finalImageGenerationPrompt = `${finalImageGenerationPrompt}. ${seedInstruction}`;
  }
  if (slideText) {
    finalImageGenerationPrompt = `${finalImageGenerationPrompt}. Keep the scene faithful to: ${slideText}`;
  }

  console.log(`Final image generation prompt for external service: "${finalImageGenerationPrompt}"`);

  try {
    // For now, we'll return a placeholder image URL.
    // In a real application, you would send 'finalImageGenerationPrompt' to an actual
    // text-to-image generation service (e.g., DALL-E, Imagen) and return its result.
    return `https://picsum.photos/seed/${Math.random()}/512/512`;
  } catch (error) {
    console.error("Failed to generate image:", error);
    return `https://picsum.photos/seed/${Math.random()}/512/512`;
  }
};

export { getMasterReferenceImage, generateImage };
