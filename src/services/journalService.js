import { supabase } from '../config/supabase';

// ─── Journal Entries ─────────────────────────────────────

export async function saveJournalEntry(userId, { title, content, mood, moonPhase, moonSign }) {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase.from('journal_entries').insert({
    user_id: userId,
    title: title || '',
    content,
    mood,
    moon_phase: moonPhase || null,
    moon_sign: moonSign || null,
    entry_date: today,
  });
  if (error) throw error;
  return data;
}

export async function getJournalEntries(userId, limit = 30) {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('entry_date', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data || [];
}

export async function updateJournalEntry(entryId, userId, updates) {
  const { data, error } = await supabase
    .from('journal_entries')
    .update(updates)
    .eq('id', entryId)
    .eq('user_id', userId);
  if (error) throw error;
  return data;
}

export async function deleteJournalEntry(entryId, userId) {
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('id', entryId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ─── Favorites ────────────────────────────────────────────

export async function addFavorite(userId, { type, referenceId, title, content, sign }) {
  const { data, error } = await supabase.from('favorites').insert({
    user_id: userId,
    type,
    reference_id: referenceId || null,
    title,
    content,
    sign: sign || null,
  });
  if (error) throw error;
  return data;
}

export async function getFavorites(userId, type = null) {
  let query = supabase
    .from('favorites')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (type) query = query.eq('type', type);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function removeFavorite(favoriteId, userId) {
  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('id', favoriteId)
    .eq('user_id', userId);
  if (error) throw error;
}
