const ADD_PATTERNS = [
  /(?:add|put|include)\s+(?:a\s+)?(?:(\d+)\s+)?(.+?)(?:\s+to\s+(?:my\s+)?list)?$/i,
  /(?:i\s+(?:want|need|would\s+like)\s+to\s+)?(?:buy|get)\s+(?:a\s+)?(?:(\d+)\s+)?(.+?)(?:\s+please)?$/i,
  /(?:please\s+)?(?:add|get)\s+(?:me\s+)?(?:(\d+)\s+)?(.+)$/i,
  /(?:(\d+)\s+)?(.+?)(?:\s+to\s+(?:my\s+)?(?:shopping\s+)?list)/i,
];

const REMOVE_PATTERNS = [
  /(?:remove|delete|take\s+off|drop)\s+(?:the\s+)?(.+?)(?:\s+from\s+(?:my\s+)?list)?$/i,
  /(?:don'?t\s+need|cross\s+off)\s+(?:the\s+)?(.+)$/i,
  /(?:scratch|omit)\s+(.+)$/i,
];

const SEARCH_PATTERNS = [
  /(?:find|search|look\s+for)\s+(?:me\s+)?(.+?)(?:\s+under\s+[\$]?(\d+))?$/i,
  /(?:show\s+)?(.+?)\s+under\s+[\$]?(\d+)/i,
  /(?:organic|free\s+range)\s+(.+)/i,
];

/** Match "2 bananas", "3 banana", "5 apples" - number first, then item */
const NUMBER_FIRST_PATTERN = /^(\d+)\s+(.+)$/i;

/**
 * Regex-based parser. Returns raw extracted text - caller must match to database.
 */
export function parseVoiceCommand(text) {
  const trimmed = text.trim();
  if (!trimmed) return { action: 'unknown', rawItem: '', quantity: 1, raw: text };

  const numberFirst = trimmed.match(NUMBER_FIRST_PATTERN);
  if (numberFirst) {
    const qty = parseInt(numberFirst[1], 10);
    const rawItem = cleanItemName(numberFirst[2]);
    if (rawItem && qty >= 1 && qty <= 999) {
      return { action: 'add', rawItem, quantity: qty, raw: text };
    }
  }

  for (const pattern of ADD_PATTERNS) {
    const m = trimmed.match(pattern);
    if (m) {
      const qty = m[1] ? parseInt(m[1], 10) : 1;
      const rawItem = cleanItemName(m[2]);
      if (rawItem) return { action: 'add', rawItem, quantity: qty, raw: text };
    }
  }

  for (const pattern of REMOVE_PATTERNS) {
    const m = trimmed.match(pattern);
    if (m) {
      const rawItem = cleanItemName(m[1]);
      if (rawItem) return { action: 'remove', rawItem, raw: text };
    }
  }

  for (const pattern of SEARCH_PATTERNS) {
    const m = trimmed.match(pattern);
    if (m) {
      const rawItem = cleanItemName(m[1]);
      const maxPrice = m[2] ? parseInt(m[2], 10) : null;
      if (rawItem) return { action: 'search', rawItem, maxPrice, raw: text };
    }
  }

  if (/^(?:what'?s|show)\s+(?:on\s+)?(?:my\s+)?list$/i.test(trimmed)) {
    return { action: 'list', rawItem: '', raw: text };
  }

  const singleItem = /^([a-zA-Z\u0900-\u097F\s]+)$/.exec(trimmed);
  if (singleItem) {
    const raw = cleanItemName(singleItem[1]);
    if (raw && raw.length > 1 && !/^\d+$/.test(raw)) {
      return { action: 'add', rawItem: raw, quantity: 1, raw: text };
    }
  }

  return { action: 'unknown', rawItem: trimmed, raw: text };
}

function cleanItemName(str) {
  return str.replace(/\s+/g, ' ').trim().toLowerCase()
    .replace(/^(a|an|the)\s+/i, '')
    .replace(/\s+(please|thanks|thank you)$/i, '');
}
