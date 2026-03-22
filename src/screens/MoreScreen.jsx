import React from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../theme';
import useAstroStore from '../store/useAstroStore';

const FEATURES = [
  {
    emoji: '🪐',
    title: 'Planet Transits',
    description: 'See where every planet is right now and get Celeste\'s interpretation',
    screen: 'Transits',
    color: COLORS.primary,
  },
  {
    emoji: '📓',
    title: 'Astro Journal',
    description: 'Write daily entries and receive personalized cosmic reflections',
    screen: 'Journal',
    color: '#50C878',
  },
  {
    emoji: '🔢',
    title: 'Numerology',
    description: 'Calculate your Life Path, Destiny & Soul Urge numbers',
    screen: 'Numerology',
    color: COLORS.gold,
  },
  {
    emoji: '🗓️',
    title: 'Lunar Calendar',
    description: 'Track moon phases for every day of the month',
    screen: 'LunarCalendar',
    color: '#9589BB',
  },
];

const TIPS = [
  { emoji: '🌑', tip: 'New Moon: Write down what you want to manifest this cycle.' },
  { emoji: '🌕', tip: 'Full Moon: Release what no longer serves you — journal it out.' },
  { emoji: '☿', tip: 'Mercury Rx: Back up your files and re-read important messages.' },
  { emoji: '♀', tip: 'Venus Rx: Revisit old relationships and reassess your values.' },
  { emoji: '🌙', tip: 'Moon in Scorpio: Excellent for deep emotional processing.' },
  { emoji: '☉', tip: 'Sun in your sign: Your energy is at its annual peak — take action!' },
];

export default function MoreScreen({ navigation }) {
  const { currentUser, moonData, journalEntries } = useAstroStore();

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.header}>✨ Explore</Text>
        <Text style={styles.subHeader}>{today}</Text>

        {/* User Greeting */}
        {currentUser && (
          <View style={styles.greetingCard}>
            <Text style={styles.greetingText}>
              Welcome back{currentUser.email ? `, ${currentUser.email.split('@')[0]}` : ''} 👋
            </Text>
            {moonData && (
              <Text style={styles.greetingMoon}>
                🌙 {moonData.phase_name || 'Waxing Moon'} in {moonData.moon_sign || 'Cancer'} tonight
              </Text>
            )}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{journalEntries.length}</Text>
                <Text style={styles.statLabel}>Journal Entries</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>∞</Text>
                <Text style={styles.statLabel}>Cosmic Connection</Text>
              </View>
            </View>
          </View>
        )}

        {/* Feature Cards */}
        <Text style={styles.sectionTitle}>Tools & Features</Text>
        {FEATURES.map((feature) => (
          <TouchableOpacity
            key={feature.screen}
            style={[styles.featureCard, { borderLeftColor: feature.color }]}
            onPress={() => navigation.navigate(feature.screen)}
            activeOpacity={0.75}
          >
            <Text style={styles.featureEmoji}>{feature.emoji}</Text>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{feature.title}</Text>
              <Text style={styles.featureDesc}>{feature.description}</Text>
            </View>
            <Text style={styles.featureArrow}>›</Text>
          </TouchableOpacity>
        ))}

        {/* Daily Cosmic Tips */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Cosmic Wisdom</Text>
        <View style={styles.tipsCard}>
          {TIPS.map((t, i) => (
            <View key={i} style={[styles.tipRow, i < TIPS.length - 1 && styles.tipBorder]}>
              <Text style={styles.tipEmoji}>{t.emoji}</Text>
              <Text style={styles.tipText}>{t.tip}</Text>
            </View>
          ))}
        </View>

        {/* About */}
        <View style={styles.aboutCard}>
          <Text style={styles.aboutTitle}>🔮 About Celeste</Text>
          <Text style={styles.aboutBody}>
            Celeste is your AI astrologer, powered by Claude. She draws on the wisdom of
            classical and modern astrology to give you personalized, insightful readings
            that honor the complexity of your cosmic blueprint.
          </Text>
        </View>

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
  subHeader: { fontSize: 14, color: COLORS.gold, textAlign: 'center', marginBottom: 20, marginTop: 6, fontWeight: '600' },
  greetingCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 24,
  },
  greetingText: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4 },
  greetingMoon: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 16 },
  statsRow: { flexDirection: 'row', alignItems: 'center' },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 26, fontWeight: '800', color: COLORS.gold },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 36, backgroundColor: COLORS.border },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textSecondary, letterSpacing: 0.5, marginBottom: 12 },
  featureCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 3,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 10,
  },
  featureEmoji: { fontSize: 32, width: 44 },
  featureText: { flex: 1, marginLeft: 12 },
  featureTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 3 },
  featureDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
  featureArrow: { fontSize: 22, color: COLORS.textSecondary, marginLeft: 8 },
  tipsCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10 },
  tipBorder: { borderBottomWidth: 0.5, borderBottomColor: COLORS.border + '50' },
  tipEmoji: { fontSize: 18, width: 28, marginTop: 1 },
  tipText: { flex: 1, fontSize: 13, lineHeight: 19, color: COLORS.textSecondary, marginLeft: 10 },
  aboutCard: {
    backgroundColor: COLORS.elevated,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 8,
  },
  aboutTitle: { fontSize: 16, fontWeight: '700', color: COLORS.gold, marginBottom: 10 },
  aboutBody: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
});
