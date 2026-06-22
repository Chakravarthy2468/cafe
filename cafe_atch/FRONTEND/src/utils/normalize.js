/**
 * Normalizes café objects from different sources (mock, API search, DB models)
 * into a consistent shape so that React Native components can render them safely.
 */
export function normalizeCafe(cafe) {
  if (!cafe) return null;

  // 1. Photos vs Images array parsing
  let photos = [];
  if (Array.isArray(cafe.photos)) {
    photos = cafe.photos;
  } else if (Array.isArray(cafe.images)) {
    photos = cafe.images.map((img) => (typeof img === 'string' ? img : img.uri));
  } else if (cafe.image) {
    photos = [cafe.image];
  }

  // Fallback if no images are available
  if (photos.length === 0) {
    photos = ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600'];
  }

  const images = photos.map((uri) => ({ uri, aspectRatio: 1.5 }));

  // 2. Latitude / Longitude coordinates normalization
  const latitude = cafe.latitude ?? cafe.lat ?? null;
  const longitude = cafe.longitude ?? cafe.lng ?? null;

  // 3. Occupancy details and seats available
  const busyness = cafe.busyness ?? 'Quiet';
  const busynessPercent = cafe.busyness_percent ?? cafe.busynessPercent ?? 20;
  const seatsAvailable = cafe.seats_available ?? cafe.seatsAvailable ?? 10;
  const totalSeats = cafe.total_seats ?? cafe.totalSeats ?? 30;

  // 4. Star Ratings and distance calculations
  const rating = cafe.rating ?? 0.0;
  const ratingCount = cafe.rating_count ?? cafe.ratingCount ?? 0;
  const distance_from_user = cafe.distance_from_user ?? cafe.distanceMi ?? null;
  
  // Format distance label nicely
  let distanceLabel = cafe.distance || '';
  if (!distanceLabel && distance_from_user != null) {
    distanceLabel = `${distance_from_user.toFixed(1)} km`;
  }

  return {
    ...cafe,
    id: String(cafe.id),
    name: cafe.name || 'Unknown Café',
    address: cafe.address || cafe.formattedAddress || 'Unknown Address',
    latitude,
    longitude,
    rating,
    rating_count: ratingCount,
    ratingCount,
    busyness,
    busyness_percent: busynessPercent,
    busynessPercent,
    seatsAvailable,
    seats_available: seatsAvailable,
    totalSeats,
    total_seats: totalSeats,
    photos,
    images,
    distance_from_user,
    distanceMi: distance_from_user,
    distanceLabel,
    price_range: cafe.price_range || cafe.priceRange || 'N/A',
    maps_uri: cafe.maps_uri || cafe.googleMapsUri || '',
    website_uri: cafe.website_uri || cafe.websiteUri || null,
    opening_hours: cafe.opening_hours || [],
  };
}
