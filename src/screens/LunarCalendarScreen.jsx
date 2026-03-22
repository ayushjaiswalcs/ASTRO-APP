import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE } from '../theme';

// Moon phase calculation (simplified Meeus algorithm)
function getMoonPhaseForDate(date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const jd = 367 * year
    - Math.floor(7 * (year + Math.floor((month + 9) / 12)) / 4)
    + Math.floor(275 * month / 9)
    + day + 1721013.5;

  const daysSinceNew = (jd - 2451549.5) % 29.53059;
  const normalized = daysSinceNew < 0 ? daysSinceNew + 29.53059 : daysSinceNew;

  if (normalized < 1.85)  return { name: 'New Moon',       emoji: '🌑', illumination: 0 };
  if (normalized < 7.38)  return { name: 'Waxing Crescent', emoji: '🌒', illumination: 0.25 };
  if (normalized < 9.22)  return { name: 'First Quarter',   emoji: '🌓', illumination: 0.5 };
  if (normalized < 14.76) return { name: 'Waxing Gibbous',  emoji: '🌔', illumination: 0.75 };
  if (normalized < 16.61) return { name: 'Full Moon',       emoji: '🌕', illumination: 1 };
  if (normalized < 22.15) return { name: 'Waning Gibbous',  emoji: '🌖', illumination: 0.75 };
  if (normalized < 23.99) return { name: 'Last Quarter',    emoji: '🌗', illumination: 0.5 };
  if (normalized < 29.53) return { name: 'Waning Crescent', emoji: '🌘', illumination: 0.25 };
  return { name: 'New Moon', emoji: '🌑', illumination: 0 };
}

const SPECIAL_PHASES = ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'];
const PHASE_MEANINGS = {
  'New Moon':       { action: 'Set intentions', energy: 'New beginnings, planting seeds, manifestation', color: '#4A4270' },
  'Waxing Crescent':{ action: 'Take first steps', energy: 'Growth, momentum, building energy', color: '#7B5EA7' },
  'First Quarter':  { action: 'Push through obstacles', energy: 'Decision, action, commitment', color: '#9589BB' },
  'Waxing Gibbous': { action: 'Refine your work', energy: 'Editing, adjusting, preparation', color: '#C9A227' },
  'Full Moon':      { action: 'Release & celebrate', energy: 'Culmination, clarity, heightened emotions', color: '#FFD700' },
  'Waning Gibbous': { action: 'Share your gifts', energy: 'Gratitude, giving back, distributing', color: '#C9A227' },
  'Last Quarter':   { action: 'Let go', energy: 'Releasing, forgiving, clearing space', color: '#9589BB' },
  'Waning Crescent':{ action: 'Rest & reflect', energy: 'Surrender, healing, deep rest', color: '#4A4270' },
};

const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAY_NAMES = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

