import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, PLANET_GLYPHS, ELEMENT_COLORS, ZODIAC_SIGNS } from '../../theme';

function getElementForSign(signName) {
  const sign = ZODIAC_SIGNS.find(
    (s) => s.name.toLowerCase() === signName?.toLowerCase()
  );
  return sign?.element || 'fire';
}

export default function PlanetTable({ planets = [], ascendant = null }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Planetary Positions</Text>

      {/* Header row */}
      <View style={styles.headerRow}>
        <Text style={[styles.headerCell, styles.planetCol]}>Planet</Text>
        <Text style={[styles.headerCell, styles.signCol]}>Sign</Text>
        <Text style={[styles.headerCell, styles.degCol]}>Degree</Text>
        <Text style={[styles.headerCell, styles.rxCol]}>Rx</Text>
      </View>

      {/* Ascendant row */}
      {ascendant && (
        <View style={[styles.row, styles.ascRow]}>
          <View style={[styles.cell, styles.planetCol, { flexDirection: 'row', alignItems: 'center' }]}>
            <Text style={styles.glyph}>⬆</Text>
            <Text style={styles.planetName}>Ascendant</Text>
          </View>
          <View style={[styles.cell, styles.signCol]}>
            <View style={[styles.signBadge, { backgroundColor: ELEMENT_COLORS[getElementForSign(ascendant.sign)] + '25' }]}>
              <Text style={[styles.signText, { color: ELEMENT_COLORS[getElementForSign(ascendant.sign)] }]}>
                {ascendant.sign}
              </Text>
            </View>
          </View>
          <Text style={[styles.cell, styles.degCol, styles.degreeText]}>
            {(ascendant.degree % 30).toFixed(1)}°
          </Text>
          <Text style={[styles.cell, styles.rxCol]}>—</Text>
        </View>
      )}

      {/* Planet rows */}
      {planets.map((planet, i) => {
        const element = getElementForSign(planet.sign);
        const elemColor = ELEMENT_COLORS[element];
        const glyph = PLANET_GLYPHS[planet.name] || '•';

        return (
          <View key={i} style={[styles.row, i % 2 === 0 ? styles.evenRow : null]}>
            <View style={[styles.cell, styles.planetCol, { flexDirection: 'row', alignItems: 'center' }]}>
              <Text style={[styles.glyph, { color: COLORS.gold }]}>{glyph}</Text>
              <Text style={styles.planetName}>{planet.name}</Text>
            </View>
            <View style={[styles.cell, styles.signCol]}>
              <View style={[styles.signBadge, { backgroundColor: elemColor + '25' }]}>
                <Text style={[styles.signText, { color: elemColor }]}>
                  {planet.sign}
                </Text>
              </View>
            </View>
            <Text style={[styles.cell, styles.degCol, styles.degreeText]}>
              {planet.signDegree?.toFixed(1) || '0.0'}°
            </Text>
            <Text style={[styles.cell, styles.rxCol, planet.retrograde ? styles.rxActive : null]}>
              {planet.retrograde ? 'Rx' : '—'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 4,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: COLORS.border + '40',
  },
  evenRow: {
    backgroundColor: COLORS.elevated + '40',
    borderRadius: 6,
  },
  ascRow: {
    backgroundColor: COLORS.gold + '12',
    borderRadius: 6,
    marginBottom: 2,
  },
  cell: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  planetCol: { flex: 2.5 },
  signCol:   { flex: 2 },
  degCol:    { flex: 1.2, textAlign: 'center' },
  rxCol:     { flex: 0.8, textAlign: 'center', fontSize: 13, color: COLORS.textSecondary },
  glyph: {
    fontSize: 16,
    marginRight: 6,
    color: COLORS.gold,
  },
  planetName: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  signBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  signText: {
    fontSize: 12,
    fontWeight: '600',
  },
  degreeText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  rxActive: {
    color: COLORS.fire,
    fontWeight: '700',
  },
});
