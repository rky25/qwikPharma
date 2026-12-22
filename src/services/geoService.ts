import type { GeoLocation } from '../types';

export const DEFAULT_LOCATION: GeoLocation = {
  lat: 24.4828,
  lng: 86.6958,
  label: 'Deoghar, Jharkhand',
  city: 'Deoghar',
  isLiveGps: false,
};

export function detectGpsCoords(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('GPS not supported in this browser.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(new Error(err.message || 'Location permission denied.')),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeoLocation> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) throw new Error('Reverse geocode error');
    const data = await res.json();
    const addr = data.address ?? {};
    const city = addr.city || addr.town || addr.suburb || addr.state_district || 'Current Location';
    const state = addr.state || 'India';
    return {
      lat,
      lng,
      label: `${city}, ${state}`,
      city,
      isLiveGps: true,
    };
  } catch {
    return {
      lat,
      lng,
      label: `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
      city: 'Nearby',
      isLiveGps: true,
    };
  }
}

export async function searchLocations(query: string): Promise<GeoLocation[]> {
  if (query.trim().length < 2) return [];
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query.trim())}&limit=5&addressdetails=1`,
      { headers: { 'Accept-Language': 'en' } }
    );
    if (!res.ok) return [];
    const items = (await res.json()) as Array<Record<string, unknown>>;
    return items.map((item) => {
      const addr = (item.address as Record<string, string>) ?? {};
      const city = String(item.name || addr.city || addr.town || query.trim());
      const state = addr.state || addr.country || '';
      return {
        lat: Number(item.lat),
        lng: Number(item.lon),
        label: state ? `${city}, ${state}` : city,
        city,
        isLiveGps: false,
      };
    });
  } catch {
    return [];
  }
}
