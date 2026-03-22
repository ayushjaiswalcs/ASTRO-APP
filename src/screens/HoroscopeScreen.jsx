import { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, ZODIAC_SIGNS, ELEMENT_COLORS } from '../theme';
import { getDailyHoroscope, getWeeklyHoroscope, getMonthlyHoroscope } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

const ELEMENT_LABELS = { fire: 'FIRE', earth: 'EARTH', air: 'AIR', water: 'WATER' };
const PERIODS = ['Daily', 'Weekly', 'Monthly'];

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

export default function HoroscopeScreen() {
  const [selectedSign, setSelectedSign] = useState(null);
  const [reading, setReading] = useState('');
  const [loading, setLoading] = useState(false);
  const [period, setPeriod] = useState('Daily');
  const { cachedReadings, setCachedReading } = useAstroStore();

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const cacheDate = today.toISOString().slice(0, 10);

  function getWeekStart() {
    const d = new Date(today);
    const day = d.getDay();
    d.setDate(d.getDate() - day);
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function getPeriodLabel() {
    if (period === 'Daily') return dateStr;
    if (period === 'Weekly') return `Week of ${getWeekStart()}`;
    return `${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`;
  }

  async function fetchReading(sign, currentPeriod) {
    const cacheKey = `${currentPeriod}_${cacheDate}_${sign.name}`;
    if (cachedReadings[cacheKey]) {
      setReading(cachedReadings[cacheKey]);
      return;
    }

    setLoading(true);
    try {
      let text;
      if (currentPeriod === 'Daily') {
        text = await getDailyHoroscope(sign.name, cacheDate);
      } else if (currentPeriod === 'Weekly') {
        text = await getWeeklyHoroscope(sign.name, getWeekStart());
      } else {
        text = await getMonthlyHoroscope(sign.name, `${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`);
      }
      setReading(text);
      setCachedReading(cacheKey, text);
    } catch {
      setReading('Unable to fetch your horoscope right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  }

  function handleSignPress(sign) {
    setSelectedSign(sign);
    setReading('');
    fetchReading(sign, period);
  }

  function handlePeriodChange(newPeriod) {
    setPeriod(newPeriod);
    if (selectedSign) {
      setReading('');
      fetchReading(selectedSign, newPeriod);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.header}>☀️ Horoscope</Text>
        <Text style={styles.dateText}>{getPeriodLabel()}</Text>

        {/* Period Selector */}
        <View style={styles.periodRow}>
          {PERIODS.map((p) => (
            <TouchableOpacity
              key={p}
              style={[styles.periodBtn, period === p && styles.periodBtnActive]}
              onPress={() => handlePeriodChange(p)}
              activeOpacity={0.7}
            >
              <Text style={[styles.periodBtnText, period === p && styles.periodBtnTextActive]}>
                {p}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Zodiac Grid */}
        <View style={styles.grid}>
          {ZODIAC_SIGNS.map((sign) => {
            const elemColor = ELEMENT_COLORS[sign.element];
            const isSelected = selectedSign?.name === sign.name;
            return (
              <TouchableOpacity
                key={sign.name}
                style={[
                  styles.signCard,
                  { borderColor: isSelected ? elemColor : COLORS.border },
                  isSelected && { backgroundColor: elemColor + '18' },
                ]}
                onPress={() => handleSignPress(sign)}
                activeOpacity={0.7}
              >
                <Text style={[styles.glyph, { color: elemColor }]}>{sign.glyph}</Text>
                <Text style={styles.signName}>{sign.name}</Text>
                <Text style={[styles.dates, { color: elemColor }]}>{sign.dates}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Sign Reading */}
        {selectedSign && (
          <View style={styles.readingCard}>
            <View style={styles.readingHeader}>
              <Text style={[styles.readingGlyph, { color: ELEMENT_COLORS[selectedSign.element] }]}>
                {selectedSign.glyph}
              </Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.readingTitle}>{selectedSign.name}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <View style={[styles.elementBadge, { backgroundColor: ELEMENT_COLORS[selectedSign.element] + '30' }]}>
                    <Text style={[styles.elementText, { color: ELEMENT_COLORS[selectedSign.element] }]}>
                      {ELEMENT_LABELS[selectedSign.element]}
                    </Text>
                  </View>
                  <View style={[styles.elementBadge, { backgroundColor: COLORS.primary + '25' }]}>
                    <Text style={[styles.elementText, { color: COLORS.primary }]}>
                      {period.toUpperCase()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color={COLORS.gold} size="large" />
                <Text style={styles.loadingText}>
                  {period === 'Daily'
                    ? 'Celeste is reading the stars...'
                    : period === 'Weekly'
                    ? 'Celeste is scanning the week ahead...'
                    : 'Celeste is charting the month...'}
                </Text>
              </View>
            ) : reading ? (
              <Text style={styles.readingBody}>{reading}</Text>
            ) : null}
          </View>
        )}

        {!selectedSign && (
          <View style={styles.promptCard}>
            <Text style={styles.promptText}>
              Select your zodiac sign above to get your {period.toLowerCase()} horoscope from Celeste
            </Text>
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
  header: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 8 },
  dateText: { fontSize: 14, color: COLORS.gold, textAlign: 'center', marginBottom: 16, marginTop: 6, fontWeight: '600' },
  periodRow: { flexDirection: 'row', backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 4, marginBottom: 20 },
  periodBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  periodBtnActive: { backgroundColor: COLORS.primary },
  periodBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  periodBtnTextActive: { color: '#fff' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  signCard: {
    width: '31%',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  glyph: { fontSize: 28, marginBottom: 4 },
  signName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  dates: { fontSize: 9, fontWeight: '500' },
  readingCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginTop: 8,
  },
  readingHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  readingGlyph: { fontSize: 44 },
  readingTitle: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  elementBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 8 },
  elementText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  readingBody: { fontSize: 15, lineHeight: 24, color: COLORS.textPrimary },
  loadingContainer: { alignItems: 'center', paddingVertical: 30 },
  loadingText: { fontSize: 14, color: COLORS.textSecondary, marginTop: 12, fontStyle: 'italic' },
  promptCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginTop: 8,
    alignItems: 'center',
  },
  promptText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 21 },
});
