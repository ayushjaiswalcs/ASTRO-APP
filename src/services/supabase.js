import { createClient } from '@supabase/supabase-js';

// ⚠️ Replace with your Supabase project URL and anon key
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── Auth helpers ───────────────────────────────────────────
export async function signUp(email, password, username) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  if (data.user) {
    await supabase.from('profiles').insert({
      id: data.user.id,
      username: username || email.split('@')[0],
    });
  }
  return data;
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

// ─── Birth chart persistence ────────────────────────────────
export async function saveBirthChart(userId, chartInfo) {
  const { data, error } = await supabase.from('birth_charts').upsert({
    user_id: userId,
    name: chartInfo.name,
    birth_date: chartInfo.birthDate,
    birth_time: chartInfo.birthTime,
    birth_city: chartInfo.birthCity,
    latitude: chartInfo.latitude,
    longitude: chartInfo.longitude,
    chart_data: chartInfo.chartData,
  });
  if (error) throw error;
  return data;
}

export async function getUserCharts(userId) {
  const { data, error } = await supabase
    .from('birth_charts')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

// ─── Reading persistence / caching ──────────────────────────
export async function saveReading(userId, type, sign, content) {
  const { data, error } = await supabase.from('saved_readings').insert({
    user_id: userId,
    type,
    sign,
    content,
  });
  if (error) throw error;
  return data;
}

export async function getCachedReading(userId, type, sign) {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('saved_readings')
    .select('*')
    .eq('user_id', userId)
    .eq('type', type)
    .eq('sign', sign)
    .gte('created_at', today + 'T00:00:00')
    .lte('created_at', today + 'T23:59:59')
    .order('created_at', { ascending: false })
    .limit(1);
  if (error) return null;
  return data && data.length > 0 ? data[0] : null;
}

/*
─── SUPABASE SQL SCHEMA ─── Run these in the Supabase SQL Editor:

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  username TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Birth Charts
CREATE TABLE birth_charts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  name TEXT,
  birth_date DATE,
  birth_time TIME,
  birth_city TEXT,
  latitude FLOAT,
  longitude FLOAT,
  chart_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE birth_charts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own charts" ON birth_charts FOR ALL USING (auth.uid() = user_id);

-- Saved Readings
CREATE TABLE saved_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id),
  type TEXT,
  sign TEXT,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE saved_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can CRUD own readings" ON saved_readings FOR ALL USING (auth.uid() = user_id);
*/
