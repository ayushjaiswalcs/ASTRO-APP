import { supabase } from '../config/supabase';

// Get all readings for a user
export async function getReadings(userId) {
  const { data, error } = await supabase
    .from('readings')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// Get favorite readings
export async function getFavoriteReadings(userId) {
  const { data, error } = await supabase
    .from('readings')
    .select('*')
    .eq('user_id', userId)
    .eq('is_favorite', true)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

// Save a new reading
export async function saveReading(userId, reading) {
  const { data, error } = await supabase
    .from('readings')
    .insert({ user_id: userId, ...reading })
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Toggle favorite on a reading
export async function toggleFavorite(readingId, isFavorite) {
  const { data, error } = await supabase
    .from('readings')
    .update({ is_favorite: isFavorite })
    .eq('id', readingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Update reading notes
export async function updateReadingNotes(readingId, notes) {
  const { data, error } = await supabase
    .from('readings')
    .update({ notes })
    .eq('id', readingId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// Delete a reading
export async function deleteReading(readingId) {
  const { error } = await supabase
    .from('readings')
    .delete()
    .eq('id', readingId);
  if (error) throw error;
}
