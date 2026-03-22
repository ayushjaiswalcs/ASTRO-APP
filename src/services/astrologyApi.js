// ─── AstrologyAPI.com Service ─────────────────────────────────
// Base URL: https://json.astrologyapi.com/v1
// Auth: Basic auth with USER_ID:API_KEY

// ⚠️ Replace with your AstrologyAPI credentials
const ASTROLOGY_API_USER_ID = process.env.EXPO_PUBLIC_ASTROLOGY_USER;
const ASTROLOGY_API_KEY = process.env.EXPO_PUBLIC_ASTROLOGY_KEY;
const BASE_URL = 'https://json.astrologyapi.com/v1';

function getAuthHeader() {
  const token = btoa(`${ASTROLOGY_API_USER_ID}:${ASTROLOGY_API_KEY}`);
  return `Basic ${token}`;
}

function isConfigured() {
  return (
    ASTROLOGY_API_USER_ID !== 'YOUR_ASTROLOGY_API_USER_ID' &&
    ASTROLOGY_API_KEY !== 'YOUR_ASTROLOGY_API_KEY'
  );
}

// ─── Geocode city using Nominatim ──────────────────────────
export async function geocodeCity(city) {
  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AstroApp/1.0' },
    });
    const data = await res.json();
    if (data && data.length > 0) {
      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon),
        displayName: data[0].display_name,
      };
    }
    throw new Error('City not found');
  } catch (err) {
    throw new Error(`Geocoding failed: ${err.message}`);
  }
}

// ─── Core API call helper ──────────────────────────────────
async function apiCall(endpoint, body) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Authorization': getAuthHeader(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AstrologyAPI error: ${res.status} – ${text}`);
  }
  return res.json();
}

// ─── Build request body ───────────────────────────────────
function buildRequestBody(birthDate, birthTime, latitude, longitude) {
  const [year, month, day] = birthDate.split('-').map(Number);
  const [hour, minute] = birthTime.split(':').map(Number);
  // Approximate timezone offset from longitude (rough)
  const tzOffset = Math.round(longitude / 15);
  return {
    day, month, year,
    hour, min: minute,
    lat: latitude, lon: longitude,
    tzone: tzOffset,
  };
}

// ─── Get planets ────────────────────────────────────────────
export async function getPlanets(birthDate, birthTime, lat, lng) {
  if (!isConfigured()) return getMockPlanets();
  try {
    const body = buildRequestBody(birthDate, birthTime, lat, lng);
    return await apiCall('/planets', body);
  } catch (err) {
    console.warn('Planets API failed, using mock:', err.message);
    return getMockPlanets();
  }
}

// ─── Get ascendant ─────────────────────────────────────────
export async function getAscendant(birthDate, birthTime, lat, lng) {
  if (!isConfigured()) return getMockAscendant();
  try {
    const body = buildRequestBody(birthDate, birthTime, lat, lng);
    return await apiCall('/western_horoscope', body);
  } catch (err) {
    console.warn('Ascendant API failed, using mock:', err.message);
    return getMockAscendant();
  }
}

// ─── Get houses ──────────────────────────────────────────────
export async function getHouses(birthDate, birthTime, lat, lng) {
  if (!isConfigured()) return getMockHouses();
  try {
    const body = buildRequestBody(birthDate, birthTime, lat, lng);
    return await apiCall('/houses', body);
  } catch (err) {
    console.warn('Houses API failed, using mock:', err.message);
    return getMockHouses();
  }
}

// ─── Get moon phase ─────────────────────────────────────────
export async function getMoonPhase(date) {
  if (!isConfigured()) return getMockMoonPhase();
  try {
    const [year, month, day] = date.split('-').map(Number);
    const body = { day, month, year, hour: 12, min: 0, lat: 0, lon: 0, tzone: 0 };
    return await apiCall('/moon_phase', body);
  } catch (err) {
    console.warn('Moon phase API failed, using mock:', err.message);
    return getMockMoonPhase();
  }
}

// ─── Calculate natal chart (combined) ──────────────────────
export async function calculateNatalChart(birthDate, birthTime, lat, lng) {
  const [planets, houses] = await Promise.all([
    getPlanets(birthDate, birthTime, lat, lng),
    getHouses(birthDate, birthTime, lat, lng),
  ]);

  // Normalize planet data
  const normalizedPlanets = normalizePlanets(planets);
  const normalizedHouses = normalizeHouses(houses);
  const ascendantDeg = normalizedHouses.length > 0 ? normalizedHouses[0] : 0;
  const ascendantSign = degreeToSign(ascendantDeg);

  return {
    planets: normalizedPlanets,
    houses: normalizedHouses,
    ascendant: { sign: ascendantSign, degree: ascendantDeg },
  };
}

