import { mockCafes } from '../../src/data/mockCafes';
import { BASE_URL } from './config';
import { normalizeCafe } from '../utils/normalize';

export const searchPlaces = async (query, lat, lng) => {
  try {
    const response = await fetch(`${BASE_URL}/cafes/search`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text_query: query, latitude: lat, longitude: lng }),
    });

    if (!response.ok) {
      throw new Error("Failed to fetch results");
    }

    const data = await response.json();
    return data.map((item) => normalizeCafe(item));
  } catch (err) {
    console.warn("Connection to backend search failed, using local mock fallback:", err);
    // Dynamic filter mock data near SF by default
    return mockCafes
      .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || 
                     (c.vibeTags && c.vibeTags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))))
      .map((item) => normalizeCafe(item));
  }
};