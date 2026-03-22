// ─── AI API Service (OpenAI) ──────────────────────────────────
// Model: gpt-4o-mini
// ⚠️ In production, route these calls through your backend!

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_KEY;

const AI_MODEL = 'gpt-4o-mini';
const MAX_TOKENS = 600;

const CELESTE_SYSTEM_PROMPT =
  'You are Celeste, a wise, warm, deeply knowledgeable astrologer. ' +
  'Give insightful, personalized readings. Never be vague or generic. ' +
  'Write in flowing paragraphs.';

function isConfigured() {
  return OPENAI_API_KEY && OPENAI_API_KEY !== 'YOUR_API_KEY';
}

async function callClaude(userPrompt, systemPrompt = CELESTE_SYSTEM_PROMPT) {
  if (!isConfigured()) {
    console.warn('AI API not configured, returning fallback');
    return null;
  }

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI API error ${res.status}: ${text}`);
    }

    const data = await res.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (err) {
    console.warn('AI API call failed:', err.message);
    return null;
  }
}

// ─── Natal chart reading ──────────────────────────────────
export async function getNatalChartReading(planets, ascendant) {
  const planetSummary = planets
    .map((p) => `${p.name} in ${p.sign} (${p.signDegree.toFixed(1)}°${p.retrograde ? ' Rx' : ''})`)
    .join(', ');

  const prompt =
    `Here is a natal chart:\n` +
    `Ascendant: ${ascendant.sign}\n` +
    `Planets: ${planetSummary}\n\n` +
    `Write a personalized 200-word natal chart reading covering personality, emotions, ` +
    `strengths, and life purpose. Be specific to these exact chart placements, never generic.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackNatalReading(planets, ascendant);
}

// ─── Daily horoscope ──────────────────────────────────────
export async function getDailyHoroscope(signName, dateStr) {
  const prompt =
    `Today is ${dateStr}. Write a 200-word daily horoscope for ${signName}. ` +
    `Cover: daily energy & mood, love & relationships, career & finances, ` +
    `and end with one specific cosmic action tip for today. Be vivid and specific.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackHoroscope(signName);
}

// ─── Compatibility reading ────────────────────────────────
export async function getCompatibilityReading(signA, signB) {
  const prompt =
    `Write a 250-word compatibility reading for ${signA} and ${signB}. ` +
    `Cover: what draws them together, their greatest strength as a pair, ` +
    `their main challenge, and an overall cosmic verdict. ` +
    `Also provide a compatibility score from 1 to 10 at the very end on its own line ` +
    `in this exact format: SCORE: X/10`;

  const reading = await callClaude(prompt);
  if (reading) {
    const scoreMatch = reading.match(/SCORE:\s*(\d+)\s*\/\s*10/i);
    const score = scoreMatch ? parseInt(scoreMatch[1], 10) : 7;
    const text = reading.replace(/SCORE:\s*\d+\s*\/\s*10/i, '').trim();
    return { text, score };
  }
  return getFallbackCompatibility(signA, signB);
}

// ─── Lunar guidance ───────────────────────────────────────
export async function getLunarGuidance(phaseName, moonSign, illumination) {
  const prompt =
    `The Moon is currently in its ${phaseName} phase at ${Math.round(illumination * 100)}% illumination, ` +
    `transiting through ${moonSign}. Write a 150-word reading on: ` +
    `the current energy, what to focus on, and suggest a simple ritual for this phase.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackLunarGuidance(phaseName, moonSign);
}

