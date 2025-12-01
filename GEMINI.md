You are an expert Full-Stack Architect and UI/UX Designer specializing in Generative AI. Your task is to design and generate the complete technical framework and core code structure for a next-generation presentation application named "SlideGenius."

**Core Objective:** Build a React-based web application (Vite + Tailwind CSS) leveraging the Google Gen AI SDK. The app must use **RAG (Retrieval-Augmented Generation)** principles to handle large multi-modal inputs and specifically utilize the "Nano Banana" (Google Imagen 3) model for consistent, bespoke visuals.

### **Functional Requirements:**

**1. The "Smart Context" Engine (Input Module):**
* **File Ingestion:** Accept `.txt`, `.pdf`, `.pptx`, and image files.
* **Chunking Logic:** Do not feed entire documents blindly. Implement logic to chunk text by paragraphs/headers to manage context window limits.
* **"Anchor Text" Feature:**
    * Implement a "Highlight & Lock" mechanism. Users can highlight specific sentences in the source text.
    * **Rule:** This text must be preserved *word-for-word* on the generated slide. The AI is forbidden from summarizing "Anchored" text.

**2. Slide Generation Engine (Structure & Logic):**
* Break content into a JSON array of `SlideObjects`.
* **Data Visualization Upgrade:** Distinguish between *Visuals* and *Data*.
    * If the source text contains data (numbers, trends), generate a `ChartConfig` object (JSON) compatible with the **Recharts** library. Do *not* generate a static image of a chart.
    * If the slide requires a mood/scene, generate a `VisualPrompt`.

**3. "Nano Banana" (Imagen 3) Visual Pipeline:**
* **Style Consistency System:**
    * Implement a `globalStyleSeed` and `styleReferenceParam`.
    * When the user selects a style (e.g., "Watercolor," "Cyberpunk"), generate/select a **Master Reference Image**.
    * Pass this reference image or seed with *every* subsequent API call to ensure all generated images share the same color palette and artistic texture (preventing the "Frankenstein" effect).
* **Asynchronous Generation (Optimistic UI):**
    * Render the slide layout and text *immediately*.
    * Use "Skeleton Loaders" or blurred placeholders for images while the "Nano Banana" API generates them in the background. Do not block the UI.

**4. UI/UX Architecture:**
* **Split-Screen Interface:** Left: "Story/Source Editor." Right: "Live Slide Preview."
* **Chart Renderer:** A component that takes the generated `ChartConfig` JSON and renders an interactive React chart.
* **Regeneration Controls:**
    * "Remix Image": Re-rolls the image using the same style seed.
    * "Edit Data": Allows user to tweak the numbers in the generated Chart JSON.

### **Output Required:**

Please generate the code structure and key logic files:

1.  `App.jsx`: Main state manager handling the "Optimistic UI" loading states.
2.  `Logic/ContentParser.js`: The RAG logic to chunk text and identify "Anchor Text" vs. "Summarizable Text."
3.  `Logic/ImageGenerator.js`: The Gemini/Imagen 3 wrapper functions, specifically handling **Style Reference** parameters and **Seed Locking**.
4.  `Components/SmartSlide.jsx`: A dynamic component that renders either an `ImageComponent` OR a `Recharts` graph based on the slide type.
5.  `Components/StyleSelector.jsx`: UI for the user to pick the visual theme (which sets the global seed).

**Technical Constraints:**
* Use `google.generativeai` package.
* Use `recharts` for data visualization.
* Use `framer-motion` for smooth UI transitions (skeleton loading).