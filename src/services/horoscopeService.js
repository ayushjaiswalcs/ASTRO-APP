import { supabase } from '../config/supabase';

// Get today's horoscope for a zodiac sign
export async function getTodayHoroscope(zodiacSign) {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('horoscopes')
    .select('*')
    .eq('zodiac_sign', zodiacSign.toLowerCase())
    .eq('horoscope_date', today)
    .eq('period', 'daily')
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

// Get horoscopes for all signs (today)
export async function getAllHoroscopes() {
  const today = new Date().toISOString().split('T')[0];
  const { data, error } = await supabase
    .from('horoscopes')
    .select('*')
    .eq('horoscope_date', today)
    .eq('period', 'daily')
    .order('zodiac_sign');
  if (error) throw error;
  return data;
}

// Get horoscope history for a sign (last 7 days)
export async function getHoroscopeHistory(zodiacSign, days = 7) {
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);
  const { data, error } = await supabase
    .from('horoscopes')
    .select('*')
    .eq('zodiac_sign', zodiacSign.toLowerCase())
    .gte('horoscope_date', fromDate.toISOString().split('T')[0])
    .order('horoscope_date', { ascending: false });
  if (error) throw error;
  return data;
}
