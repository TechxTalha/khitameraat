import rawCities from '../data/punjabCities.json';

export interface PunjabCityOption {
  name: string;
  district: string;
  priority: boolean;
  aliases: string[];
}

export interface PunjabCitySearchResult {
  cities: PunjabCityOption[];
  isFuzzySuggestion: boolean;
}

interface RawCityEntry {
  name: string;
  district: string;
  priority?: boolean;
  aliases?: string[];
}

function normalizeQuery(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function collapsePunctuation(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const PRIORITY_CITIES: PunjabCityOption[] = [];
const OTHER_CITIES: PunjabCityOption[] = [];

for (const entry of rawCities as RawCityEntry[]) {
  const normalized: PunjabCityOption = {
    name: entry.name.trim(),
    district: entry.district.trim(),
    priority: Boolean(entry.priority),
    aliases: (entry.aliases ?? []).map((alias) => normalizeQuery(alias)),
  };
  if (normalized.priority) {
    PRIORITY_CITIES.push(normalized);
  } else {
    OTHER_CITIES.push(normalized);
  }
}

OTHER_CITIES.sort((a, b) => a.name.localeCompare(b.name));

/** Canonical list of Punjab cities & towns (plus twin-city Islamabad), major hubs first then alphabetical. */
export const PUNJAB_CITIES: readonly PunjabCityOption[] = [
  ...PRIORITY_CITIES,
  ...OTHER_CITIES,
];

const EXACT_NAME_MAP = new Map<string, PunjabCityOption>();
const COLLAPSED_NAME_MAP = new Map<string, PunjabCityOption>();

for (const city of PUNJAB_CITIES) {
  EXACT_NAME_MAP.set(normalizeQuery(city.name), city);
  COLLAPSED_NAME_MAP.set(collapsePunctuation(city.name), city);
}

/**
 * Matches only an exact canonical city spelling (case-insensitive) from the Punjab list
 * so user typos or partial substrings are never silently stored as new city names.
 */
export function findExactPunjabCity(rawInput: string): PunjabCityOption | null {
  const normalized = normalizeQuery(rawInput);
  if (!normalized) return null;
  return EXACT_NAME_MAP.get(normalized) ?? COLLAPSED_NAME_MAP.get(collapsePunctuation(normalized)) ?? null;
}

/** Bounded Damerau-Levenshtein distance for catching common city spelling typos cleanly. */
function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function scoreMatch(city: PunjabCityOption, q: string, collapsedQ: string): number {
  const lowerName = city.name.toLowerCase();
  const collapsedName = collapsePunctuation(city.name);

  if (lowerName === q || collapsedName === collapsedQ) return 100;
  if (city.aliases.some((alias) => alias === q || collapsePunctuation(alias) === collapsedQ)) return 90;
  if (lowerName.startsWith(q) || (collapsedQ.length >= 2 && collapsedName.startsWith(collapsedQ))) return 80;
  if (lowerName.split(/[\s-]+/).some((word) => word.startsWith(q))) return 70;
  if (city.aliases.some((alias) => alias.startsWith(q) || collapsePunctuation(alias).startsWith(collapsedQ))) {
    return 60;
  }
  if (lowerName.includes(q) || (collapsedQ.length >= 3 && collapsedName.includes(collapsedQ))) return 50;
  if (city.aliases.some((alias) => alias.includes(q))) return 40;
  if (city.district.toLowerCase().includes(q)) return 25;
  return 0;
}

/** Filters and ranks Punjab cities & districts for the searchable consultation dropdown, with typo suggestions. */
export function searchPunjabCities(rawQuery: string): PunjabCitySearchResult {
  const q = normalizeQuery(rawQuery);
  if (!q) {
    return { cities: [...PUNJAB_CITIES], isFuzzySuggestion: false };
  }

  const collapsedQ = collapsePunctuation(q);
  const scored: Array<{ city: PunjabCityOption; score: number; index: number }> = [];

  for (let i = 0; i < PUNJAB_CITIES.length; i++) {
    const city = PUNJAB_CITIES[i];
    const score = scoreMatch(city, q, collapsedQ);
    if (score > 0) {
      scored.push({ city, score, index: i });
    }
  }

  if (scored.length > 0) {
    scored.sort((a, b) => b.score - a.score || a.index - b.index);
    return {
      cities: scored.map((item) => item.city),
      isFuzzySuggestion: false,
    };
  }

  if (collapsedQ.length < 3) {
    return { cities: [], isFuzzySuggestion: false };
  }

  const maxDist = collapsedQ.length <= 4 ? 1 : 2;
  const fuzzy: Array<{ city: PunjabCityOption; dist: number; index: number }> = [];

  for (let i = 0; i < PUNJAB_CITIES.length; i++) {
    const city = PUNJAB_CITIES[i];
    let bestDist = damerauLevenshtein(collapsedQ, collapsePunctuation(city.name));
    for (const alias of city.aliases) {
      const d = damerauLevenshtein(collapsedQ, collapsePunctuation(alias));
      if (d < bestDist) bestDist = d;
    }
    if (bestDist <= maxDist) {
      fuzzy.push({ city, dist: bestDist, index: i });
    }
  }

  fuzzy.sort((a, b) => a.dist - b.dist || a.index - b.index);
  return {
    cities: fuzzy.slice(0, 8).map((item) => item.city),
    isFuzzySuggestion: fuzzy.length > 0,
  };
}
