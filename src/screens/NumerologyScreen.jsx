import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, ActivityIndicator, StatusBar, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE } from '../theme';
import { getNumerologyReading } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

// Numerology calculation utilities
function reduceNumber(n) {
  if (n === 11 || n === 22 || n === 33) return n; // Master numbers
  if (n < 10) return n;
  const sum = String(n).split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
  return reduceNumber(sum);
}

function calcLifePath(dateStr) {
  // dateStr: YYYY-MM-DD
  const parts = dateStr.replace(/-/g, '').split('');
  const total = parts.reduce((acc, d) => acc + parseInt(d, 10), 0);
  return reduceNumber(total);
}

function letterValue(ch) {
  const val = ch.toUpperCase().charCodeAt(0) - 64;
  return val >= 1 && val <= 26 ? reduceNumber(val) : 0;
}

function calcDestiny(name) {
  const total = name
    .replace(/[^a-zA-Z]/g, '')
    .split('')
    .reduce((acc, c) => acc + letterValue(c), 0);
  return reduceNumber(total);
}

function calcSoulUrge(name) {
  const vowels = 'AEIOU';
  const total = name
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .filter((c) => vowels.includes(c))
    .reduce((acc, c) => acc + letterValue(c), 0);
  return reduceNumber(total);
}

const NUMBER_MEANINGS = {
  1:  { title: 'The Leader',    desc: 'Independent, pioneering, ambitious. You are here to lead and innovate.' },
  2:  { title: 'The Diplomat',  desc: 'Cooperative, sensitive, harmonious. You are here to bring balance and peace.' },
  3:  { title: 'The Creator',   desc: 'Expressive, joyful, creative. You are here to inspire and bring beauty.' },
  4:  { title: 'The Builder',   desc: 'Disciplined, practical, hardworking. You are here to create lasting foundations.' },
  5:  { title: 'The Adventurer',desc: 'Freedom-loving, versatile, curious. You are here to experience and expand.' },
  6:  { title: 'The Nurturer',  desc: 'Caring, responsible, loving. You are here to serve family and community.' },
  7:  { title: 'The Seeker',    desc: 'Analytical, spiritual, introspective. You are here to seek truth and wisdom.' },
  8:  { title: 'The Achiever',  desc: 'Powerful, ambitious, material mastery. You are here to achieve and build wealth.' },
  9:  { title: 'The Humanitarian', desc: 'Compassionate, idealistic, global. You are here to serve all of humanity.' },
  11: { title: 'The Visionary', desc: 'Master number. Intuitive, inspiring, enlightened. You are here to illuminate.' },
  22: { title: 'The Master Builder', desc: 'Master number. Visionary architect of reality. You are here to transform the world.' },
  33: { title: 'The Master Teacher', desc: 'Master number. Christ consciousness. You are here to heal and uplift humanity.' },
};

