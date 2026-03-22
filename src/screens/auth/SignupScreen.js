import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { signUp } from '../../services/authService';
import { supabase } from '../../config/supabase';

WebBrowser.maybeCompleteAuthSession();

export default function SignupScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [msLoading, setMsLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  async function handleSignup() {
    if (!fullName || !email || !password || !confirmPassword) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const data = await signUp({ email: email.trim(), password, fullName });
      if (data?.session) {
        // logged in automatically — onAuthStateChange handles navigation
      } else {
        Alert.alert(
          'Check Your Email ✉️',
          'We sent a verification link to your inbox. Verify then sign in.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (err) {
      Alert.alert('Signup Failed', err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleMicrosoftLogin() {
    setMsLoading(true);
    try {
      const redirectUrl = Linking.createURL('/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'azure',
        options: { redirectTo: redirectUrl, skipBrowserRedirect: true },
      });
      if (error) throw error;
      if (data?.url) {
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);
        if (result.type === 'success' && result.url) {
          const { error: sessionError } = await supabase.auth.exchangeCodeForSession(result.url);
          if (sessionError) throw sessionError;
        }
      }
    } catch (err) {
      Alert.alert('Microsoft Signup Failed', err.message || 'Something went wrong.');
    } finally {
      setMsLoading(false);
    }
  }

  return (
    <LinearGradient colors={['#07060F', '#120828', '#07060F']} style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Header */}
          <View style={styles.headerArea}>
            <Text style={styles.logo}>🌙</Text>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Join thousands on their cosmic journey</Text>
          </View>

          {/* Microsoft Button — prominent at top */}
          <TouchableOpacity
            style={styles.msBtn}
            onPress={handleMicrosoftLogin}
            disabled={loading || msLoading}
            activeOpacity={0.85}
          >
            {msLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Text style={styles.msIcon}>⊞</Text>
                <Text style={styles.msBtnText}>Sign up with Microsoft</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or sign up with email</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>👤</Text>
              <TextInput
                style={styles.input}
                placeholder="Your name"
                placeholderTextColor="#555"
                value={fullName}
                onChangeText={setFullName}
              />
            </View>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>✉️</Text>
              <TextInput
                style={styles.input}
                placeholder="you@example.com"
                placeholderTextColor="#555"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Min. 6 characters"
                placeholderTextColor="#555"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={styles.eyeIcon}>{showPass ? '👁️' : '👁️‍🗨️'}</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm Password</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.inputIcon}>🔒</Text>
              <TextInput
                style={styles.input}
                placeholder="Repeat password"
                placeholderTextColor="#555"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showPass}
              />
            </View>

            <TouchableOpacity
              style={styles.signUpBtn}
              onPress={handleSignup}
              disabled={loading || msLoading}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#C9A227', '#a07c1a']}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.signUpGradient}
              >
                {loading
                  ? <ActivityIndicator color="#07060F" />
                  : <Text style={styles.signUpText}>Create Account</Text>}
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 60, paddingBottom: 40 },
  headerArea: { alignItems: 'center', marginBottom: 28 },
  logo: { fontSize: 44, marginBottom: 12 },
  title: { fontSize: 30, fontWeight: '800', color: '#fff', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#7a6a9a', textAlign: 'center' },
  msBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#1a1530', borderRadius: 14, paddingVertical: 15,
    borderWidth: 1, borderColor: '#2a2040', gap: 10, marginBottom: 20,
  },
  msIcon: { fontSize: 20, color: '#00a4ef' },
  msBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#1e1a30' },
  dividerText: { color: '#444', fontSize: 12, marginHorizontal: 12 },
  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 24,
    marginBottom: 24,
  },
  label: { color: '#9a8abf', fontSize: 13, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0e0a1f',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#2a2040',
    marginBottom: 16,
    paddingHorizontal: 14,
  },
  inputIcon: { fontSize: 16, marginRight: 10 },
  input: { flex: 1, color: '#fff', fontSize: 15, paddingVertical: 14 },
  eyeBtn: { padding: 4 },
  eyeIcon: { fontSize: 16 },
  signUpBtn: { borderRadius: 14, overflow: 'hidden', marginTop: 4 },
  signUpGradient: { paddingVertical: 16, alignItems: 'center' },
  signUpText: { color: '#07060F', fontSize: 16, fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  footerText: { color: '#666', fontSize: 14 },
  footerLink: { color: '#C9A227', fontSize: 14, fontWeight: '700' },
});