// ─── Normalize helpers ──────────────────────────────────────
function normalizePlanets(raw) {
  if (Array.isArray(raw)) {
    return raw.map((p) => ({
      name: p.planet_name || p.name || 'Unknown',
      sign: p.sign || p.zodiac_sign || degreeToSign(p.full_degree || p.norm_degree || 0),
      fullDegree: p.full_degree || p.norm_degree || p.degree || 0,
      signDegree: p.local_degree || p.sign_degree || (p.full_degree || 0) % 30,
      retrograde: p.is_retro === true || p.is_retro === 'true' || p.retrograde === true,
    }));
  }
  return getMockPlanets().map((p) => ({
    name: p.name,
    sign: degreeToSign(p.fullDegree),
    fullDegree: p.fullDegree,
    signDegree: p.fullDegree % 30,
    retrograde: p.retrograde,
  }));
}

function normalizeHouses(raw) {
  if (Array.isArray(raw)) {
    return raw.map((h) => h.full_degree || h.degree || h.cusp || 0);
  }
  if (raw && typeof raw === 'object') {
    const houseCusps = [];
    for (let i = 1; i <= 12; i++) {
      const key = `house_${i}` in raw ? `house_${i}` : i.toString();
      houseCusps.push(raw[key]?.full_degree || raw[key]?.degree || raw[key] || i * 30 - 30);
    }
    return houseCusps;
  }
  return getMockHouses();
}

// ─── Degree → Sign ────────────────────────────────────────
const SIGNS = [
  'Aries','Taurus','Gemini','Cancer','Leo','Virgo',
  'Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces',
];

export function degreeToSign(degree) {
  const idx = Math.floor((degree % 360) / 30);
  return SIGNS[idx] || 'Aries';
}

export function signToIndex(signName) {
  const idx = SIGNS.findIndex((s) => s.toLowerCase() === signName.toLowerCase());
  return idx >= 0 ? idx : 0;
}

// ─── MOCK DATA (fallback when API not configured) ──────────
function getMockPlanets() {
  return [
    { name: 'Sun',     fullDegree: 0,   sign: 'Aries',       signDegree: 0,   retrograde: false },
    { name: 'Moon',    fullDegree: 65,  sign: 'Gemini',      signDegree: 5,   retrograde: false },
    { name: 'Mercury', fullDegree: 345, sign: 'Pisces',      signDegree: 15,  retrograde: true },
    { name: 'Venus',   fullDegree: 40,  sign: 'Taurus',      signDegree: 10,  retrograde: false },
    { name: 'Mars',    fullDegree: 150, sign: 'Virgo',       signDegree: 0,   retrograde: false },
    { name: 'Jupiter', fullDegree: 200, sign: 'Libra',       signDegree: 20,  retrograde: false },
    { name: 'Saturn',  fullDegree: 285, sign: 'Capricorn',   signDegree: 15,  retrograde: true },
    { name: 'Uranus',  fullDegree: 50,  sign: 'Taurus',      signDegree: 20,  retrograde: false },
    { name: 'Neptune', fullDegree: 355, sign: 'Pisces',      signDegree: 25,  retrograde: false },
    { name: 'Pluto',   fullDegree: 298, sign: 'Capricorn',   signDegree: 28,  retrograde: true },
  ];
}

function getMockHouses() {
  // Placidus-style mock: evenly spaced from 0° Aries
  return [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
}

function getMockAscendant() {
  return { ascendant: 'Aries', degree: 0 };
}

function getMockMoonPhase() {
  return {
    phase_name: 'Waxing Gibbous',
    illumination: 0.73,
    moon_sign: 'Cancer',
    moon_age: 10.5,
    next_new_moon: '2026-04-05',
    next_full_moon: '2026-03-28',
    next_first_quarter: '2026-03-22',
    next_last_quarter: '2026-04-12',
  };
}

// ─── Get current transits (planets today) ──────────────────
export async function getCurrentTransits() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return getPlanets(dateStr, '12:00', 0, 0);
}
