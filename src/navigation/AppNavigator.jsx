import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';
import { Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';

import BirthChartScreen from '../screens/BirthChartScreen';
import HoroscopeScreen from '../screens/HoroscopeScreen';
import CompatibilityScreen from '../screens/CompatibilityScreen';
import MoonPhaseScreen from '../screens/MoonPhaseScreen';
import MoreScreen from '../screens/MoreScreen';
import TransitScreen from '../screens/TransitScreen';
import JournalScreen from '../screens/JournalScreen';
import NumerologyScreen from '../screens/NumerologyScreen';
import LunarCalendarScreen from '../screens/LunarCalendarScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();
const MoreStack = createNativeStackNavigator();

function MoreStackNavigator() {
  const { colors } = useTheme();
  return (
    <MoreStack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <MoreStack.Screen name="MoreHome" component={MoreScreen} />
      <MoreStack.Screen name="Transits" component={TransitScreen} />
      <MoreStack.Screen name="Journal" component={JournalScreen} />
      <MoreStack.Screen name="Numerology" component={NumerologyScreen} />
      <MoreStack.Screen name="LunarCalendar" component={LunarCalendarScreen} />
    </MoreStack.Navigator>
  );
}

function MainTabNavigator() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 65,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      }}
    >
      <Tab.Screen
        name="BirthChart"
        component={BirthChartScreen}
        options={{
          tabBarLabel: 'Birth Chart',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>🌟</Text>,
        }}
      />
      <Tab.Screen
        name="Horoscope"
        component={HoroscopeScreen}
        options={{
          tabBarLabel: 'Horoscope',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>☀️</Text>,
        }}
      />
      <Tab.Screen
        name="Compatibility"
        component={CompatibilityScreen}
        options={{
          tabBarLabel: 'Match',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>💫</Text>,
        }}
      />
      <Tab.Screen
        name="Moon"
        component={MoonPhaseScreen}
        options={{
          tabBarLabel: 'Moon',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>🌙</Text>,
        }}
      />
      <Tab.Screen
        name="More"
        component={MoreStackNavigator}
        options={{
          tabBarLabel: 'Explore',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>✨</Text>,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <MainTabNavigator />
    </NavigationContainer>
  );
}