// ─── Weekly/Monthly horoscope ────────────────────────────
export async function getWeeklyHoroscope(signName, weekStart) {
  const prompt =
    `Write a 250-word weekly horoscope for ${signName} for the week starting ${weekStart}. ` +
    `Cover: overall energy for the week, love & relationships, career & finances, ` +
    `key dates to watch, and end with one power affirmation for the week.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackHoroscope(signName);
}

export async function getMonthlyHoroscope(signName, monthName) {
  const prompt =
    `Write a 300-word monthly horoscope for ${signName} for ${monthName}. ` +
    `Cover: the month's overarching theme, key planetary influences, ` +
    `love, career, finances, health, and end with one monthly intention to set.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackHoroscope(signName);
}

// ─── Transit interpretation ───────────────────────────────
export async function getTransitInterpretation(planet, sign, isRetrograde) {
  const rx = isRetrograde ? ' (Retrograde)' : '';
  const prompt =
    `${planet} is currently transiting ${sign}${rx}. ` +
    `Write a 120-word interpretation of this transit: what collective energy it brings, ` +
    `how it affects daily life, and one practical tip for working with this energy. ` +
    `${isRetrograde ? 'Include specific retrograde guidance.' : ''}`;

  const reading = await callClaude(prompt);
  return reading || getFallbackTransit(planet, sign, isRetrograde);
}

// ─── Numerology reading ───────────────────────────────────
export async function getNumerologyReading(lifePathNumber, destinyNumber, name) {
  const prompt =
    `Create a 200-word numerology reading for someone named ${name} ` +
    `with Life Path Number ${lifePathNumber} and Destiny Number ${destinyNumber}. ` +
    `Cover: core personality traits of the Life Path, the soul's purpose from the Destiny Number, ` +
    `how these two numbers interact, and one piece of guidance for their life journey. ` +
    `Be specific and insightful, not generic.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackNumerology(lifePathNumber, destinyNumber);
}

// ─── Journal reflection ───────────────────────────────────
export async function getJournalReflection(mood, moonPhase, moonSign, entryContent) {
  const prompt =
    `A person feeling "${mood}" during a ${moonPhase} Moon in ${moonSign} wrote this journal entry:\n` +
    `"${entryContent.slice(0, 300)}"\n\n` +
    `Write a 100-word astrological reflection on their experience: ` +
    `how the current lunar energy connects to their feelings, ` +
    `and one supportive cosmic insight. Be warm and personal.`;

  const reading = await callClaude(prompt);
  return reading || 'The stars witness your journey. Every feeling under this moon is valid and meaningful.';
}

// ─── Retrograde survival guide ────────────────────────────
export async function getRetrogradeGuide(planet, startDate, endDate) {
  const prompt =
    `${planet} is retrograde from ${startDate} to ${endDate}. ` +
    `Write a 150-word survival guide for this retrograde period. ` +
    `Cover: what areas of life are affected, 3 things to avoid, ` +
    `3 things to embrace, and how to use this energy wisely.`;

  const reading = await callClaude(prompt);
  return reading || getFallbackRetrograde(planet);
}

// ─── Fallback readings ───────────────────────────────────
function getFallbackNatalReading(planets, ascendant) {
  const sun = planets.find((p) => p.name === 'Sun');
  const moon = planets.find((p) => p.name === 'Moon');
  return (
    `With your Sun in ${sun?.sign || 'Aries'} and Moon in ${moon?.sign || 'Gemini'}, ` +
    `you embody a fascinating blend of ${sun?.sign || 'Aries'} boldness and ` +
    `${moon?.sign || 'Gemini'} emotional adaptability. Your ${ascendant.sign} rising ` +
    `gives you a distinctive presence that others notice immediately. ` +
    `You are naturally drawn to leadership and creative expression, with an innate ` +
    `ability to communicate your ideas with passion and clarity. Your emotional world ` +
    `is rich and complex — you feel deeply but also possess the intellectual agility ` +
    `to process and articulate those feelings. Your greatest strength lies in your ` +
    `ability to inspire others while maintaining your own authentic vision. ` +
    `Life purpose calls you toward endeavors where you can combine your natural ` +
    `courage with your emotional intelligence, creating something truly meaningful ` +
    `that touches the hearts and minds of those around you.`
  );
}

function getFallbackHoroscope(signName) {
  return (
    `Today brings a powerful wave of energy for ${signName}. The cosmic alignments suggest ` +
    `a day of important revelations and meaningful connections. In matters of the heart, ` +
    `vulnerability becomes your greatest strength — open up to someone you trust. ` +
    `Career-wise, a creative solution to a lingering problem finally clicks into place. ` +
    `Financially, it's a good day for planning rather than spending. ` +
    `Your cosmic action tip: Take 10 minutes tonight to write down three things ` +
    `you're grateful for. The universe rewards those who acknowledge its gifts. ` +
    `Overall, lean into your natural ${signName} energy and trust your instincts today.`
  );
}

function getFallbackCompatibility(signA, signB) {
  return {
    text:
      `${signA} and ${signB} create a fascinating cosmic pairing. What draws them together ` +
      `is an irresistible blend of complementary energies — where one leads, the other ` +
      `provides the perfect counterbalance. Their greatest strength as a pair lies in ` +
      `their ability to grow together, each pushing the other toward their highest ` +
      `potential. The main challenge they face is navigating their different communication ` +
      `styles — patience and active listening will be key. Overall, this is a pairing ` +
      `with tremendous potential for deep, lasting connection when both partners commit ` +
      `to understanding and honoring each other's unique cosmic blueprint.`,
    score: 7,
  };
}

function getFallbackTransit(planet, sign, isRetrograde) {
  const rx = isRetrograde ? ' Retrograde' : '';
  return (
    `${planet}${rx} in ${sign} brings a powerful shift in collective energy. ` +
    `This transit invites us to examine the themes ruled by ${planet} — ` +
    `especially as they manifest through the lens of ${sign}. ` +
    `Use this time to work with rather than against the prevailing cosmic current. ` +
    `Pay attention to how this energy shows up in your daily life and relationships.`
  );
}

function getFallbackNumerology(lifePath, destiny) {
  return (
    `Your Life Path ${lifePath} reveals a soul with a distinctive purpose and innate gifts ` +
    `that set you apart from the crowd. This number shapes your fundamental approach to life ` +
    `and the lessons you've come here to master. Your Destiny Number ${destiny} illuminates ` +
    `the path your soul is meant to walk — the unique contribution you're here to make. ` +
    `Together, these numbers create a powerful blueprint for living authentically. ` +
    `Trust the numbers — they are the universe's way of mapping your cosmic DNA.`
  );
}

function getFallbackRetrograde(planet) {
  return (
    `During this ${planet} Retrograde, the cosmos asks you to slow down and look inward. ` +
    `Avoid: making major decisions, starting new projects, or forcing outcomes. ` +
    `Embrace: reflection, revision, reconnection, and inner work. ` +
    `This is a powerful time for reviewing, reassessing, and realigning with your true path. ` +
    `Trust that the universe is recalibrating things for your highest good.`
  );
}

function getFallbackLunarGuidance(phaseName, moonSign) {
  return (
    `The ${phaseName} Moon in ${moonSign} creates a powerful time for reflection and intention. ` +
    `This lunar energy invites you to slow down and listen to your inner wisdom. ` +
    `Focus on nurturing your emotional well-being and tending to relationships that ` +
    `matter most. A simple ritual for this phase: light a candle, place your hands ` +
    `over your heart, and speak three intentions aloud. Let the moonlight — whether ` +
    `visible or hidden — carry your wishes into the cosmic stream.`
  );
}
