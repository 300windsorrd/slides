const unsplashAccessKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
const googleApiKey = import.meta.env.VITE_GOOGLE_API_KEY;
const googleCseId = import.meta.env.VITE_GOOGLE_CSE_ID;

const hasUnsplash = Boolean(unsplashAccessKey);
const hasGoogleImages = Boolean(googleApiKey && googleCseId);

const dedupeByUrl = (items = []) => {
  const seen = new Set();
  return items.filter((item) => {
    const key = item.url;
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const searchUnsplash = async (query, limit) => {
  if (!hasUnsplash) return [];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${limit}&content_filter=high&orientation=landscape&client_id=${unsplashAccessKey}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Unsplash search failed with status ${response.status}`);
  const data = await response.json();
  return (data.results || []).slice(0, limit).map((item) => ({
    url: item.urls?.regular || item.urls?.small,
    thumb: item.urls?.thumb,
    alt: item.alt_description || item.description || query,
    source: 'unsplash',
    credit: item.user?.name,
    link: item.links?.html,
  }));
};

const searchGoogleImages = async (query, limit) => {
  if (!hasGoogleImages) return [];
  const url = `https://customsearch.googleapis.com/customsearch/v1?searchType=image&imgType=photo&num=${limit}&q=${encodeURIComponent(query)}&key=${googleApiKey}&cx=${googleCseId}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Google image search failed with status ${response.status}`);
  const data = await response.json();
  return (data.items || []).slice(0, limit).map((item) => ({
    url: item.link,
    thumb: item.image?.thumbnailLink || item.link,
    alt: item.title || query,
    source: 'google',
    credit: item.displayLink,
    link: item.image?.contextLink || item.link,
  }));
};

/**
 * Attempts to find stock imagery for a noun before resorting to generation.
 * Prefers Unsplash when configured, then falls back to Google Custom Search.
 */
const searchStockImages = async (query, limit = 3) => {
  const trimmed = (query || '').trim();
  if (!trimmed) return [];

  if (!hasUnsplash && !hasGoogleImages) {
    console.warn('Image search is not configured. Add VITE_UNSPLASH_ACCESS_KEY or VITE_GOOGLE_CSE_ID.');
    return [];
  }

  const collected = [];
  try {
    const unsplash = await searchUnsplash(trimmed, limit);
    collected.push(...unsplash);
  } catch (error) {
    console.error('Unsplash search error:', error);
  }

  if (collected.length < limit) {
    try {
      const googleImages = await searchGoogleImages(trimmed, limit - collected.length);
      collected.push(...googleImages);
    } catch (error) {
      console.error('Google image search error:', error);
    }
  }

  return dedupeByUrl(collected).slice(0, limit);
};

const isImageSearchConfigured = () => hasUnsplash || hasGoogleImages;

export { isImageSearchConfigured, searchStockImages };
