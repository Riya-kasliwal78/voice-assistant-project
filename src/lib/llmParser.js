/**
 * LLM-powered parser for voice/text commands.
 * Uses OpenAI or Google Gemini when API keys are set.
 * Extracts intent (add/remove/search), item, and quantity.
 */

const OPENAI_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const HAS_OPENAI = OPENAI_KEY && OPENAI_KEY.length > 10;
const HAS_GEMINI = GEMINI_KEY && GEMINI_KEY.length > 10;
export const hasLLM = HAS_OPENAI || HAS_GEMINI;

const ITEMS_PREVIEW = 'milk, apple, banana, bread, cheese, eggs, chicken, rice, chocolate, ice cream, toothpaste, soap, juice, coffee, tea';

const SYSTEM_PROMPT = `You extract shopping list commands. Return ONLY valid JSON: {"action":"add"|"remove"|"search"|"list"|"none", "item":"<grocery item singular>", "quantity":<number>}
CRITICAL: Extract the NUMBER. "2 bananas" → quantity:2, item:"banana". "3 banana" → quantity:3, item:"banana". "five apples" → quantity:5, item:"apple".
Map plurals to singular: bananas→banana, apples→apple. Map related terms: milkshake→milk, chocolates→chocolate.
Valid items: ${ITEMS_PREVIEW}. Default quantity is 1 if no number given.`;

async function callOpenAI(text) {
  if (!HAS_OPENAI) return null;
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${OPENAI_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
      temperature: 0.1,
      max_tokens: 80,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() || null;
}

async function callGemini(text) {
  if (!HAS_GEMINI) return null;
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nUser: ${text}\n\nRespond with JSON only:` }] }],
          generationConfig: { temperature: 0.1, maxOutputTokens: 80 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

function parseLLMResponse(content) {
  if (!content) return null;
  try {
    const json = content.replace(/```json?\s*|\s*```/g, '').trim();
    const parsed = JSON.parse(json);
    const qty = Math.max(1, parseInt(parsed.quantity, 10) || 1);
    return {
      action: parsed.action || 'add',
      item: (parsed.item || '').trim().toLowerCase(),
      quantity: qty,
    };
  } catch {
    return null;
  }
}

export async function parseWithLLM(text) {
  const trimmed = text.trim();
  if (!trimmed || !hasLLM) return null;

  let content = null;
  content = await callOpenAI(trimmed);
  if (!content && HAS_GEMINI) content = await callGemini(trimmed);

  return parseLLMResponse(content);
}

/** Use LLM to suggest closest catalog item for unknown input (e.g. "milkshake" → "milk"). */
export async function suggestClosestItem(userInput, catalogItems) {
  if (!hasLLM || !userInput?.trim() || !catalogItems?.length) return null;
  const catalogStr = catalogItems.slice(0, 60).join(', ');
  const prompt = `User searched for "${userInput}". Pick the single closest grocery from: ${catalogStr}. Reply with ONLY that exact item name.`;
  let content = null;
  if (HAS_OPENAI) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.1,
          max_tokens: 20,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        content = data.choices?.[0]?.message?.content?.trim()?.toLowerCase();
      }
    } catch {}
  }
  if (!content && HAS_GEMINI) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 20 },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        content = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim()?.toLowerCase();
      }
    } catch {}
  }
  if (!content) return null;
  return catalogItems.find((i) => {
    const n = i.toLowerCase();
    return n === content || content.includes(n) || n.includes(content);
  }) || null;
}
