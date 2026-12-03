// The Audio Twin card fields. Each person fills these in twice:
// once from their card ("twin") and once about themselves ("me").

export const SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

// Verify against more cards — these are the options we've seen/expect.
export const LISTEN_TIMES = ["Early morning", "Morning", "Afternoon", "Evening", "Late night"];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const THIS_YEAR = 2026;
export const JOIN_YEARS = Array.from({ length: THIS_YEAR - 2008 + 1 }, (_, i) => String(THIS_YEAR - i));

// Country list built from the browser's own region names (ISO codes → English names).
export function countryOptions(): { code: string; name: string }[] {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  const out: { code: string; name: string }[] = [];
  for (let a = 65; a <= 90; a++)
    for (let b = 65; b <= 90; b++) {
      const code = String.fromCharCode(a, b);
      let name: string | undefined;
      try {
        name = names.of(code);
      } catch {
        continue;
      }
      if (name && name !== code && !/unknown|pseudo/i.test(name)) out.push({ code, name });
    }
  return out.sort((x, y) => x.name.localeCompare(y.name));
}

export type Card = {
  country: string; // ISO code
  city: string;
  age: string;
  sign: string;
  listens: string;
  joinedMonth: string;
  joinedYear: string;
};

export const emptyCard = (): Card => ({
  country: "", city: "", age: "", sign: "", listens: "", joinedMonth: "", joinedYear: "",
});

// What's stored in the database (joined collapses to "September 2023").
export function toStored(c: Card) {
  return {
    country: c.country,
    city: c.city.trim(),
    age: c.age,
    sign: c.sign,
    listens: c.listens,
    joined: `${c.joinedMonth} ${c.joinedYear}`.trim(),
  };
}

export function fromStored(s: Record<string, string> | null | undefined): Card {
  if (!s) return emptyCard();
  const [joinedMonth = "", joinedYear = ""] = (s.joined ?? "").split(" ");
  return {
    country: s.country ?? "", city: s.city ?? "", age: s.age ?? "", sign: s.sign ?? "",
    listens: s.listens ?? "", joinedMonth, joinedYear,
  };
}

// The "How you're connected" screen — identical for both twins.
export type Shared = { artist1: string; artist2: string; artist_count: string; genre: string };
export const emptyShared = (): Shared => ({ artist1: "", artist2: "", artist_count: "", genre: "" });
export function sharedFromStored(s: Partial<Shared> | null | undefined): Shared {
  return { ...emptyShared(), ...(s ?? {}) };
}
