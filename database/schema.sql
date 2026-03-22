-- =============================================
-- ASTRO APP - SUPABASE DATABASE SCHEMA
-- Run this in: Supabase Dashboard → SQL Editor
-- =============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================
-- 1. PROFILES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- =============================================
-- 2. BIRTH CHARTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.birth_charts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT,
  birth_date DATE,
  birth_time TIME,
  birth_city TEXT,
  latitude FLOAT,
  longitude FLOAT,
  chart_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.birth_charts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own charts"
ON public.birth_charts FOR ALL
USING (auth.uid() = user_id);

-- =============================================
-- 3. SAVED READINGS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.saved_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT,
  sign TEXT,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.saved_readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own readings"
ON public.saved_readings FOR ALL
USING (auth.uid() = user_id);

-- =============================================
-- 4. HOROSCOPES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.horoscopes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  zodiac_sign TEXT NOT NULL,
  horoscope_date DATE NOT NULL,
  period TEXT NOT NULL DEFAULT 'daily',  -- 'daily', 'weekly', 'monthly'
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (zodiac_sign, horoscope_date, period)
);

ALTER TABLE public.horoscopes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read horoscopes"
ON public.horoscopes FOR SELECT
USING (true);

-- =============================================
-- 5. JOURNAL ENTRIES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.journal_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  content TEXT,
  mood TEXT,                -- 'great', 'good', 'neutral', 'low', 'challenging'
  moon_phase TEXT,          -- current moon phase when entry was written
  moon_sign TEXT,           -- current moon sign when entry was written
  entry_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own journal"
ON public.journal_entries FOR ALL
USING (auth.uid() = user_id);

-- =============================================
-- 6. FAVORITES TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,       -- 'reading', 'chart', 'horoscope'
  reference_id UUID,        -- optional: id of reading/chart being favorited
  title TEXT,
  content TEXT,
  sign TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own favorites"
ON public.favorites FOR ALL
USING (auth.uid() = user_id);

-- =============================================
-- 7. TRANSIT ALERTS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS public.transit_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  planet TEXT NOT NULL,
  transit_sign TEXT NOT NULL,
  alert_date DATE NOT NULL DEFAULT CURRENT_DATE,
  interpretation TEXT,
  is_retrograde BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.transit_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD own transit alerts"
ON public.transit_alerts FOR ALL
USING (auth.uid() = user_id);
