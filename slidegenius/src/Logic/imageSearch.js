const unsplashKey = import.meta.env.VITE_UNSPLASH_ACCESS_KEY || '';
const googleKey = import.meta.env.VITE_GOOGLE_API_KEY || '';
const googleCseId = import.meta.env.VITE_GOOGLE_CSE_ID || '';

export const isImageSearchConfigured = () => Boolean(unsplashKey || (googleKey && googleCseId));

const normalizeUnsplash = (item) => ({
    url: item?.urls?.regular || item?.urls?.full || '',
    thumb: item?.urls?.thumb || item?.urls?.small || item?.urls?.regular || '',
    alt: item?.alt_description || item?.description || 'Unsplash image',
    source: 'unsplash',
});

const normalizeGoogle = (item) => ({
    url: item?.link || '',
    thumb: item?.image?.thumbnailLink || item?.link || '',
    alt: item?.title || 'Google image',
    source: 'google',
});

const searchUnsplash = async (query, count) => {
    const url = `https://api.unsplash.com/search/photos?per_page=${count}&query=${encodeURIComponent(query)}&client_id=${unsplashKey}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Unsplash ${res.status}`);
    const data = await res.json();
    return (data?.results || []).map(normalizeUnsplash).filter((r) => r.url);
};

const searchGoogleImages = async (query, count) => {
    const url = `https://www.googleapis.com/customsearch/v1?searchType=image&num=${count}&cx=${googleCseId}&q=${encodeURIComponent(query)}&key=${googleKey}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Google CSE ${res.status}`);
    const data = await res.json();
    return (data?.items || []).map(normalizeGoogle).filter((r) => r.url);
};

export const searchStockImages = async (query, count = 3) => {
    if (!query || !isImageSearchConfigured()) return [];

    const results = [];
    if (unsplashKey) {
        try {
            results.push(...(await searchUnsplash(query, count)));
        } catch (error) {
            console.error('Unsplash search failed', error);
        }
    }

    if (googleKey && googleCseId && results.length < count) {
        try {
            results.push(...(await searchGoogleImages(query, count - results.length)));
        } catch (error) {
            console.error('Google image search failed', error);
        }
    }

    return results.slice(0, count);
};
