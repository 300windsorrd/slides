import PptxGenJS from "pptxgenjs";

const stripHtml = (value = "") => value.replace(/<[^>]*>/g, " ");
const isDataUrl = (value = "") => typeof value === "string" && value.startsWith("data:");

const fetchImageAsDataUrl = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Image request failed with status ${response.status}`);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const resolveImageData = async (visual) => {
  const url = visual?.url;
  if (!url) return null;
  if (isDataUrl(url)) return url;

  try {
    return await fetchImageAsDataUrl(url);
  } catch (error) {
    console.warn("Skipping image for PPTX export (could not fetch):", url, error);
    return null;
  }
};

const normalizeBullets = (slide) => {
  if (Array.isArray(slide?.bulletPoints)) return slide.bulletPoints.filter(Boolean);
  if (Array.isArray(slide?.content?.bulletPoints)) {
    return slide.content.bulletPoints.filter(Boolean);
  }

  const content = typeof slide?.content === "string" ? slide.content : "";
  return content
    .replace(/<br\s*\/?>/gi, "\n")
    .split("\n")
    .map((line) => stripHtml(line).replace(/\s+/g, " ").trim())
    .filter(Boolean);
};

export const exportSlidesToPptx = async (slides = []) => {
  if (!slides.length) {
    alert("No slides to export yet.");
    return;
  }

  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_16x9";

  for (let index = 0; index < slides.length; index += 1) {
    const slide = slides[index];
    const deckSlide = pptx.addSlide();

    deckSlide.addText(stripHtml(slide.title || `Slide ${index + 1}`), {
      x: 0.5,
      y: 0.35,
      fontSize: 26,
      bold: true,
      color: "1f2937",
    });

    const bullets = normalizeBullets(slide);
    if (bullets.length) {
      deckSlide.addText(bullets, {
        x: 0.6,
        y: 1.0,
        w: 9,
        fontSize: 16,
        color: "111827",
        bullet: true,
        lineSpacing: 18,
      });
    }

    const imageData = await resolveImageData(slide?.visual);
    if (imageData) {
      deckSlide.addImage({
        data: imageData,
        x: 0.5,
        y: 3.0,
        w: 9,
        h: 3.0,
        sizing: "contain",
      });
    }
  }

  try {
    await pptx.writeFile({ fileName: "slides.pptx" });
  } catch (error) {
    console.error("PPTX export failed:", error);
    alert("We couldn't export your deck. Check the console for details.");
    throw error;
  }
};
