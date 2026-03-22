import { create } from 'zustand';

const useAstroStore = create((set) => ({
  // ─── Auth ─────────────────────────────────────────────
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),

  // ─── Birth Charts ────────────────────────────────────
  savedCharts: [],
  setSavedCharts: (charts) => set({ savedCharts: charts }),
  addChart: (chart) =>
    set((state) => ({ savedCharts: [chart, ...state.savedCharts] })),

  // ─── Horoscope ───────────────────────────────────────
  selectedSign: null,
  setSelectedSign: (sign) => set({ selectedSign: sign }),
  cachedReadings: {},
  setCachedReading: (key, reading) =>
    set((state) => ({
      cachedReadings: { ...state.cachedReadings, [key]: reading },
    })),

  // ─── Moon ──────────────────────────────────────────────
  moonData: null,
  setMoonData: (data) => set({ moonData: data }),

  // ─── Transits ─────────────────────────────────────────
  currentTransits: [],
  setCurrentTransits: (transits) => set({ currentTransits: transits }),
  retrogrades: [],
  setRetrogrades: (retrogrades) => set({ retrogrades }),

  // ─── Journal ──────────────────────────────────────────
  journalEntries: [],
  setJournalEntries: (entries) => set({ journalEntries: entries }),
  addJournalEntry: (entry) =>
    set((state) => ({ journalEntries: [entry, ...state.journalEntries] })),
  removeJournalEntry: (id) =>
    set((state) => ({
      journalEntries: state.journalEntries.filter((e) => e.id !== id),
    })),

  // ─── Favorites ────────────────────────────────────────
  favorites: [],
  setFavorites: (favs) => set({ favorites: favs }),
  addFavorite: (fav) =>
    set((state) => ({ favorites: [fav, ...state.favorites] })),
  removeFavoriteById: (id) =>
    set((state) => ({ favorites: state.favorites.filter((f) => f.id !== id) })),

  // ─── Numerology ───────────────────────────────────────
  numerologyResult: null,
  setNumerologyResult: (result) => set({ numerologyResult: result }),

  // ─── Loading & Error ─────────────────────────────────
  isLoading: false,
  setIsLoading: (v) => set({ isLoading: v }),
  error: null,
  setError: (e) => set({ error: e }),
}));

export default useAstroStore;
