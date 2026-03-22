import { supabase } from '../config/supabase';

// Get user profile
export async function getProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
}

// Update user profile
export async function updateProfile(userId, updates) {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Save birth chart data
export async function saveBirthChart(userId, chartData) {
  const { data, error } = await supabase
    .from('birth_charts')
    .upsert({ user_id: userId, ...chartData })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Get user's birth chart
export async function getBirthChart(userId) {
  const { data, error } = await supabase
    .from('birth_charts')
    .select('*')
    .eq('user_id', userId)
    .single();
  if (error && error.code !== 'PGRST116') throw error; // ignore "not found"
  return data;
}
