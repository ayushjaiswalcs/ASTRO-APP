import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, ActivityIndicator, Alert, StatusBar, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE, ZODIAC_SIGNS } from '../theme';
import ChartWheel from '../components/ChartWheel/ChartWheel';
import PlanetTable from '../components/PlanetTable/PlanetTable';
import { geocodeCity, calculateNatalChart } from '../services/astrologyApi';
import { getNatalChartReading } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

export default function BirthChartScreen() {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [birthCity, setBirthCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [reading, setReading] = useState('');
  const [readingLoading, setReadingLoading] = useState(false);
  const addChart = useAstroStore((s) => s.addChart);

  async function handleCalculate() {
    // Validation
    if (!birthDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('Invalid Date', 'Please enter birth date as YYYY-MM-DD');
      return;
    }
    if (!birthTime.match(/^\d{2}:\d{2}$/)) {
      Alert.alert('Invalid Time', 'Please enter birth time as HH:MM (24-hour)');
      return;
    }
    if (!birthCity.trim()) {
      Alert.alert('Missing City', 'Please enter your birth city');
      return;
    }

    setLoading(true);
    setChartData(null);
    setReading('');

    try {
      // Step 1: Geocode city
      const geo = await geocodeCity(birthCity);

      // Step 2: Calculate chart
      const chart = await calculateNatalChart(
        birthDate, birthTime, geo.latitude, geo.longitude
      );

      const data = {
        ...chart,
        name: name || 'My Chart',
        birthDate,
        birthTime,
        birthCity,
        latitude: geo.latitude,
        longitude: geo.longitude,
      };
      setChartData(data);

      // Save chart to store
      addChart(data);

      // Step 3: Get AI reading
      setReadingLoading(true);
      const aiReading = await getNatalChartReading(chart.planets, chart.ascendant);
      setReading(aiReading);
      setReadingLoading(false);
    } catch (err) {
      Alert.alert('Error', err.message || 'Something went wrong calculating your chart.');
    } finally {
      setLoading(false);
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
        <Text style={styles.header}>🌟 Natal Chart</Text>
        <Text style={styles.subheader}>Discover your cosmic blueprint</Text>

        {/* Input Form */}
        <View style={[CARD_STYLE, styles.formCard]}>
          <Text style={styles.formTitle}>Birth Details</Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={COLORS.textSecondary + '80'}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Birth Date</Text>
          <TextInput
            style={styles.input}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={COLORS.textSecondary + '80'}
            value={birthDate}
            onChangeText={setBirthDate}
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          />

          <Text style={styles.label}>Birth Time (24h)</Text>
          <TextInput
            style={styles.input}
            placeholder="HH:MM"
            placeholderTextColor={COLORS.textSecondary + '80'}
            value={birthTime}
            onChangeText={setBirthTime}
            keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
          />

          <Text style={styles.label}>Birth City</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. New York, London, Tokyo"
            placeholderTextColor={COLORS.textSecondary + '80'}
            value={birthCity}
            onChangeText={setBirthCity}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleCalculate}
            disabled={loading}
            activeOpacity={0.7}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.background} size="small" />
            ) : (
              <Text style={styles.buttonText}>✨ Calculate Birth Chart</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Chart Wheel */}
        {chartData && (
          <>
            <View style={[CARD_STYLE, styles.chartCard]}>
              <Text style={styles.chartTitle}>
                {chartData.name ? `${chartData.name}'s Chart` : 'Your Natal Chart'}
              </Text>
              <Text style={styles.chartSubtitle}>
                {chartData.birthDate} • {chartData.birthTime} • {chartData.birthCity}
              </Text>
              <View style={styles.chartContainer}>
                <ChartWheel
                  planets={chartData.planets}
                  houses={chartData.houses}
                  ascendantDeg={chartData.ascendant?.degree || 0}
                />
              </View>
              <View style={styles.ascendantBadge}>
                <Text style={styles.ascendantLabel}>RISING SIGN</Text>
                <Text style={styles.ascendantValue}>
                  {chartData.ascendant?.sign || '—'}
                </Text>
              </View>
            </View>

            {/* Planet Table */}
            <PlanetTable
              planets={chartData.planets}
              ascendant={chartData.ascendant}
            />

            {/* AI Reading */}
            <View style={[CARD_STYLE, styles.readingCard]}>
              <Text style={styles.readingTitle}>🔮 Celeste's Reading</Text>
              {readingLoading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={COLORS.gold} size="large" />
                  <Text style={styles.loadingText}>Celeste is reading your stars...</Text>
                </View>
              ) : reading ? (
                <Text style={styles.readingText}>{reading}</Text>
              ) : null}
            </View>
          </>
        )}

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
  subheader: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  formCard: {
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.gold,
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: COLORS.elevated,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.textPrimary,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 4,
  },
  button: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.background,
  },
  chartCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  chartTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  chartSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  ascendantBadge: {
    backgroundColor: COLORS.gold + '20',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  ascendantLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.gold,
    letterSpacing: 1,
    marginBottom: 2,
  },
  ascendantValue: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.gold,
  },
  readingCard: {
    paddingVertical: 20,
  },
  readingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 14,
  },
  readingText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textPrimary,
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
