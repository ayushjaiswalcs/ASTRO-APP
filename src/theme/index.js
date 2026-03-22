export const DARK_COLORS = {
  background: '#07060F',
  card: '#0F0D1E',
  elevated: '#1A1630',
  primary: '#7B5EA7',
  gold: '#C9A227',
  textPrimary: '#EDE8FF',
  textSecondary: '#9589BB',
  border: '#2A2248',
  fire: '#E06040',
  earth: '#80A060',
  air: '#60A8D8',
  water: '#6070E0',
  error: '#E05050',
  success: '#50C878',
  tabActive: '#C9A227',
  tabInactive: '#4A4270',
  tabBar: '#0F0D1E',
  inputBg: '#0e0a1f',
  inputBorder: '#2a2040',
};

export const LIGHT_COLORS = {
  background: '#F5F3FF',
  card: '#FFFFFF',
  elevated: '#EDE8FF',
  primary: '#7B2FBE',
  gold: '#A07800',
  textPrimary: '#1A0A3A',
  textSecondary: '#5A4A7A',
  border: '#DDD8F0',
  fire: '#C04020',
  earth: '#507040',
  air: '#3070A0',
  water: '#4050C0',
  error: '#C03030',
  success: '#30A050',
  tabActive: '#7B2FBE',
  tabInactive: '#9589BB',
  tabBar: '#FFFFFF',
  inputBg: '#F0EDF8',
  inputBorder: '#DDD8F0',
};

// Default export for backward-compat (dark theme)
export const COLORS = DARK_COLORS;

export const ZODIAC_SIGNS = [
  { name: 'Aries',       glyph: '♈', element: 'fire',  dates: 'Mar 21 – Apr 19' },
  { name: 'Taurus',      glyph: '♉', element: 'earth', dates: 'Apr 20 – May 20' },
  { name: 'Gemini',      glyph: '♊', element: 'air',   dates: 'May 21 – Jun 20' },
  { name: 'Cancer',      glyph: '♋', element: 'water', dates: 'Jun 21 – Jul 22' },
  { name: 'Leo',         glyph: '♌', element: 'fire',  dates: 'Jul 23 – Aug 22' },
  { name: 'Virgo',       glyph: '♍', element: 'earth', dates: 'Aug 23 – Sep 22' },
  { name: 'Libra',       glyph: '♎', element: 'air',   dates: 'Sep 23 – Oct 22' },
  { name: 'Scorpio',     glyph: '♏', element: 'water', dates: 'Oct 23 – Nov 21' },
  { name: 'Sagittarius', glyph: '♐', element: 'fire',  dates: 'Nov 22 – Dec 21' },
  { name: 'Capricorn',   glyph: '♑', element: 'earth', dates: 'Dec 22 – Jan 19' },
  { name: 'Aquarius',    glyph: '♒', element: 'air',   dates: 'Jan 20 – Feb 18' },
  { name: 'Pisces',      glyph: '♓', element: 'water', dates: 'Feb 19 – Mar 20' },
];

export const ELEMENT_COLORS = {
  fire: DARK_COLORS.fire,
  earth: DARK_COLORS.earth,
  air: DARK_COLORS.air,
  water: DARK_COLORS.water,
};

export const PLANET_GLYPHS = {
  Sun: '☉', Moon: '☽', Mercury: '☿', Venus: '♀',
  Mars: '♂', Jupiter: '♃', Saturn: '♄',
  Uranus: '♅', Neptune: '♆', Pluto: '♇',
};

export const ASPECT_TYPES = {
  conjunction: { angle: 0,   orb: 8, color: '#C9A227', label: 'Conjunction' },
  sextile:     { angle: 60,  orb: 6, color: '#60A8D8', label: 'Sextile' },
  square:      { angle: 90,  orb: 8, color: '#E06040', label: 'Square' },
  trine:       { angle: 120, orb: 8, color: '#80A060', label: 'Trine' },
  opposition:  { angle: 180, orb: 8, color: '#6070E0', label: 'Opposition' },
};

export const FONTS = {
  heading:    { fontSize: 24, fontWeight: '700', color: DARK_COLORS.textPrimary },
  subheading: { fontSize: 18, fontWeight: '600', color: DARK_COLORS.textPrimary },
  body:       { fontSize: 15, fontWeight: '400', color: DARK_COLORS.textSecondary },
  caption:    { fontSize: 12, fontWeight: '400', color: DARK_COLORS.textSecondary },
  gold:       { fontSize: 16, fontWeight: '600', color: DARK_COLORS.gold },
};

export const CARD_STYLE = {
  backgroundColor: DARK_COLORS.card,
  borderRadius: 16,
  borderWidth: 1,
  borderColor: DARK_COLORS.border,
  padding: 16,
  marginBottom: 16,
};

export const SCREEN_PADDING = {
  paddingHorizontal: 16,
  paddingTop: 8,
  paddingBottom: 32,
};
