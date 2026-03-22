import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, StatusBar, Modal, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, CARD_STYLE } from '../theme';
import { saveJournalEntry, getJournalEntries, deleteJournalEntry } from '../services/journalService';
import { getJournalReflection } from '../services/claudeApi';
import useAstroStore from '../store/useAstroStore';

const MOODS = [
  { key: 'great',       label: 'Great',       emoji: '✨', color: '#C9A227' },
  { key: 'good',        label: 'Good',        emoji: '😊', color: '#50C878' },
  { key: 'neutral',     label: 'Neutral',     emoji: '😌', color: '#9589BB' },
  { key: 'low',         label: 'Low',         emoji: '😔', color: '#60A8D8' },
  { key: 'challenging', label: 'Challenging', emoji: '⚡', color: '#E06040' },
];

export default function JournalScreen() {
  const [entries, setEntries] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [mood, setMood] = useState(null);
  const [reflection, setReflection] = useState('');
  const [saving, setSaving] = useState(false);
  const [reflLoading, setReflLoading] = useState(false);

  const { currentUser, moonData, journalEntries, setJournalEntries, addJournalEntry } = useAstroStore();

  useEffect(() => {
    if (currentUser) loadEntries();
  }, [currentUser]);

  async function loadEntries() {
    try {
      const data = await getJournalEntries(currentUser.id);
      setJournalEntries(data);
      setEntries(data);
    } catch {
      setEntries(journalEntries);
    }
  }

  function openNew() {
    setTitle('');
    setContent('');
    setMood(null);
    setReflection('');
    setModalVisible(true);
  }

  async function handleSave() {
    if (!content.trim()) {
      Alert.alert('Write something first', 'Your journal entry cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const entry = {
        title: title.trim() || `Entry — ${new Date().toLocaleDateString()}`,
        content: content.trim(),
        mood: mood?.key || 'neutral',
        moonPhase: moonData?.phase_name || null,
        moonSign: moonData?.moon_sign || null,
      };

      if (currentUser) {
        await saveJournalEntry(currentUser.id, entry);
        await loadEntries();
      } else {
        const localEntry = { ...entry, id: Date.now().toString(), entry_date: new Date().toISOString().slice(0, 10) };
        addJournalEntry(localEntry);
        setEntries((prev) => [localEntry, ...prev]);
      }
      setModalVisible(false);
    } catch (err) {
      Alert.alert('Error', 'Could not save entry. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleGetReflection() {
    if (!content.trim()) return;
    setReflLoading(true);
    try {
      const text = await getJournalReflection(
        mood?.label || 'neutral',
        moonData?.phase_name || 'Waxing Moon',
        moonData?.moon_sign || 'Cancer',
        content
      );
      setReflection(text);
    } catch {
      setReflection('The cosmos is listening. Your journey continues to unfold beautifully.');
    } finally {
      setReflLoading(false);
    }
  }

  async function handleDelete(entry) {
    Alert.alert('Delete Entry', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            if (currentUser) await deleteJournalEntry(entry.id, currentUser.id);
            setEntries((prev) => prev.filter((e) => e.id !== entry.id));
          } catch {
            Alert.alert('Error', 'Could not delete entry.');
          }
        },
      },
    ]);
  }

  function getMoodData(key) {
    return MOODS.find((m) => m.key === key) || MOODS[2];
  }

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
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.header}>📓 Astro Journal</Text>
            <Text style={styles.dateText}>{today}</Text>
          </View>
          <TouchableOpacity style={styles.newBtn} onPress={openNew} activeOpacity={0.8}>
            <Text style={styles.newBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        {/* Moon context */}
        {moonData && (
          <View style={styles.moonContext}>
            <Text style={styles.moonContextText}>
              🌙 {moonData.phase_name || 'Waxing Moon'} in {moonData.moon_sign || 'Cancer'}
            </Text>
          </View>
        )}

        {/* Entries */}
        {entries.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📓</Text>
            <Text style={styles.emptyTitle}>Your cosmic diary awaits</Text>
            <Text style={styles.emptyBody}>
              Write your first entry and get a personalized astrological reflection from Celeste.
            </Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openNew} activeOpacity={0.8}>
              <Text style={styles.emptyBtnText}>Write First Entry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          entries.map((entry) => {
            const moodData = getMoodData(entry.mood);
            return (
              <View key={entry.id} style={[CARD_STYLE, styles.entryCard]}>
                <View style={styles.entryHeader}>
                  <View style={styles.entryMeta}>
                    <Text style={[styles.moodEmoji]}>{moodData.emoji}</Text>
                    <View style={{ marginLeft: 10 }}>
                      <Text style={styles.entryTitle}>{entry.title}</Text>
                      <Text style={styles.entryDate}>{entry.entry_date}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => handleDelete(entry)} style={styles.deleteBtn}>
                    <Text style={styles.deleteText}>✕</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.entryContent} numberOfLines={4}>{entry.content}</Text>
                {entry.moon_phase && (
                  <Text style={styles.entryMoon}>
                    🌙 {entry.moon_phase}{entry.moon_sign ? ` in ${entry.moon_sign}` : ''}
                  </Text>
                )}
              </View>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* New Entry Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <KeyboardAvoidingView
          style={styles.modalContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <SafeAreaView style={styles.modalSafe} edges={['top']}>
            <View style={styles.modalHeader}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCancel}>Cancel</Text>
              </TouchableOpacity>
              <Text style={styles.modalTitle}>New Entry</Text>
              <TouchableOpacity onPress={handleSave} disabled={saving}>
                <Text style={[styles.modalSave, saving && { opacity: 0.5 }]}>
                  {saving ? 'Saving...' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {/* Title */}
              <TextInput
                style={styles.titleInput}
                placeholder="Title (optional)"
                placeholderTextColor={COLORS.textSecondary}
                value={title}
                onChangeText={setTitle}
              />

              {/* Mood Selector */}
              <Text style={styles.moodLabel}>How are you feeling?</Text>
              <View style={styles.moodRow}>
                {MOODS.map((m) => (
                  <TouchableOpacity
                    key={m.key}
                    style={[
                      styles.moodChip,
                      { borderColor: m.color },
                      mood?.key === m.key && { backgroundColor: m.color + '30' },
                    ]}
                    onPress={() => setMood(m)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.moodChipEmoji}>{m.emoji}</Text>
                    <Text style={[styles.moodChipLabel, { color: m.color }]}>{m.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Content */}
              <TextInput
                style={styles.contentInput}
                placeholder="What's on your mind? How does the cosmic energy feel today?"
                placeholderTextColor={COLORS.textSecondary}
                value={content}
                onChangeText={setContent}
                multiline
                textAlignVertical="top"
              />

              {/* Get Reflection */}
              {content.length > 20 && (
                <TouchableOpacity
                  style={styles.reflectionBtn}
                  onPress={handleGetReflection}
                  disabled={reflLoading}
                  activeOpacity={0.8}
                >
                  <Text style={styles.reflectionBtnText}>
                    {reflLoading ? '🔮 Celeste is reflecting...' : '🔮 Get Cosmic Reflection'}
                  </Text>
                </TouchableOpacity>
              )}

              {reflection ? (
                <View style={styles.reflectionCard}>
                  <Text style={styles.reflectionTitle}>✨ Celeste's Reflection</Text>
                  <Text style={styles.reflectionBody}>{reflection}</Text>
                </View>
              ) : null}

              <View style={{ height: 60 }} />
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 8, marginBottom: 4 },
  header: { fontSize: 28, fontWeight: '800', color: COLORS.textPrimary },
  dateText: { fontSize: 13, color: COLORS.gold, fontWeight: '600', marginTop: 4 },
  newBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 4,
  },
  newBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  moonContext: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  moonContextText: { fontSize: 13, color: COLORS.textSecondary },
  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 24 },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center', marginBottom: 10 },
  emptyBody: { fontSize: 15, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  emptyBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 24 },
  emptyBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  entryCard: {},
  entryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  entryMeta: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  moodEmoji: { fontSize: 28 },
  entryTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  entryDate: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  deleteBtn: { padding: 4 },
  deleteText: { fontSize: 16, color: COLORS.textSecondary },
  entryContent: { fontSize: 14, lineHeight: 22, color: COLORS.textSecondary },
  entryMoon: { fontSize: 12, color: COLORS.primary, marginTop: 8 },
  // Modal
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalSafe: { flex: 1 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  modalCancel: { fontSize: 16, color: COLORS.textSecondary },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  modalSave: { fontSize: 16, color: COLORS.gold, fontWeight: '700' },
  modalScroll: { flex: 1, paddingHorizontal: 16 },
  titleInput: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: COLORS.border, marginBottom: 20 },
  moodLabel: { fontSize: 13, color: COLORS.textSecondary, fontWeight: '600', marginBottom: 12 },
  moodRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  moodChip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7 },
  moodChipEmoji: { fontSize: 16, marginRight: 6 },
  moodChipLabel: { fontSize: 13, fontWeight: '600' },
  contentInput: { fontSize: 16, color: COLORS.textPrimary, lineHeight: 26, minHeight: 180, marginBottom: 16, paddingTop: 4 },
  reflectionBtn: { backgroundColor: COLORS.primary + '30', borderRadius: 14, borderWidth: 1, borderColor: COLORS.primary, padding: 14, alignItems: 'center', marginBottom: 16 },
  reflectionBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  reflectionCard: { backgroundColor: COLORS.card, borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, padding: 16, marginBottom: 16 },
  reflectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.gold, marginBottom: 10 },
  reflectionBody: { fontSize: 14, lineHeight: 22, color: COLORS.textPrimary },
});