export default function LunarCalendarScreen() {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(null);

  function prevMonth() {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
    setSelectedDay(null);
  }

  function nextMonth() {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
    setSelectedDay(null);
  }

  function buildCalendar() {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(viewYear, viewMonth, d);
      const phase = getMoonPhaseForDate(date);
      cells.push({ day: d, date, phase });
    }
    return cells;
  }

  const cells = buildCalendar();
  const selectedData = selectedDay
    ? cells.find((c) => c && c.day === selectedDay)
    : null;
  const isToday = (d) =>
    d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  // Find special phase days in month
  const specialDays = cells.filter(
    (c) => c && SPECIAL_PHASES.includes(c.phase.name)
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.header}>🗓️ Lunar Calendar</Text>

        {/* Month Nav */}
        <View style={styles.monthNav}>
          <TouchableOpacity style={styles.navBtn} onPress={prevMonth} activeOpacity={0.7}>
            <Text style={styles.navArrow}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          <TouchableOpacity style={styles.navBtn} onPress={nextMonth} activeOpacity={0.7}>
            <Text style={styles.navArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Day Headers */}
        <View style={styles.dayHeaders}>
          {DAY_NAMES.map((d) => (
            <Text key={d} style={styles.dayHeader}>{d}</Text>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.grid}>
          {cells.map((cell, i) => {
            if (!cell) return <View key={`empty-${i}`} style={styles.cell} />;
            const highlight = SPECIAL_PHASES.includes(cell.phase.name);
            const selected = selectedDay === cell.day;
            return (
              <TouchableOpacity
                key={cell.day}
                style={[
                  styles.cell,
                  isToday(cell.day) && styles.cellToday,
                  selected && styles.cellSelected,
                ]}
                onPress={() => setSelectedDay(selected ? null : cell.day)}
                activeOpacity={0.7}
              >
                <Text style={[styles.cellDay, isToday(cell.day) && styles.cellDayToday]}>
                  {cell.day}
                </Text>
                <Text style={[styles.cellEmoji, highlight && styles.cellEmojiSpecial]}>
                  {cell.phase.emoji}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Day Detail */}
        {selectedData && (
          <View style={[CARD_STYLE, styles.detailCard]}>
            <View style={styles.detailHeader}>
              <Text style={styles.detailEmoji}>{selectedData.phase.emoji}</Text>
              <View style={{ marginLeft: 12 }}>
                <Text style={styles.detailDate}>
                  {MONTH_NAMES[viewMonth]} {selectedData.day}, {viewYear}
                </Text>
                <Text style={[styles.detailPhase, { color: PHASE_MEANINGS[selectedData.phase.name]?.color || COLORS.gold }]}>
                  {selectedData.phase.name}
                </Text>
              </View>
            </View>
            <View style={styles.detailDivider} />
            <Text style={styles.detailAction}>
              ✨ {PHASE_MEANINGS[selectedData.phase.name]?.action}
            </Text>
            <Text style={styles.detailEnergy}>
              {PHASE_MEANINGS[selectedData.phase.name]?.energy}
            </Text>
          </View>
        )}

        {/* Key Dates This Month */}
        <View style={[CARD_STYLE]}>
          <Text style={styles.sectionTitle}>Key Lunar Dates</Text>
          {specialDays.length > 0 ? (
            specialDays.map((c, i) => (
              <View key={i} style={styles.keyDateRow}>
                <Text style={styles.keyDateEmoji}>{c.phase.emoji}</Text>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.keyDateName, { color: PHASE_MEANINGS[c.phase.name]?.color || COLORS.gold }]}>
                    {c.phase.name}
                  </Text>
                  <Text style={styles.keyDateDate}>
                    {MONTH_NAMES[viewMonth]} {c.day}
                  </Text>
                </View>
                <Text style={styles.keyDateAction}>
                  {PHASE_MEANINGS[c.phase.name]?.action}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.noSpecial}>No major phases this month.</Text>
          )}
        </View>

        {/* Phase Guide */}
        <View style={[CARD_STYLE]}>
          <Text style={styles.sectionTitle}>Moon Phase Guide</Text>
          {Object.entries(PHASE_MEANINGS).map(([phase, data]) => (
            <View key={phase} style={styles.guideRow}>
              <Text style={styles.guideEmoji}>
                {cells.find((c) => c?.phase.name === phase)?.phase.emoji || '🌙'}
              </Text>
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={[styles.guideName, { color: data.color }]}>{phase}</Text>
                <Text style={styles.guideDesc}>{data.action}</Text>
              </View>
            </View>
          ))}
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
  header: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center', marginTop: 8, marginBottom: 20 },
  monthNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  navBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border },
  navArrow: { fontSize: 22, color: COLORS.gold, fontWeight: '700' },
  monthTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  dayHeaders: { flexDirection: 'row', marginBottom: 8 },
  dayHeader: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  cell: { width: '14.28%', alignItems: 'center', paddingVertical: 6, borderRadius: 8 },
  cellToday: { backgroundColor: COLORS.primary + '25' },
  cellSelected: { backgroundColor: COLORS.gold + '25' },
  cellDay: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 2 },
  cellDayToday: { color: COLORS.gold },
  cellEmoji: { fontSize: 14 },
  cellEmojiSpecial: { fontSize: 17 },
  detailCard: {},
  detailHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  detailEmoji: { fontSize: 48 },
  detailDate: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 4 },
  detailPhase: { fontSize: 22, fontWeight: '700' },
  detailDivider: { height: 1, backgroundColor: COLORS.border, marginBottom: 14 },
  detailAction: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 6 },
  detailEnergy: { fontSize: 14, lineHeight: 21, color: COLORS.textSecondary },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 14, textAlign: 'center' },
  keyDateRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5, borderBottomColor: COLORS.border + '40' },
  keyDateEmoji: { fontSize: 24 },
  keyDateName: { fontSize: 14, fontWeight: '700' },
  keyDateDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  keyDateAction: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'right', flex: 1.2 },
  noSpecial: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center', paddingVertical: 8 },
  guideRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8, borderBottomWidth: 0.5, borderBottomColor: COLORS.border + '30' },
  guideEmoji: { fontSize: 20, width: 28, textAlign: 'center', marginTop: 1 },
  guideName: { fontSize: 13, fontWeight: '700', marginBottom: 2 },
  guideDesc: { fontSize: 12, color: COLORS.textSecondary },
});
