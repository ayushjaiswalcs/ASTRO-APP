import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, StyleSheet,
  ActivityIndicator, StatusBar, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, ZODIAC_SIGNS, ELEMENT_COLORS } from '../theme';
import { getCompatibilityReading } from '../services/claudeApi';

export default function CompatibilityScreen() {
  const [signA, setSignA] = useState(null);
  const [signB, setSignB] = useState(null);
  const [selectingFor, setSelectingFor] = useState('A'); // 'A' or 'B'
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleSignSelect(sign) {
    if (selectingFor === 'A') {
      setSignA(sign);
      setSelectingFor('B');
      setResult(null);
    } else {
      setSignB(sign);
      setSelectingFor(null);
      setResult(null);
    }
  }

  async function handleCompare() {
    if (!signA || !signB) {
      Alert.alert('Select Signs', 'Please select both signs to compare.');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await getCompatibilityReading(signA.name, signB.name);
      setResult(res);
    } catch (err) {
      Alert.alert('Error', 'Failed to generate compatibility reading.');
    } finally {
      setLoading(false);
    }
  }

  function resetSelection() {
    setSignA(null);
    setSignB(null);
    setSelectingFor('A');
    setResult(null);
  }

  function renderScoreBar(score) {
    const width = (score / 10) * 100;
    let barColor = COLORS.fire;
    if (score >= 7) barColor = COLORS.success;
    else if (score >= 5) barColor = COLORS.gold;
    else if (score >= 3) barColor = '#E0A040';

    return (
      <View style={styles.scoreContainer}>
        <Text style={styles.scoreLabel}>Compatibility Score</Text>
        <View style={styles.scoreRow}>
          <Text style={[styles.scoreValue, { color: barColor }]}>{score}/10</Text>
          <View style={styles.scoreBarBg}>
            <View style={[styles.scoreBarFill, { width: `${width}%`, backgroundColor: barColor }]} />
          </View>
        </View>
        <Text style={styles.scoreVerdict}>
          {score >= 8 ? '🌟 Cosmic Soulmates!' :
           score >= 6 ? '💫 Strong Connection' :
           score >= 4 ? '☁️ Worth Exploring' :
           '🌊 Challenging But Growth-Inspiring'}
        </Text>
      </View>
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
        <Text style={styles.header}>💫 Compatibility</Text>
        <Text style={styles.subheader}>Explore cosmic chemistry between two signs</Text>

        {/* Side-by-side selectors */}
        <View style={styles.selectorsRow}>
          {/* Person A */}
          <TouchableOpacity
            style={[
              styles.personCard,
              selectingFor === 'A' && styles.personCardActive,
              signA && { borderColor: ELEMENT_COLORS[signA.element] },
            ]}
            onPress={() => { setSelectingFor('A'); setResult(null); }}
            activeOpacity={0.7}
          >
            <Text style={styles.personLabel}>Person A</Text>
            {signA ? (
              <>
                <Text style={[styles.personGlyph, { color: ELEMENT_COLORS[signA.element] }]}>
                  {signA.glyph}
                </Text>
                <Text style={styles.personName}>{signA.name}</Text>
              </>
            ) : (
              <Text style={styles.personPlaceholder}>Tap to select</Text>
            )}
          </TouchableOpacity>

          <View style={styles.heartContainer}>
            <Text style={styles.heartIcon}>
              {signA && signB ? '❤️' : '💜'}
            </Text>
          </View>

          {/* Person B */}
          <TouchableOpacity
            style={[
              styles.personCard,
              selectingFor === 'B' && styles.personCardActive,
              signB && { borderColor: ELEMENT_COLORS[signB.element] },
            ]}
            onPress={() => { setSelectingFor('B'); setResult(null); }}
            activeOpacity={0.7}
          >
            <Text style={styles.personLabel}>Person B</Text>
            {signB ? (
              <>
                <Text style={[styles.personGlyph, { color: ELEMENT_COLORS[signB.element] }]}>
                  {signB.glyph}
                </Text>
                <Text style={styles.personName}>{signB.name}</Text>
              </>
            ) : (
              <Text style={styles.personPlaceholder}>Tap to select</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Sign Grid */}
        {selectingFor && (
          <View style={styles.gridWrapper}>
            <Text style={styles.gridTitle}>
              Select sign for Person {selectingFor}
            </Text>
            <View style={styles.grid}>
              {ZODIAC_SIGNS.map((sign) => {
                const elemColor = ELEMENT_COLORS[sign.element];
                const isSelected =
                  (selectingFor === 'A' && signA?.name === sign.name) ||
                  (selectingFor === 'B' && signB?.name === sign.name);
                return (
                  <TouchableOpacity
                    key={sign.name}
                    style={[
                      styles.signCard,
                      { borderColor: isSelected ? elemColor : COLORS.border },
                      isSelected && { backgroundColor: elemColor + '18' },
                    ]}
                    onPress={() => handleSignSelect(sign)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.glyph, { color: elemColor }]}>{sign.glyph}</Text>
                    <Text style={styles.signName}>{sign.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Compare Button */}
        {signA && signB && !selectingFor && !result && (
          <TouchableOpacity
            style={styles.compareButton}
            onPress={handleCompare}
            disabled={loading}
            activeOpacity={0.7}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.background} />
            ) : (
              <Text style={styles.compareButtonText}>🔮 Reveal Cosmic Chemistry</Text>
            )}
          </TouchableOpacity>
        )}

        {/* Loading state */}
        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color={COLORS.gold} size="large" />
            <Text style={styles.loadingText}>Celeste is analyzing your cosmic connection...</Text>
          </View>
        )}

        {/* Result */}
        {result && (
          <View style={styles.resultCard}>
            <Text style={styles.resultTitle}>
              {signA.glyph} {signA.name} × {signB.name} {signB.glyph}
            </Text>

            {renderScoreBar(result.score)}

            <Text style={styles.readingText}>{result.text}</Text>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={resetSelection}
              activeOpacity={0.7}
            >
              <Text style={styles.resetButtonText}>Try Another Pair</Text>
            </TouchableOpacity>
          </View>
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
  selectorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  personCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
    minHeight: 120,
    justifyContent: 'center',
  },
  personCardActive: {
    borderColor: COLORS.gold,
    backgroundColor: COLORS.gold + '0A',
  },
  personLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  personGlyph: {
    fontSize: 36,
    marginBottom: 4,
  },
  personName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  personPlaceholder: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  heartContainer: {
    paddingHorizontal: 10,
  },
  heartIcon: {
    fontSize: 24,
  },
  gridWrapper: {
    marginBottom: 16,
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.gold,
    textAlign: 'center',
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  signCard: {
    width: '23%',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  glyph: {
    fontSize: 22,
    marginBottom: 2,
  },
  signName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  compareButton: {
    backgroundColor: COLORS.gold,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  compareButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.background,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 12,
    fontStyle: 'italic',
  },
  resultCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginTop: 8,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  scoreContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '800',
    marginRight: 12,
    minWidth: 56,
  },
  scoreBarBg: {
    flex: 1,
    height: 12,
    backgroundColor: COLORS.elevated,
    borderRadius: 6,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  scoreVerdict: {
    fontSize: 14,
    color: COLORS.gold,
    fontWeight: '600',
    marginTop: 8,
  },
  readingText: {
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textPrimary,
    marginBottom: 20,
  },
  resetButton: {
    borderWidth: 1,
    borderColor: COLORS.gold,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.gold,
  },
});
