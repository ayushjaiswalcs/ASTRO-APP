import { useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

const STARS = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  x: Math.random() * width,
  y: Math.random() * height * 0.65,
  size: Math.random() * 3 + 1,
  delay: Math.random() * 2000,
}));

function Star({ x, y, size, delay }) {
  const opacity = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.2, duration: 1000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: y,
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: '#fff', opacity,
      }}
    />
  );
}

export default function LandingScreen({ navigation }) {
  const titleY = useRef(new Animated.Value(40)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const orbScale = useRef(new Animated.Value(0.8)).current;
  const orbOpacity = useRef(new Animated.Value(0)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const buttonY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      // Orb appears
      Animated.parallel([
        Animated.timing(orbOpacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.spring(orbScale, { toValue: 1, friction: 6, useNativeDriver: true }),
      ]),
      // Title slides in
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(titleY, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
      // Subtitle fades
      Animated.timing(subtitleOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      // Button appears
      Animated.parallel([
        Animated.timing(buttonOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(buttonY, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <LinearGradient colors={['#07060F', '#0f0520', '#1a0533', '#0f0520', '#07060F']} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#07060F" />

      {/* Twinkling stars */}
      {STARS.map((s) => (
        <Star key={s.id} x={s.x} y={s.y} size={s.size} delay={s.delay} />
      ))}

      {/* Celestial orb */}
      <Animated.View style={[styles.orbContainer, { opacity: orbOpacity, transform: [{ scale: orbScale }] }]}>
        <LinearGradient
          colors={['#C9A227', '#7B2FBE', '#1a0533']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.orb}
        >
          <Text style={styles.orbEmoji}>✦</Text>
        </LinearGradient>
        {/* Glow ring */}
        <View style={styles.glowRing} />
      </Animated.View>

      {/* Title */}
      <Animated.View style={{ opacity: titleOpacity, transform: [{ translateY: titleY }] }}>
        <Text style={styles.appName}>AstroApp</Text>
        <Text style={styles.tagline}>✦ &nbsp; Read the stars, know yourself &nbsp; ✦</Text>
      </Animated.View>

      {/* Features row */}
      <Animated.View style={[styles.featuresRow, { opacity: subtitleOpacity }]}>
        {['Birth Chart', 'Daily Horoscope', 'Moon Phases', 'Compatibility'].map((f) => (
          <View key={f} style={styles.featurePill}>
            <Text style={styles.featureText}>{f}</Text>
          </View>
        ))}
      </Animated.View>

      {/* Buttons */}
      <Animated.View style={[styles.buttonGroup, { opacity: buttonOpacity, transform: [{ translateY: buttonY }] }]}>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={['#C9A227', '#a07c1a']}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.primaryGradient}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.75}
        >
          <Text style={styles.secondaryButtonText}>I already have an account</Text>
        </TouchableOpacity>
      </Animated.View>

      <Text style={styles.footer}>🌙 Your cosmic journey begins here</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  orbContainer: {
    width: 160,
    height: 160,
    marginBottom: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orb: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbEmoji: {
    fontSize: 60,
    color: '#fff',
  },
  glowRing: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.3)',
  },
  appName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#E8C96D',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 10,
  },
  tagline: {
    fontSize: 13,
    color: '#8a7ab5',
    textAlign: 'center',
    letterSpacing: 1,
    marginBottom: 32,
  },
  featuresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 48,
  },
  featurePill: {
    backgroundColor: 'rgba(123, 47, 190, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(123, 47, 190, 0.4)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  featureText: {
    color: '#b89ee0',
    fontSize: 12,
    fontWeight: '500',
  },
  buttonGroup: {
    width: '100%',
    gap: 14,
  },
  primaryButton: {
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#C9A227',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  primaryGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#07060F',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201, 162, 39, 0.3)',
  },
  secondaryButtonText: {
    color: '#C9A227',
    fontSize: 15,
    fontWeight: '500',
  },
  footer: {
    position: 'absolute',
    bottom: 36,
    color: '#4a3d6b',
    fontSize: 13,
  },
});
