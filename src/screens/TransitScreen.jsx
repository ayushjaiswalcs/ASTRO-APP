import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE, ELEMENT_COLORS, ZODIAC_SIGNS, PLANET_GLYPHS } from '../theme';
import { getCurrentTransits, degreeToSign } from '../services/astrologyApi';
import { getTransitInterpretation, getRetrogradeGuide } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

// Known retrograde data (approximate 2025 dates)
const RETROGRADE_DATA = [
  { planet: 'Mercury', start: 'Jul 18', end: 'Aug 11', active: false },
  { planet: 'Venus',   start: 'Mar 1',  end: 'Apr 12', active: true  },
  { planet: 'Mars',    start: 'Dec 6',  end: 'Feb 23', active: false },
  { planet: 'Jupiter', start: 'Nov 11', end: 'Mar 10', active: false },
  { planet: 'Saturn',  start: 'Jul 12', end: 'Nov 27', active: false },
];

export default function TransitScreen() {
  const [transits, setTransits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [interpretation, setInterpretation] = useState('');
  const [interpLoading, setInterpLoading] = useState(false);
  const { cachedReadings, setCachedReading } = useAstroStore();

  useEffect(() => {
    loadTransits();
  }, []);

  async function loadTransits() {
    setLoading(true);
    try {
      const raw = await getCurrentTransits();
      const normalized = Array.isArray(raw)
        ? raw.map((p) => ({
            name: p.name || p.planet_name || 'Unknown',
            sign: p.sign || degreeToSign(p.fullDegree || p.full_degree || 0),
            degree: (p.signDegree || p.sign_degree || (p.fullDegree || 0) % 30).toFixed(1),
            retrograde: p.isRetro === 'true' || p.retrograde === true,
          }))
        : getMockTransits();
      setTransits(normalized);
    } catch {
      setTransits(getMockTransits());
    } finally {
      setLoading(false);
    }
  }

  function getMockTransits() {
    return [
      { name: 'Sun',     sign: 'Aries',       degree: '0.0',  retrograde: false },
      { name: 'Moon',    sign: 'Taurus',       degree: '14.3', retrograde: false },
      { name: 'Mercury', sign: 'Pisces',       degree: '28.1', retrograde: false },
      { name: 'Venus',   sign: 'Aries',        degree: '5.7',  retrograde: true  },
      { name: 'Mars',    sign: 'Cancer',       degree: '22.4', retrograde: false },
      { name: 'Jupiter', sign: 'Gemini',       degree: '18.9', retrograde: false },
      { name: 'Saturn',  sign: 'Pisces',       degree: '12.6', retrograde: false },
      { name: 'Uranus',  sign: 'Taurus',       degree: '24.8', retrograde: false },
      { name: 'Neptune', sign: 'Aries',        degree: '0.3',  retrograde: false },
      { name: 'Pluto',   sign: 'Aquarius',     degree: '3.2',  retrograde: false },
    ];
  }

  async function handlePlanetPress(transit) {
    setSelectedPlanet(transit);
    setInterpretation('');

    const cacheKey = `transit_${transit.name}_${transit.sign}_${transit.retrograde}`;
    if (cachedReadings[cacheKey]) {
      setInterpretation(cachedReadings[cacheKey]);
      return;
    }

    setInterpLoading(true);
    try {
      const text = await getTransitInterpretation(transit.name, transit.sign, transit.retrograde);
      setInterpretation(text);
      setCachedReading(cacheKey, text);
    } catch {
      setInterpretation('Unable to load interpretation. Please try again.');
    } finally {
      setInterpLoading(false);
    }
  }

  function getSignColor(signName) {
    const sign = ZODIAC_SIGNS.find((s) => s.name.toLowerCase() === signName?.toLowerCase());
    return sign ? ELEMENT_COLORS[sign.element] : COLORS.textSecondary;
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  const activeRetrogrades = RETROGRADE_DATA.filter((r) => r.active);

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingScreen}>
          <ActivityIndicator color={COLORS.gold} size="large" />
          <Text style={styles.loadingScreenText}>Scanning the skies...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>🪐 Planet Transits</Text>
        <Text style={styles.dateText}>{today}</Text>

        {/* Retrograde Alert Banner */}
        {activeRetrogrades.length > 0 && (
          <View style={styles.retroBanner}>
            <Text style={styles.retroBannerTitle}>⚠️ Active Retrogrades</Text>
            {activeRetrogrades.map((r, i) => (
              <Text key={i} style={styles.retroBannerItem}>
                {PLANET_GLYPHS[r.planet] || '●'} {r.planet} Rx — {r.start} to {r.end}
              </Text>
            ))}
          </View>
        )}

        {/* Planet Transit List */}
        <View style={[CARD_STYLE]}>
          <Text style={styles.sectionTitle}>Current Sky</Text>
          <Text style={styles.sectionSub}>Tap any planet for Celeste's interpretation</Text>
          {transits.map((t, i) => {
            const isSelected = selectedPlanet?.name === t.name;
            const signColor = getSignColor(t.sign);
            return (
              <TouchableOpacity
                key={i}
                style={[styles.transitRow, isSelected && styles.transitRowSelected]}
                onPress={() => handlePlanetPress(t)}
                activeOpacity={0.7}
              >
                <Text style={styles.planetGlyph}>
                  {PLANET_GLYPHS[t.name] || '●'}
                </Text>
                <Text style={styles.planetName}>{t.name}</Text>
                <View style={{ flex: 1 }} />
                {t.retrograde && (
                  <View style={styles.rxBadge}>
                    <Text style={styles.rxText}>Rx</Text>
                  </View>
                )}
                <View style={[styles.signBadge, { backgroundColor: signColor + '22' }]}>
                  <Text style={[styles.signText, { color: signColor }]}>{t.sign}</Text>
                </View>
                <Text style={styles.degreeText}>{t.degree}°</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Interpretation Card */}
        {selectedPlanet && (
          <View style={[CARD_STYLE, styles.interpCard]}>
            <View style={styles.interpHeader}>
              <Text style={styles.interpGlyph}>
                {PLANET_GLYPHS[selectedPlanet.name] || '●'}
              </Text>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.interpTitle}>
                  {selectedPlanet.name} in {selectedPlanet.sign}
                  {selectedPlanet.retrograde ? ' Rx' : ''}
                </Text>
                <Text style={styles.interpSub}>
                  {selectedPlanet.retrograde ? '⚠️ Retrograde — review & revisit' : '✨ Direct — moving forward'}
                </Text>
              </View>
            </View>
            {interpLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={COLORS.gold} size="large" />
                <Text style={styles.loadingText}>Celeste is interpreting...</Text>
              </View>
            ) : interpretation ? (
              <Text style={styles.interpBody}>{interpretation}</Text>
            ) : null}
          </View>
        )}

        {/* Retrograde Guide Cards */}
        {activeRetrogrades.length > 0 && (
          <View>
            <Text style={[styles.sectionTitle, { paddingHorizontal: 4, marginBottom: 12 }]}>
              Retrograde Survival
            </Text>
            {activeRetrogrades.map((r, i) => (
              <View key={i} style={[CARD_STYLE, styles.retroCard]}>
                <Text style={styles.retroCardTitle}>
                  {PLANET_GLYPHS[r.planet] || '●'} {r.planet} Retrograde
                </Text>
                <Text style={styles.retroCardDates}>{r.start} — {r.end}</Text>
                <Text style={styles.retroCardTips}>
                  During {r.planet} Rx: slow down, review unfinished business, avoid major commitments.
                  Back up data, revisit old projects, and reconnect with people from the past.
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  loadingScreen: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  loadingScreenText: { fontSize: 16, color: COLORS.textSecondary, marginTop: 16, fontStyle: 'italic' },
  header: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 8 },
  dateText: { fontSize: 14, color: COLORS.gold, textAlign: 'center', marginBottom: 20, marginTop: 6, fontWeight: '600' },
  retroBanner: {
    backgroundColor: COLORS.fire + '18',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.fire + '50',
    padding: 14,
    marginBottom: 16,
  },
  retroBannerTitle: { fontSize: 14, fontWeight: '700', color: COLORS.fire, marginBottom: 8 },
  retroBannerItem: { fontSize: 13, color: COLORS.textPrimary, marginBottom: 4 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 4 },
  sectionSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center', marginBottom: 14 },
  transitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    marginBottom: 2,
  },
  transitRowSelected: { backgroundColor: COLORS.primary + '18' },
  planetGlyph: { fontSize: 20, color: COLORS.gold, width: 28, textAlign: 'center' },
  planetName: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary, marginLeft: 8, width: 72 },
  rxBadge: {
    backgroundColor: COLORS.fire + '30',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 8,
  },
  rxText: { fontSize: 11, fontWeight: '700', color: COLORS.fire },
  signBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginRight: 8 },
  signText: { fontSize: 13, fontWeight: '600' },
  degreeText: { fontSize: 13, color: COLORS.textSecondary, width: 36, textAlign: 'right' },
  interpCard: { paddingVertical: 20 },
  interpHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  interpGlyph: { fontSize: 40, color: COLORS.gold },
  interpTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  interpSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  interpBody: { fontSize: 15, lineHeight: 24, color: COLORS.textPrimary },
  loadingContainer: { alignItems: 'center', paddingVertical: 24 },
  loadingText: { fontSize: 14, color: COLORS.textSecondary, marginTop: 12, fontStyle: 'italic' },
  retroCard: { paddingVertical: 18 },
  retroCardTitle: { fontSize: 17, fontWeight: '700', color: COLORS.fire, marginBottom: 4 },
  retroCardDates: { fontSize: 13, color: COLORS.gold, marginBottom: 10, fontWeight: '600' },
  retroCardTips: { fontSize: 14, lineHeight: 22, color: COLORS.textPrimary },
});
