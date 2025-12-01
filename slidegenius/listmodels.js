import dotenv from "dotenv";
dotenv.config();

const apiKey = process.env.VITE_GOOGLE_API_KEY;
const MODELS_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

async function listAllModels() {
  console.log("Starting listAllModels function...");
  console.log("API Key read:", apiKey ? "Present" : "Not present");

  if (!apiKey) {
    console.error("VITE_GOOGLE_API_KEY is not set in your .env file.");
    return;
  }

  try {
    console.log("Attempting to list models via REST endpoint...");
    const response = await fetch(`${MODELS_ENDPOINT}?key=${apiKey}`);

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`API returned ${response.status}: ${errorBody}`);
    }

    const data = await response.json();
    const models = data.models || [];

    if (!models.length) {
      console.log("No models returned. Check API key permissions or endpoint.");
      return;
    }

    console.log(`Successfully listed ${models.length} models. Available models:`);
    for (const model of models) {
      const supported = model.supportedGenerationMethods || [];
      const supportsGenerateContent = supported.includes("generateContent");
      console.log(`- ${model.name} (${model.displayName ?? "no displayName"})`);
      console.log(`  Supported methods: ${supported.length ? supported.join(", ") : "none reported"}`);
      console.log(`  generateContent available: ${supportsGenerateContent ? "Yes" : "No"}`);
    }
  } catch (error) {
    console.error("Error listing models inside try-catch:", error);
  }
}

listAllModels().catch((e) => {
  console.error("Unhandled promise rejection from listAllModels:", e);
});
