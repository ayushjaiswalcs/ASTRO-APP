import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, ActivityIndicator,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE, ELEMENT_COLORS, ZODIAC_SIGNS } from '../theme';
import MoonVisual from '../components/MoonVisual/MoonVisual';
import { getMoonPhase, getCurrentTransits, degreeToSign } from '../services/astrologyApi';
import { getLunarGuidance } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

const PHASE_EMOJIS = {
  'New Moon': '🌑',
  'Waxing Crescent': '🌒',
  'First Quarter': '🌓',
  'Waxing Gibbous': '🌔',
  'Full Moon': '🌕',
  'Waning Gibbous': '🌖',
  'Last Quarter': '🌗',
  'Waning Crescent': '🌘',
};

export default function MoonPhaseScreen() {
  const [moonData, setMoonData] = useState(null);
  const [transits, setTransits] = useState([]);
  const [guidance, setGuidance] = useState('');
  const [loading, setLoading] = useState(true);
  const [guidanceLoading, setGuidanceLoading] = useState(false);
  const storeMoonData = useAstroStore((s) => s.setMoonData);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const today = new Date();
      const dateStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

      const [moon, planetTransits] = await Promise.all([
        getMoonPhase(dateStr),
        getCurrentTransits(),
      ]);

      setMoonData(moon);
      storeMoonData(moon);

      // Normalize transits
      const normalized = Array.isArray(planetTransits)
        ? planetTransits.map((p) => ({
            name: p.name || p.planet_name || 'Unknown',
            sign: p.sign || degreeToSign(p.fullDegree || p.full_degree || 0),
            degree: (p.signDegree || p.sign_degree || p.local_degree || (p.fullDegree || 0) % 30).toFixed(1),
          }))
        : [];
      setTransits(normalized);

      // Get lunar guidance
      setGuidanceLoading(true);
      const moonSign = moon.moon_sign || 'Cancer';
      const phaseName = moon.phase_name || 'Waxing Gibbous';
      const illumination = moon.illumination || 0.73;
      const text = await getLunarGuidance(phaseName, moonSign, illumination);
      setGuidance(text);
      setGuidanceLoading(false);
    } catch (err) {
      console.warn('Moon data load error:', err.message);
    } finally {
      setLoading(false);
    }
  }

  function getUpcomingPhases() {
    if (!moonData) return [];
    return [
      { name: 'New Moon',       emoji: '🌑', date: moonData.next_new_moon || 'TBD' },
      { name: 'First Quarter',  emoji: '🌓', date: moonData.next_first_quarter || 'TBD' },
      { name: 'Full Moon',      emoji: '🌕', date: moonData.next_full_moon || 'TBD' },
      { name: 'Last Quarter',   emoji: '🌗', date: moonData.next_last_quarter || 'TBD' },
    ];
  }

  function getElementColor(signName) {
    const sign = ZODIAC_SIGNS.find(
      (s) => s.name.toLowerCase() === signName?.toLowerCase()
    );
    return sign ? ELEMENT_COLORS[sign.element] : COLORS.textSecondary;
  }

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
        <View style={styles.loadingScreen}>
          <ActivityIndicator color={COLORS.gold} size="large" />
          <Text style={styles.loadingScreenText}>Consulting the Moon...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const phaseName = moonData?.phase_name || 'Waxing Gibbous';
  const illumination = moonData?.illumination || 0.73;
  const moonSign = moonData?.moon_sign || 'Cancer';
  const phaseEmoji = PHASE_EMOJIS[phaseName] || '🌙';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>🌙 Moon & Transits</Text>
        <Text style={styles.dateText}>{today}</Text>

        {/* Moon Visual Card */}
        <View style={[CARD_STYLE, styles.moonCard]}>
          <MoonVisual illumination={illumination} phaseName={phaseName} />

          <Text style={styles.phaseName}>{phaseEmoji} {phaseName}</Text>

          <View style={styles.moonInfoRow}>
            <View style={styles.moonInfoItem}>
              <Text style={styles.moonInfoLabel}>ILLUMINATED</Text>
              <Text style={styles.moonInfoValue}>{Math.round(illumination * 100)}%</Text>
            </View>
            <View style={styles.moonInfoDivider} />
            <View style={styles.moonInfoItem}>
              <Text style={styles.moonInfoLabel}>MOON SIGN</Text>
              <Text style={[styles.moonInfoValue, { color: getElementColor(moonSign) }]}>
                {moonSign}
              </Text>
            </View>
            <View style={styles.moonInfoDivider} />
            <View style={styles.moonInfoItem}>
              <Text style={styles.moonInfoLabel}>MOON AGE</Text>
              <Text style={styles.moonInfoValue}>
                {moonData?.moon_age ? `${Math.round(moonData.moon_age)}d` : '—'}
              </Text>
            </View>
          </View>
        </View>

        {/* Upcoming Phases */}
        <View style={[CARD_STYLE]}>
          <Text style={styles.sectionTitle}>Upcoming Phases</Text>
          <View style={styles.phasesGrid}>
            {getUpcomingPhases().map((phase, i) => (
              <View key={i} style={styles.phaseItem}>
                <Text style={styles.phaseEmoji}>{phase.emoji}</Text>
                <Text style={styles.phaseItemName}>{phase.name}</Text>
                <Text style={styles.phaseDate}>{phase.date}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Current Transits */}
        {transits.length > 0 && (
          <View style={[CARD_STYLE]}>
            <Text style={styles.sectionTitle}>Planetary Transits Today</Text>
            {transits.map((t, i) => (
              <View key={i} style={styles.transitRow}>
                <Text style={styles.transitPlanet}>{t.name}</Text>
                <View style={[styles.transitBadge, { backgroundColor: getElementColor(t.sign) + '25' }]}>
                  <Text style={[styles.transitSign, { color: getElementColor(t.sign) }]}>
                    {t.sign}
                  </Text>
                </View>
                <Text style={styles.transitDeg}>{t.degree}°</Text>
              </View>
            ))}
          </View>
        )}

        {/* Lunar Guidance */}
        <View style={[CARD_STYLE, styles.guidanceCard]}>
          <Text style={styles.guidanceTitle}>🔮 Lunar Guidance</Text>
          {guidanceLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color={COLORS.gold} size="large" />
              <Text style={styles.loadingText}>Celeste is channeling the Moon...</Text>
            </View>
          ) : guidance ? (
            <Text style={styles.guidanceText}>{guidance}</Text>
          ) : null}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 32,
  },
  header: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginTop: 8,
  },
  dateText: {
    fontSize: 14,
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 6,
    fontWeight: '600',
  },
  moonCard: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  phaseName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
    marginBottom: 16,
  },
  moonInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 8,
  },
  moonInfoItem: {
    alignItems: 'center',
    flex: 1,
  },
  moonInfoLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  moonInfoValue: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.gold,
  },
  moonInfoDivider: {
    width: 1,
    height: 30,
    backgroundColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 14,
    textAlign: 'center',
  },
  phasesGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  phaseItem: {
    alignItems: 'center',
    flex: 1,
  },
  phaseEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  phaseItemName: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 2,
  },
  phaseDate: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  transitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border + '40',
  },
  transitPlanet: {
    flex: 1.5,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  transitBadge: {
    flex: 1.5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  transitSign: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  transitDeg: {
    flex: 0.8,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
  },
  guidanceCard: {
    paddingVertical: 20,
  },
  guidanceTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 14,
  },
  guidanceText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textPrimary,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingScreenText: {
    fontSize: 16,
    color: COLORS.textSecondary,
    marginTop: 16,
    fontStyle: 'italic',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
    fontStyle: 'italic',
  },
});