export default function NumerologyScreen() {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [result, setResult] = useState(null);
  const [reading, setReading] = useState('');
  const [loading, setLoading] = useState(false);
  const { numerologyResult, setNumerologyResult } = useAstroStore();

  function handleCalculate() {
    if (!name.trim() || !birthDate.trim()) return;

    const lifePath = calcLifePath(birthDate.replace(/\//g, '-'));
    const destiny = calcDestiny(name);
    const soulUrge = calcSoulUrge(name);

    const res = { name: name.trim(), birthDate, lifePath, destiny, soulUrge };
    setResult(res);
    setNumerologyResult(res);
    setReading('');
  }

  async function handleGetReading() {
    if (!result) return;
    setLoading(true);
    try {
      const text = await getNumerologyReading(result.lifePath, result.destiny, result.name);
      setReading(text);
    } catch {
      setReading('Unable to load reading. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function renderNumberCard(label, number, emoji) {
    const meaning = NUMBER_MEANINGS[number] || NUMBER_MEANINGS[1];
    return (
      <View style={[CARD_STYLE, styles.numCard]}>
        <View style={styles.numCardHeader}>
          <Text style={styles.numEmoji}>{emoji}</Text>
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.numLabel}>{label}</Text>
            <Text style={styles.numValue}>{number}</Text>
          </View>
          <View style={[styles.masterBadge, (number === 11 || number === 22 || number === 33) && styles.masterBadgeActive]}>
            {(number === 11 || number === 22 || number === 33) && (
              <Text style={styles.masterText}>MASTER</Text>
            )}
          </View>
        </View>
        <Text style={styles.numTitle}>{meaning.title}</Text>
        <Text style={styles.numDesc}>{meaning.desc}</Text>
      </View>
    );
  }

  const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.header}>🔢 Numerology</Text>
          <Text style={styles.subHeader}>Decode your cosmic numbers</Text>

          {/* Input Card */}
          <View style={[CARD_STYLE]}>
            <Text style={styles.inputLabel}>Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your full birth name"
              placeholderTextColor={COLORS.textSecondary}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <Text style={[styles.inputLabel, { marginTop: 14 }]}>Date of Birth</Text>
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={COLORS.textSecondary}
              value={birthDate}
              onChangeText={setBirthDate}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={[styles.calcBtn, (!name.trim() || !birthDate.trim()) && styles.calcBtnDisabled]}
              onPress={handleCalculate}
              disabled={!name.trim() || !birthDate.trim()}
              activeOpacity={0.8}
            >
              <Text style={styles.calcBtnText}>Calculate My Numbers</Text>
            </TouchableOpacity>
          </View>

          {/* Results */}
          {result && (
            <>
              <Text style={styles.sectionTitle}>Your Cosmic Numbers</Text>
              {renderNumberCard('Life Path Number', result.lifePath, '🌟')}
              {renderNumberCard('Destiny Number', result.destiny, '🎯')}
              {renderNumberCard('Soul Urge Number', result.soulUrge, '💜')}

              {/* Get Full Reading */}
              <TouchableOpacity
                style={styles.readingBtn}
                onPress={handleGetReading}
                disabled={loading}
                activeOpacity={0.8}
              >
                <Text style={styles.readingBtnText}>
                  {loading ? '🔮 Celeste is reading...' : '🔮 Get Full Reading from Celeste'}
                </Text>
              </TouchableOpacity>

              {loading && (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color={COLORS.gold} size="large" />
                </View>
              )}

              {reading ? (
                <View style={[CARD_STYLE, styles.readingCard]}>
                  <Text style={styles.readingTitle}>✨ Your Numerology Reading</Text>
                  <Text style={styles.readingBody}>{reading}</Text>
                </View>
              ) : null}
            </>
          )}

          {/* Info Card */}
          {!result && (
            <View style={[CARD_STYLE, styles.infoCard]}>
              <Text style={styles.infoTitle}>What is Numerology?</Text>
              <Text style={styles.infoBody}>
                Numerology reveals the hidden meaning behind numbers in your life. Your{' '}
                <Text style={{ color: COLORS.gold }}>Life Path Number</Text> shows your core purpose,
                your <Text style={{ color: COLORS.primary }}>Destiny Number</Text> reveals your soul's mission,
                and your <Text style={{ color: COLORS.water }}>Soul Urge Number</Text> uncovers your deepest desires.
              </Text>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  header: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 8 },
  subHeader: { fontSize: 14, color: COLORS.gold, textAlign: 'center', marginBottom: 20, marginTop: 6, fontWeight: '600' },
  inputLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: 8 },
  input: {
    backgroundColor: COLORS.elevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  calcBtn: { backgroundColor: COLORS.primary, borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 20 },
  calcBtnDisabled: { opacity: 0.4 },
  calcBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary, marginTop: 8, marginBottom: 4 },
  numCard: {},
  numCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  numEmoji: { fontSize: 36 },
  numLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5 },
  numValue: { fontSize: 44, fontWeight: '800', color: COLORS.gold, lineHeight: 50 },
  masterBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  masterBadgeActive: { backgroundColor: COLORS.gold + '30' },
  masterText: { fontSize: 10, fontWeight: '800', color: COLORS.gold, letterSpacing: 1 },
  numTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  numDesc: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  readingBtn: {
    backgroundColor: COLORS.gold + '20',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.gold,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  readingBtnText: { color: COLORS.gold, fontWeight: '700', fontSize: 15 },
  loadingContainer: { alignItems: 'center', paddingVertical: 20 },
  readingCard: {},
  readingTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gold, marginBottom: 12 },
  readingBody: { fontSize: 15, lineHeight: 24, color: COLORS.textPrimary },
  infoCard: { backgroundColor: COLORS.elevated },
  infoTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 10 },
  infoBody: { fontSize: 14, lineHeight: 22, color: COLORS.textSecondary },
});
