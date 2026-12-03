// Turns the text read from Audio Twin screenshots into form values.
// Works on either screen (the twin card or "How you're connected"), in any order.

import { SIGNS, LISTEN_TIMES, MONTHS, type Card, type Shared } from "./traits";

export type ScanResult = { twin: Partial<Card>; shared: Partial<Shared>; found: number };

const COUNTRY_ALIASES: Record<string, string> = {
  usa: "US", "u.s.": "US", "u.s.a.": "US", america: "US", "united states of america": "US",
  uk: "GB", "great britain": "GB", england: "GB", scotland: "GB", wales: "GB",
  "south korea": "KR", korea: "KR", russia: "RU", "czech republic": "CZ", turkey: "TR", "türkiye": "TR",
  uae: "AE", "the netherlands": "NL", holland: "NL", "ivory coast": "CI", vietnam: "VN",
};

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N} .]/gu, "").replace(/\s+/g, " ").trim();

function countryCode(name: string, countries: { code: string; name: string }[]): string | undefined {
  const n = norm(name);
  if (!n) return;
  if (COUNTRY_ALIASES[n]) return COUNTRY_ALIASES[n];
  return (
    countries.find((c) => norm(c.name) === n)?.code ??
    countries.find((c) => n.length > 3 && (norm(c.name).startsWith(n) || n.startsWith(norm(c.name))))?.code
  );
}

// OCR sometimes glues words ("twinis") or splits lines; work on a single-spaced copy too.
export function parseScan(rawText: string, countries: { code: string; name: string }[]): ScanResult {
  const text = rawText.replace(/[’‘]/g, "'");
  const flat = text.replace(/\s+/g, " ");
  const twin: Partial<Card> = {};
  const shared: Partial<Shared> = {};

  // --- Twin card ---
  const loc = text.match(/close\s*to\s*\n?([\s\S]*?)(?:\n\s*\n|\n\s*Age\b|Age\s+Star|$)/i);
  if (loc) {
    const place = loc[1].replace(/\s+/g, " ").trim();
    const parts = place.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length >= 2) {
      const code = countryCode(parts[parts.length - 1], countries);
      if (code) twin.country = code;
      twin.city = parts.slice(0, -1).join(", ");
    } else if (parts.length === 1) {
      const code = countryCode(parts[0], countries);
      if (code) twin.country = code; else twin.city = parts[0];
    }
  }

  const afterAge = flat.match(/\bAge\b[\s\S]{0,40}?\b(1[3-9]|[2-9]\d)\b/i);
  if (afterAge) twin.age = afterAge[1];

  const sign = SIGNS.find((s) => new RegExp(`\\b${s}\\b`, "i").test(flat));
  if (sign) twin.sign = sign;

  // Longest first so "Early morning" wins over "Morning".
  const listen = [...LISTEN_TIMES].sort((a, b) => b.length - a.length)
    .find((t) => new RegExp(`\\b${t.replace(" ", "\\s+")}\\b`, "i").test(flat));
  if (listen && /usually\s*listens/i.test(flat)) twin.listens = listen;

  const joined = flat.match(new RegExp(`\\b(${MONTHS.join("|")})\\s+(20\\d\\d|19\\d\\d)\\b`, "i"));
  if (joined && /joined/i.test(flat)) {
    twin.joinedMonth = MONTHS.find((m) => m.toLowerCase() === joined[1].toLowerCase());
    twin.joinedYear = joined[2];
  }

  // --- "How you're connected" ---
  const hop = flat.match(/hop\s*from\s+(.+?)\s+to\s+(.+?)\s+without/i);
  if (hop) {
    shared.artist1 = hop[1].trim();
    shared.artist2 = hop[2].trim();
  }
  const count = flat.match(/\b(\d{1,3})\s+of\s+your\s+top\s+artists/i);
  if (count) shared.artist_count = count[1];
  const genre = flat.match(/share\s+(.+?)\s+as\s+a\s+top\s+genre/i);
  if (genre) shared.genre = genre[1].trim();

  const found = Object.values(twin).filter(Boolean).length + Object.values(shared).filter(Boolean).length;
  return { twin, shared, found };
}
