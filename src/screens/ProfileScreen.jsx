import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  ScrollView, Alert, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { signOut } from '../services/authService';
import useAstroStore from '../store/useAstroStore';

export default function ProfileScreen() {
  const { isDark, toggleTheme, colors } = useTheme();
  const { currentUser } = useAstroStore();
  const [notifications, setNotifications] = useState(true);
  const [dailyReminder, setDailyReminder] = useState(true);

  const userName = currentUser?.user_metadata?.full_name
    || currentUser?.email?.split('@')[0]
    || 'Cosmic Explorer';
  const userEmail = currentUser?.email || 'guest@astroapp.com';
  const initial = userName.charAt(0).toUpperCase();

  const s = makeStyles(colors);

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          try { await signOut(); } catch (err) { Alert.alert('Error', err.message); }
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={[s.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        <Text style={s.header}>Profile</Text>

        {/* Avatar Card */}
        <LinearGradient
          colors={isDark ? ['#1a0533', '#2d1060'] : ['#EDE8FF', '#D8CCFF']}
          style={s.avatarCard}
        >
          <View style={s.avatar}>
            <Text style={s.avatarText}>{initial}</Text>
          </View>
          <Text style={s.userName}>{userName}</Text>
          <Text style={s.userEmail}>{userEmail}</Text>
          <View style={s.memberBadge}>
            <Text style={s.memberText}>✦ Cosmic Member</Text>
          </View>
        </LinearGradient>

        {/* Stats */}
        <View style={s.statsRow}>
          {[
            { label: 'Readings', value: '12', icon: '📖' },
            { label: 'Journal', value: '5', icon: '📝' },
            { label: 'Days', value: '7', icon: '🌙' },
          ].map((stat) => (
            <View key={stat.label} style={s.statCard}>
              <Text style={s.statIcon}>{stat.icon}</Text>
              <Text style={s.statValue}>{stat.value}</Text>
              <Text style={s.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Appearance */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>APPEARANCE</Text>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Text style={s.settingIcon}>{isDark ? '🌙' : '☀️'}</Text>
              <View>
                <Text style={s.settingText}>{isDark ? 'Dark Mode' : 'Light Mode'}</Text>
                <Text style={s.settingHint}>Tap to switch theme</Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#ddd', true: '#7B2FBE' }}
              thumbColor={isDark ? '#C9A227' : '#7B2FBE'}
            />
          </View>
        </View>

        {/* Notifications */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>NOTIFICATIONS</Text>
          <View style={s.settingRow}>
            <View style={s.settingLeft}>
              <Text style={s.settingIcon}>🔔</Text>
              <Text style={s.settingText}>Push Notifications</Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: '#ddd', true: '#7B2FBE' }}
              thumbColor={notifications ? '#C9A227' : '#888'}
            />
          </View>
          <View style={[s.settingRow, { borderBottomWidth: 0 }]}>
            <View style={s.settingLeft}>
              <Text style={s.settingIcon}>⏰</Text>
              <Text style={s.settingText}>Daily Reminder</Text>
            </View>
            <Switch
              value={dailyReminder}
              onValueChange={setDailyReminder}
              trackColor={{ false: '#ddd', true: '#7B2FBE' }}
              thumbColor={dailyReminder ? '#C9A227' : '#888'}
            />
          </View>
        </View>

        {/* Account */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>ACCOUNT</Text>
          {[
            { icon: '🌟', label: 'Edit Birth Chart' },
            { icon: '🔐', label: 'Change Password' },
            { icon: '📊', label: 'Reading History' },
            { icon: '❤️', label: 'Saved Readings' },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[s.menuRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              activeOpacity={0.7}
            >
              <View style={s.settingLeft}>
                <Text style={s.settingIcon}>{item.icon}</Text>
                <Text style={s.settingText}>{item.label}</Text>
              </View>
              <Text style={s.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* App */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>APP</Text>
          {[
            { icon: '⭐', label: 'Rate AstroApp' },
            { icon: '📨', label: 'Send Feedback' },
            { icon: '📜', label: 'Privacy Policy' },
          ].map((item, i, arr) => (
            <TouchableOpacity
              key={item.label}
              style={[s.menuRow, i === arr.length - 1 && { borderBottomWidth: 0 }]}
              activeOpacity={0.7}
            >
              <View style={s.settingLeft}>
                <Text style={s.settingIcon}>{item.icon}</Text>
                <Text style={s.settingText}>{item.label}</Text>
              </View>
              <Text style={s.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={s.signOutBtn} onPress={handleSignOut} activeOpacity={0.8}>
          <Text style={s.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={s.version}>AstroApp v1.0.0 · Made with ✦</Text>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(colors) {
  return StyleSheet.create({
    safe: { flex: 1 },
    scroll: { flex: 1 },
    content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 32 },
    header: { fontSize: 28, fontWeight: '800', color: colors.textPrimary, marginBottom: 20, marginTop: 8 },
    avatarCard: { borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16 },
    avatar: {
      width: 80, height: 80, borderRadius: 40,
      backgroundColor: colors.gold, alignItems: 'center',
      justifyContent: 'center', marginBottom: 12,
    },
    avatarText: { fontSize: 34, fontWeight: '800', color: '#07060F' },
    userName: { fontSize: 22, fontWeight: '700', color: colors.textPrimary, marginBottom: 4 },
    userEmail: { fontSize: 14, color: colors.textSecondary, marginBottom: 12 },
    memberBadge: {
      backgroundColor: 'rgba(201,162,39,0.15)', borderRadius: 20,
      paddingHorizontal: 16, paddingVertical: 6,
      borderWidth: 1, borderColor: 'rgba(201,162,39,0.3)',
    },
    memberText: { color: colors.gold, fontSize: 13, fontWeight: '600' },
    statsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    statCard: {
      flex: 1, backgroundColor: colors.card, borderRadius: 16,
      borderWidth: 1, borderColor: colors.border, padding: 16, alignItems: 'center',
    },
    statIcon: { fontSize: 22, marginBottom: 6 },
    statValue: { fontSize: 22, fontWeight: '800', color: colors.gold, marginBottom: 2 },
    statLabel: { fontSize: 12, color: colors.textSecondary },
    section: {
      backgroundColor: colors.card, borderRadius: 16,
      borderWidth: 1, borderColor: colors.border, marginBottom: 16, overflow: 'hidden',
    },
    sectionTitle: {
      color: colors.gold, fontSize: 11, fontWeight: '700', letterSpacing: 1.5,
      paddingHorizontal: 16, paddingVertical: 12,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    settingRow: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 16, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    menuRow: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      paddingHorizontal: 16, paddingVertical: 14,
      borderBottomWidth: 1, borderBottomColor: colors.border,
    },
    settingLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    settingIcon: { fontSize: 18 },
    settingText: { color: colors.textPrimary, fontSize: 15 },
    settingHint: { color: colors.textSecondary, fontSize: 12, marginTop: 1 },
    chevron: { color: colors.textSecondary, fontSize: 22 },
    signOutBtn: {
      backgroundColor: 'rgba(220,50,50,0.1)', borderRadius: 16,
      borderWidth: 1, borderColor: 'rgba(220,50,50,0.25)',
      paddingVertical: 16, alignItems: 'center', marginBottom: 16,
    },
    signOutText: { color: '#ff6b6b', fontSize: 16, fontWeight: '700' },
    version: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', opacity: 0.5 },
  });
}
