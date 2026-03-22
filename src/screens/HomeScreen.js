import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  ActivityIndicator, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { getCurrentUser } from '../services/authService';
import { getProfile } from '../services/profileService';
import { getTodayHoroscope } from '../services/horoscopeService';

export default function HomeScreen({ navigation }) {
  const [profile, setProfile] = useState(null);
  const [horoscope, setHoroscope] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const user = await getCurrentUser();
      const profileData = await getProfile(user.id);
      setProfile(profileData);
      if (profileData?.sun_sign) {
        const horo = await getTodayHoroscope(profileData.sun_sign);
        setHoroscope(horo);
      }
    } catch (err) {
      console.error('HomeScreen error:', err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <LinearGradient colors={['#07060F', '#1a0533', '#07060F']} style={styles.center}>
        <ActivityIndicator size="large" color="#E8C96D" />
      </LinearGradient>
    );
  }

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <LinearGradient colors={['#07060F', '#1a0533', '#07060F']} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{profile?.full_name || 'Stargazer'} ✦</Text>
          <Text style={styles.date}>{today}</Text>
        </View>

        {/* Sign Badge */}
        {profile?.sun_sign && (
          <View style={styles.signBadge}>
            <Text style={styles.signText}>{profile.sun_sign.toUpperCase()}</Text>
            <Text style={styles.signSub}>Your Sun Sign</Text>
          </View>
        )}

        {/* Daily Horoscope Card */}
        {horoscope ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Today's Horoscope</Text>
            <Text style={styles.cardBody}>{horoscope.general}</Text>
            {horoscope.mood && (
              <View style={styles.row}>
                <Text style={styles.tag}>Mood: {horoscope.mood}</Text>
                <Text style={styles.tag}>Lucky #: {horoscope.lucky_number}</Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Daily Horoscope</Text>
            <Text style={styles.cardBody}>
              Set your birth date in Profile to get your personalized daily horoscope.
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
              <Text style={styles.ctaLink}>Set up Profile →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Explore</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Horoscope')}>
            <Text style={styles.actionIcon}>🌙</Text>
            <Text style={styles.actionLabel}>Horoscopes</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Readings')}>
            <Text style={styles.actionIcon}>📖</Text>
            <Text style={styles.actionLabel}>My Readings</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionCard} onPress={() => navigation.navigate('Profile')}>
            <Text style={styles.actionIcon}>✨</Text>
            <Text style={styles.actionLabel}>Birth Chart</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 30 },
  header: { marginBottom: 24 },
  greeting: { fontSize: 14, color: '#aaa' },
  name: { fontSize: 26, fontWeight: 'bold', color: '#E8C96D', marginTop: 2 },
  date: { fontSize: 13, color: '#666', marginTop: 4 },
  signBadge: {
    alignSelf: 'flex-start', backgroundColor: '#7B2FBE33',
    borderRadius: 20, paddingHorizontal: 16, paddingVertical: 8,
    borderWidth: 1, borderColor: '#7B2FBE', marginBottom: 20,
  },
  signText: { color: '#E8C96D', fontWeight: '700', fontSize: 13 },
  signSub: { color: '#aaa', fontSize: 11 },
  card: {
    backgroundColor: '#1a1a2e', borderRadius: 16,
    padding: 20, marginBottom: 24, borderWidth: 1, borderColor: '#2a2a4a',
  },
  cardTitle: { color: '#E8C96D', fontSize: 16, fontWeight: '600', marginBottom: 10 },
  cardBody: { color: '#ccc', fontSize: 14, lineHeight: 22 },
  row: { flexDirection: 'row', marginTop: 12, gap: 10 },
  tag: {
    backgroundColor: '#2a1a4e', color: '#bbb', fontSize: 12,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
  },
  ctaLink: { color: '#7B2FBE', fontSize: 14, fontWeight: '600', marginTop: 12 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 14 },
  actionsGrid: { flexDirection: 'row', gap: 12 },
  actionCard: {
    flex: 1, backgroundColor: '#1a1a2e', borderRadius: 14,
    padding: 18, alignItems: 'center', borderWidth: 1, borderColor: '#2a2a4a',
  },
  actionIcon: { fontSize: 28, marginBottom: 8 },
  actionLabel: { color: '#ccc', fontSize: 13, textAlign: 'center' },
});
