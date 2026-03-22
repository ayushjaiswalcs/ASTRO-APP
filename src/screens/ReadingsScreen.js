import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Alert, Modal, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getCurrentUser } from '../services/authService';
import { getReadings, saveReading, toggleFavorite, deleteReading } from '../services/readingsService';

const READING_TYPES = ['natal', 'transit', 'tarot', 'compatibility', 'numerology'];

export default function ReadingsScreen() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [newReading, setNewReading] = useState({ title: '', content: '', reading_type: 'natal' });

  useEffect(() => {
    loadReadings();
  }, []);

  async function loadReadings() {
    try {
      const user = await getCurrentUser();
      setUserId(user.id);
      const data = await getReadings(user.id);
      setReadings(data || []);
    } catch (err) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    if (!newReading.title || !newReading.content) {
      Alert.alert('Error', 'Title and content are required.');
      return;
    }
    try {
      const saved = await saveReading(userId, newReading);
      setReadings(prev => [saved, ...prev]);
      setModalVisible(false);
      setNewReading({ title: '', content: '', reading_type: 'natal' });
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }

  async function handleToggleFavorite(reading) {
    try {
      const updated = await toggleFavorite(reading.id, !reading.is_favorite);
      setReadings(prev => prev.map(r => r.id === reading.id ? updated : r));
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  }

  async function handleDelete(id) {
    Alert.alert('Delete Reading', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await deleteReading(id);
            setReadings(prev => prev.filter(r => r.id !== id));
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  }

  if (loading) {
    return (
      <LinearGradient colors={['#07060F', '#1a0533', '#07060F']} style={styles.center}>
        <ActivityIndicator size="large" color="#E8C96D" />
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#07060F', '#1a0533', '#07060F']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>My Readings</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
            <Text style={styles.addBtnText}>+ New</Text>
          </TouchableOpacity>
        </View>

        {readings.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📖</Text>
            <Text style={styles.emptyText}>No saved readings yet.</Text>
            <Text style={styles.emptyHint}>Tap "+ New" to save your first reading.</Text>
          </View>
        ) : (
          readings.map(reading => (
            <View key={reading.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.typeBadge}>
                  <Text style={styles.typeText}>{reading.reading_type}</Text>
                </View>
                <TouchableOpacity onPress={() => handleToggleFavorite(reading)}>
                  <Text style={styles.star}>{reading.is_favorite ? '⭐' : '☆'}</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.cardTitle}>{reading.title}</Text>
              <Text style={styles.cardBody} numberOfLines={3}>{reading.content}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardDate}>
                  {new Date(reading.created_at).toLocaleDateString()}
                </Text>
                <TouchableOpacity onPress={() => handleDelete(reading.id)}>
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* New Reading Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>New Reading</Text>
            <TextInput
              style={styles.input}
              placeholder="Title"
              placeholderTextColor="#555"
              value={newReading.title}
              onChangeText={v => setNewReading(r => ({ ...r, title: v }))}
            />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeRow}>
              {READING_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeChip, newReading.reading_type === type && styles.typeChipActive]}
                  onPress={() => setNewReading(r => ({ ...r, reading_type: type }))}
                >
                  <Text style={[styles.typeChipText, newReading.reading_type === type && styles.typeChipTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Reading content..."
              placeholderTextColor="#555"
              value={newReading.content}
              onChangeText={v => setNewReading(r => ({ ...r, content: v }))}
              multiline
              numberOfLines={5}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#E8C96D' },
  addBtn: { backgroundColor: '#7B2FBE', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontWeight: '600' },
  empty: { alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { color: '#aaa', fontSize: 16 },
  emptyHint: { color: '#666', fontSize: 13, marginTop: 6 },
  card: {
    backgroundColor: '#1a1a2e', borderRadius: 14,
    padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#2a2a4a',
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  typeBadge: { backgroundColor: '#2a1a4e', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  typeText: { color: '#7B2FBE', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  star: { fontSize: 18 },
  cardTitle: { color: '#fff', fontSize: 16, fontWeight: '600', marginBottom: 6 },
  cardBody: { color: '#aaa', fontSize: 13, lineHeight: 19 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  cardDate: { color: '#555', fontSize: 12 },
  deleteText: { color: '#ff4444', fontSize: 12 },
  overlay: { flex: 1, backgroundColor: '#000000aa', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#12122a', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 },
  modalTitle: { color: '#E8C96D', fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
  input: {
    backgroundColor: '#1a1a2e', color: '#fff', borderRadius: 10,
    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12,
    borderWidth: 1, borderColor: '#333', fontSize: 14,
  },
  textarea: { height: 110, textAlignVertical: 'top' },
  typeRow: { marginBottom: 12 },
  typeChip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8,
    borderWidth: 1, borderColor: '#333', marginRight: 8, backgroundColor: '#1a1a2e',
  },
  typeChipActive: { borderColor: '#7B2FBE', backgroundColor: '#2a1a4e' },
  typeChipText: { color: '#aaa', fontSize: 12 },
  typeChipTextActive: { color: '#E8C96D' },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  modalBtn: { flex: 1, borderRadius: 10, paddingVertical: 13, alignItems: 'center' },
  cancelBtn: { backgroundColor: '#2a2a4a' },
  saveBtn: { backgroundColor: '#7B2FBE' },
  cancelText: { color: '#aaa', fontWeight: '600' },
  saveBtnText: { color: '#fff', fontWeight: '600' },
});
