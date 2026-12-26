// Free OpenStreetMap geocoder (Nominatim). Fine for a demo; for production traffic, host your own or use a paid provider.
const BASE = 'https://nominatim.openstreetmap.org';

export async function reverseGeocode(lat, lng) {
  const res = await fetch(`${BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lng}`, {
    headers: { 'Accept-Language': 'en' },
  });
  if (!res.ok) throw new Error('Reverse geocoding failed');
  const data = await res.json();
  return data.display_name || '';
}

export async function searchPlace(query) {
  const res = await fetch(`${BASE}/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`, {
    headers: { 'Accept-Language': 'en' },
  });
  if (!res.ok) throw new Error('Search failed');
  const results = await res.json();
  if (!results.length) return null;
  const first = results[0];
  return { lat: Number(first.lat), lng: Number(first.lon), address: first.display_name || '' };
}
