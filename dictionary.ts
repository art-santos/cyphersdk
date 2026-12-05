import { Database } from "bun:sqlite";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeHebrew, normalizeGreek, normalizeLatin } from "./scripts/download-dicts.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEFAULT_DB_PATH = join(__dirname, "data", "lexicon.db");

export interface LexiconEntry {
  readonly id: number;
  readonly strong_number: string | null;
  readonly language: "hebrew" | "greek" | "latin" | "aramaic";
  readonly source: "strongs" | "middle-liddell" | "lewis" | "jastrow";
  readonly period: string | null;
  readonly authors: string | null;
  readonly lemma: string;
  readonly lemma_normalized: string;
  readonly transliteration: string | null;
  readonly pronunciation: string | null;
  readonly part_of_speech: string | null;
  readonly definition: string;
  readonly kjv_translations: readonly string[];
  readonly root: string | null;
  readonly gematria_value: number | null;
}

export interface SearchOptions {
  readonly language?: "hebrew" | "greek" | "latin" | "aramaic";
  readonly source?: "strongs" | "middle-liddell" | "lewis" | "jastrow" | "all";
  readonly era?: "classical" | "biblical" | "talmudic" | "all";
  readonly limit?: number;
  readonly offset?: number;
}

export interface LetterSearchOptions {
  /** Logical first letter (reading start: Right for Hebrew/Aramaic, Left for Greek/Latin). */
  readonly startsWith?: string;
  /** Alias for startsWith */
  readonly firstLetter?: string;
  /** Explicit rightmost letter in visual display */
  readonly rightLetter?: string;

  /** Logical last letter (reading end: Left for Hebrew/Aramaic, Right for Greek/Latin). */
  readonly endsWith?: string;
  /** Alias for endsWith */
  readonly lastLetter?: string;
  /** Explicit leftmost letter in visual display */
  readonly leftLetter?: string;

  /** Letters that must appear anywhere in the word */
  readonly contains?: string | readonly string[];
  /** Letters that must NOT appear anywhere in the word */
  readonly notContains?: string | readonly string[];

  /** Wildcard pattern using * (any sequence) and ? (single char), e.g. "α*ω" or "א*ם" */
  readonly pattern?: string;

  /** Exact character count of normalized lemma */
  readonly length?: number;
  readonly minLength?: number;
  readonly maxLength?: number;

  /** Filter by language: "hebrew" | "greek" | "latin" | "aramaic" */
  readonly language?: "hebrew" | "greek" | "latin" | "aramaic";
  /** Filter by source/era */
  readonly source?: "strongs" | "middle-liddell" | "lewis" | "jastrow" | "all";
  readonly era?: "classical" | "biblical" | "talmudic" | "all";
  readonly limit?: number;
  readonly offset?: number;
}

export interface ResolvedLetter {
  readonly language: "hebrew" | "greek" | "latin" | "aramaic";
  readonly name: string;
  readonly symbols: readonly string[];
}

const GREEK_NAMES_TO_CHAR: Record<string, string> = {
  alpha: "α",
  beta: "β",
  gamma: "γ",
  delta: "δ",
  epsilon: "ε",
  digamma: "ϝ",
  stigma: "ϛ",
  zeta: "ζ",
  eta: "η",
  theta: "θ",
  iota: "ι",
  kappa: "κ",
  lambda: "λ",
  mu: "μ",
  nu: "ν",
  xi: "ξ",
  omicron: "ο",
  pi: "π",
  koppa: "ϟ",
  rho: "ρ",
  sigma: "σ",
  tau: "τ",
  upsilon: "υ",
  phi: "φ",
  chi: "χ",
  psi: "ψ",
  omega: "ω",
  sampi: "ϡ"
};

const HEBREW_NAMES_TO_SYMBOLS: Record<string, { name: string; symbols: string[] }> = {
  aleph: { name: "aleph", symbols: ["א"] },
  bet: { name: "bet", symbols: ["ב"] },
  gimel: { name: "gimel", symbols: ["ג"] },
  dalet: { name: "dalet", symbols: ["ד"] },
  he: { name: "he", symbols: ["ה"] },
  vav: { name: "vav", symbols: ["ו"] },
  zayin: { name: "zayin", symbols: ["ז"] },
  het: { name: "het", symbols: ["ח"] },
  tet: { name: "tet", symbols: ["ט"] },
  yod: { name: "yod", symbols: ["י"] },
  kaf: { name: "kaf", symbols: ["כ", "ך"] },
  lamed: { name: "lamed", symbols: ["ל"] },
  mem: { name: "mem", symbols: ["מ", "ם"] },
  nun: { name: "nun", symbols: ["נ", "ן"] },
  samekh: { name: "samekh", symbols: ["ס"] },
  ayin: { name: "ayin", symbols: ["ע"] },
  pe: { name: "pe", symbols: ["פ", "ף"] },
  tsade: { name: "tsade", symbols: ["צ", "ץ"] },
  qof: { name: "qof", symbols: ["ק"] },
  resh: { name: "resh", symbols: ["ר"] },
  shin: { name: "shin", symbols: ["ש"] },
  tav: { name: "tav", symbols: ["ת"] },
  finalkaf: { name: "finalKaf", symbols: ["ך", "כ"] },
  finalmem: { name: "finalMem", symbols: ["ם", "מ"] },
  finalnun: { name: "finalNun", symbols: ["ן", "נ"] },
  finalpe: { name: "finalPe", symbols: ["ף", "פ"] },
  finaltsade: { name: "finalTsade", symbols: ["ץ", "צ"] }
};

const HEBREW_CHAR_INFO: Record<string, { name: string; symbols: string[] }> = {
  "א": { name: "aleph", symbols: ["א"] },
  "ב": { name: "bet", symbols: ["ב"] },
  "ג": { name: "gimel", symbols: ["ג"] },
  "ד": { name: "dalet", symbols: ["ד"] },
  "ה": { name: "he", symbols: ["ה"] },
  "ו": { name: "vav", symbols: ["ו"] },
  "ז": { name: "zayin", symbols: ["ז"] },
  "ח": { name: "het", symbols: ["ח"] },
  "ט": { name: "tet", symbols: ["ט"] },
  "י": { name: "yod", symbols: ["י"] },
  "כ": { name: "kaf", symbols: ["כ", "ך"] },
  "ך": { name: "finalKaf", symbols: ["ך", "כ"] },
  "ל": { name: "lamed", symbols: ["ל"] },
  "מ": { name: "mem", symbols: ["מ", "ם"] },
  "ם": { name: "finalMem", symbols: ["ם", "מ"] },
  "נ": { name: "nun", symbols: ["נ", "ן"] },
  "ן": { name: "finalNun", symbols: ["ן", "נ"] },
  "ס": { name: "samekh", symbols: ["ס"] },
  "ע": { name: "ayin", symbols: ["ע"] },
  "פ": { name: "pe", symbols: ["פ", "ף"] },
  "ף": { name: "finalPe", symbols: ["ף", "פ"] },
  "צ": { name: "tsade", symbols: ["צ", "ץ"] },
  "ץ": { name: "finalTsade", symbols: ["ץ", "צ"] },
  "ק": { name: "qof", symbols: ["ק"] },
  "ר": { name: "resh", symbols: ["ר"] },
  "ש": { name: "shin", symbols: ["ש"] },
  "ת": { name: "tav", symbols: ["ת"] }
};

const GREEK_CHAR_INFO: Record<string, { name: string; symbols: string[] }> = {
  "α": { name: "alpha", symbols: ["α"] },
  "β": { name: "beta", symbols: ["β"] },
  "γ": { name: "gamma", symbols: ["γ"] },
  "δ": { name: "delta", symbols: ["δ"] },
  "ε": { name: "epsilon", symbols: ["ε"] },
  "ϝ": { name: "digamma", symbols: ["ϝ"] },
  "ϛ": { name: "stigma", symbols: ["ϛ"] },
  "ζ": { name: "zeta", symbols: ["ζ"] },
  "η": { name: "eta", symbols: ["η"] },
  "θ": { name: "theta", symbols: ["θ"] },
  "ι": { name: "iota", symbols: ["ι"] },
  "κ": { name: "kappa", symbols: ["κ"] },
  "λ": { name: "lambda", symbols: ["λ"] },
  "μ": { name: "mu", symbols: ["μ"] },
  "ν": { name: "nu", symbols: ["ν"] },
  "ξ": { name: "xi", symbols: ["ξ"] },
  "ο": { name: "omicron", symbols: ["ο"] },
  "π": { name: "pi", symbols: ["π"] },
  "ϟ": { name: "koppa", symbols: ["ϟ"] },
  "ρ": { name: "rho", symbols: ["ρ"] },
  "σ": { name: "sigma", symbols: ["σ"] },
  "ς": { name: "sigma", symbols: ["σ"] },
  "τ": { name: "tau", symbols: ["τ"] },
  "υ": { name: "upsilon", symbols: ["υ"] },
  "φ": { name: "phi", symbols: ["φ"] },
  "χ": { name: "chi", symbols: ["χ"] },
  "ψ": { name: "psi", symbols: ["ψ"] },
  "ω": { name: "omega", symbols: ["ω"] },
  "ϡ": { name: "sampi", symbols: ["ϡ"] }
};

/**
 * Resolve a letter name or character into normalized symbols.
 */
export function resolveLetter(
  nameOrChar: string,
  preferredLang?: "hebrew" | "greek" | "latin" | "aramaic"
): ResolvedLetter | null {
  const clean = nameOrChar.trim().toLowerCase().replace(/[\s_-]+/g, "");
  if (!clean) return null;

  // 1. Check direct Greek character
  const normGreekChar = normalizeGreek(clean);
  if (normGreekChar.length === 1 && GREEK_CHAR_INFO[normGreekChar]) {
    const info = GREEK_CHAR_INFO[normGreekChar];
    return { language: "greek", name: info.name, symbols: info.symbols };
  }

  // 2. Check direct Hebrew/Aramaic character
  const normHebrewChar = normalizeHebrew(clean);
  if (normHebrewChar.length === 1 && HEBREW_CHAR_INFO[normHebrewChar]) {
    const info = HEBREW_CHAR_INFO[normHebrewChar];
    const lang = preferredLang === "aramaic" ? "aramaic" : "hebrew";
    return { language: lang, name: info.name, symbols: info.symbols };
  }

  // 3. Check direct Latin character
  if (/^[a-z]$/.test(clean)) {
    return { language: "latin", name: clean, symbols: [clean] };
  }

  // 4. Check names with preferred language first
  if (preferredLang === "greek" && GREEK_NAMES_TO_CHAR[clean]) {
    const sym = GREEK_NAMES_TO_CHAR[clean];
    return { language: "greek", name: clean, symbols: [sym] };
  }

  if ((preferredLang === "hebrew" || preferredLang === "aramaic") && HEBREW_NAMES_TO_SYMBOLS[clean]) {
    const h = HEBREW_NAMES_TO_SYMBOLS[clean];
    const lang = preferredLang === "aramaic" ? "aramaic" : "hebrew";
    return { language: lang, name: h.name, symbols: h.symbols };
  }

  // 5. Check all Greek names
  if (GREEK_NAMES_TO_CHAR[clean]) {
    const sym = GREEK_NAMES_TO_CHAR[clean];
    return { language: "greek", name: clean, symbols: [sym] };
  }

  // 6. Check all Hebrew names
  if (HEBREW_NAMES_TO_SYMBOLS[clean]) {
    const h = HEBREW_NAMES_TO_SYMBOLS[clean];
    return { language: "hebrew", name: h.name, symbols: h.symbols };
  }

  return null;
}

interface RawDbRow {
  id: number;
  strong_number: string | null;
  language: string;
  source: string;
  period: string | null;
  authors: string | null;
  lemma: string;
  lemma_normalized: string;
  transliteration: string | null;
  transliteration_normalized: string | null;
  pronunciation: string | null;
  part_of_speech: string | null;
  definition: string;
  kjv_translations: string | null;
  root: string | null;
  gematria_value: number | null;
}

function mapRow(row: RawDbRow): LexiconEntry {
  let translations: string[] = [];
  if (row.kjv_translations) {
    try {
      translations = JSON.parse(row.kjv_translations);
    } catch {
      translations = [];
    }
  }

  return {
    id: row.id,
    strong_number: row.strong_number,
    language: row.language as "hebrew" | "greek" | "latin" | "aramaic",
    source: (row.source || "strongs") as "strongs" | "middle-liddell" | "lewis" | "jastrow",
    period: row.period,
    authors: row.authors,
    lemma: row.lemma,
    lemma_normalized: row.lemma_normalized,
    transliteration: row.transliteration,
    pronunciation: row.pronunciation,
    part_of_speech: row.part_of_speech,
    definition: row.definition,
    kjv_translations: translations,
    root: row.root,
    gematria_value: row.gematria_value
  };
}

export class Lexicon {
  private db: Database;

  constructor(dbPath: string = process.env.LEXICON_DB_PATH || DEFAULT_DB_PATH) {
    if (!existsSync(dbPath)) {
      throw new Error(
        `Lexicon database not found at ${dbPath}. Please run: bun run download-dicts`
      );
    }
    this.db = new Database(dbPath, { readonly: true });
  }

  public close(): void {
    this.db.close();
  }

  public findByStrong(strong: string): LexiconEntry | null {
    const clean = strong.trim().toUpperCase();
    const query = this.db.prepare("SELECT * FROM entries WHERE UPPER(strong_number) = $strong LIMIT 1");
    const row = query.get({ $strong: clean }) as RawDbRow | null;
    return row ? mapRow(row) : null;
  }

  public lookupWord(
    word: string,
    language?: "hebrew" | "greek" | "latin" | "aramaic",
    options: { source?: "strongs" | "middle-liddell" | "lewis" | "jastrow" | "all"; era?: "classical" | "biblical" | "talmudic" | "all" } = {}
  ): LexiconEntry[] {
    const trimmed = word.trim();
    if (!trimmed) return [];

    const normHebrew = normalizeHebrew(trimmed);
    const normGreek = normalizeGreek(trimmed);
    const normLatin = normalizeLatin(trimmed);
    const normTranslit = trimmed
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

    let sql = `
      SELECT * FROM entries
      WHERE (
        lemma = $exact
        OR lemma_normalized = $normHebrew
        OR lemma_normalized = $normGreek
        OR lemma_normalized = $normLatin
        OR transliteration_normalized = $normTranslit
      )
    `;
    const params: Record<string, string> = {
      $exact: trimmed,
      $normHebrew: normHebrew,
      $normGreek: normGreek,
      $normLatin: normLatin,
      $normTranslit: normTranslit
    };

    if (language) {
      sql += " AND language = $lang";
      params.$lang = language;
    }

    if (options.era === "classical") {
      sql += " AND source IN ('middle-liddell', 'lewis')";
    } else if (options.era === "biblical") {
      sql += " AND source = 'strongs'";
    } else if (options.era === "talmudic") {
      sql += " AND source = 'jastrow'";
    } else if (options.source && options.source !== "all") {
      sql += " AND source = $source";
      params.$source = options.source;
    }

    sql += " ORDER BY id ASC LIMIT 25";

    const query = this.db.prepare(sql);
    const rows = query.all(params) as RawDbRow[];
    return rows.map(mapRow);
  }

  public searchMeaning(queryText: string, options: SearchOptions = {}): LexiconEntry[] {
    const trimmed = queryText.trim();
    if (!trimmed) return [];

    const limit = options.limit ?? 20;
    const offset = options.offset ?? 0;
    const sanitized = trimmed.replace(/"/g, '""');

    try {
      let sql = `
        SELECT e.* FROM entries_fts fts
        JOIN entries e ON fts.rowid = e.id
        WHERE entries_fts MATCH $query
      `;
      const params: Record<string, string | number> = {
        $query: `"${sanitized}"`,
        $limit: limit,
        $offset: offset
      };

      if (options.language) {
        sql += " AND e.language = $lang";
        params.$lang = options.language;
      }

      if (options.era === "classical") {
        sql += " AND e.source IN ('middle-liddell', 'lewis')";
      } else if (options.era === "biblical") {
        sql += " AND e.source = 'strongs'";
      } else if (options.era === "talmudic") {
        sql += " AND e.source = 'jastrow'";
      } else if (options.source && options.source !== "all") {
        sql += " AND e.source = $source";
        params.$source = options.source;
      }

      sql += " ORDER BY rank LIMIT $limit OFFSET $offset";

      const query = this.db.prepare(sql);
      const rows = query.all(params) as RawDbRow[];
      return rows.map(mapRow);
    } catch {
      let fallbackSql = `
        SELECT * FROM entries
        WHERE (definition LIKE $like OR kjv_translations LIKE $like)
      `;
      const fallbackParams: Record<string, string | number> = {
        $like: `%${trimmed}%`,
        $limit: limit,
        $offset: offset
      };

      if (options.language) {
        fallbackSql += " AND language = $lang";
        fallbackParams.$lang = options.language;
      }

      if (options.era === "classical") {
        fallbackSql += " AND source IN ('middle-liddell', 'lewis')";
      } else if (options.era === "biblical") {
        fallbackSql += " AND source = 'strongs'";
      } else if (options.era === "talmudic") {
        fallbackSql += " AND source = 'jastrow'";
      } else if (options.source && options.source !== "all") {
        fallbackSql += " AND source = $source";
        fallbackParams.$source = options.source;
      }

      fallbackSql += " ORDER BY id ASC LIMIT $limit OFFSET $offset";

      const query = this.db.prepare(fallbackSql);
      const rows = query.all(fallbackParams) as RawDbRow[];
      return rows.map(mapRow);
    }
  }

  public findWordsByValue(
    value: number,
    language?: "hebrew" | "greek" | "latin" | "aramaic",
    limit = 25
  ): LexiconEntry[] {
    if (!Number.isInteger(value) || value <= 0) return [];

    let sql = "SELECT * FROM entries WHERE gematria_value = $val";
    const params: Record<string, number | string> = { $val: value, $limit: limit };

    if (language) {
      sql += " AND language = $lang";
      params.$lang = language;
    }

    sql += " ORDER BY id ASC LIMIT $limit";

    const query = this.db.prepare(sql);
    const rows = query.all(params) as RawDbRow[];
    return rows.map(mapRow);
  }

  public searchByLetters(options: LetterSearchOptions): LexiconEntry[] {
    let lang: "hebrew" | "greek" | "latin" | "aramaic" | undefined = options.language;

    const probeLetters = [
      options.startsWith,
      options.firstLetter,
      options.rightLetter,
      options.endsWith,
      options.lastLetter,
      options.leftLetter,
      ...(Array.isArray(options.contains) ? options.contains : [options.contains])
    ].filter(Boolean) as string[];

    if (!lang) {
      for (const p of probeLetters) {
        const resolved = resolveLetter(p);
        if (resolved) {
          lang = resolved.language;
          break;
        }
      }
    }

    const isRtl = lang === "hebrew" || lang === "aramaic";
    let startInput: string | undefined = options.startsWith ?? options.firstLetter;
    let endInput: string | undefined = options.endsWith ?? options.lastLetter;

    if (isRtl) {
      if (options.rightLetter && !startInput) startInput = options.rightLetter;
      if (options.leftLetter && !endInput) endInput = options.leftLetter;
    } else {
      if (options.leftLetter && !startInput) startInput = options.leftLetter;
      if (options.rightLetter && !endInput) endInput = options.rightLetter;
    }

    const startResolved = startInput ? resolveLetter(startInput, lang) : null;
    const endResolved = endInput ? resolveLetter(endInput, lang) : null;

    if (!lang) {
      lang = startResolved?.language ?? endResolved?.language ?? "greek";
    }

    const conditions: string[] = ["language = $lang"];
    const params: Record<string, string | number> = { $lang: lang };

    if (options.era === "classical") {
      conditions.push("source IN ('middle-liddell', 'lewis')");
    } else if (options.era === "biblical") {
      conditions.push("source = 'strongs'");
    } else if (options.era === "talmudic") {
      conditions.push("source = 'jastrow'");
    } else if (options.source && options.source !== "all") {
      conditions.push("source = $source");
      params.$source = options.source;
    }

    if (startResolved && endResolved) {
      const subClauses: string[] = [];
      let idx = 0;
      for (const s of startResolved.symbols) {
        for (const e of endResolved.symbols) {
          const paramKey = `$se_${idx++}`;
          subClauses.push(`lemma_normalized LIKE ${paramKey}`);
          params[paramKey] = `${s}%${e}`;
        }
      }
      if (subClauses.length > 0) {
        conditions.push(`(${subClauses.join(" OR ")})`);
      }
    } else if (startResolved) {
      const subClauses: string[] = [];
      let idx = 0;
      for (const s of startResolved.symbols) {
        const paramKey = `$s_${idx++}`;
        subClauses.push(`lemma_normalized LIKE ${paramKey}`);
        params[paramKey] = `${s}%`;
      }
      if (subClauses.length > 0) {
        conditions.push(`(${subClauses.join(" OR ")})`);
      }
    } else if (endResolved) {
      const subClauses: string[] = [];
      let idx = 0;
      for (const e of endResolved.symbols) {
        const paramKey = `$e_${idx++}`;
        subClauses.push(`lemma_normalized LIKE ${paramKey}`);
        params[paramKey] = `%${e}`;
      }
      if (subClauses.length > 0) {
        conditions.push(`(${subClauses.join(" OR ")})`);
      }
    }

    if (options.contains) {
      const containsList = Array.isArray(options.contains) ? options.contains : [options.contains];
      let cIdx = 0;
      for (const c of containsList) {
        const resolvedC = resolveLetter(c, lang);
        if (resolvedC) {
          const orList: string[] = [];
          for (const sym of resolvedC.symbols) {
            const paramKey = `$c_${cIdx++}`;
            orList.push(`lemma_normalized LIKE ${paramKey}`);
            params[paramKey] = `%${sym}%`;
          }
          if (orList.length > 0) {
            conditions.push(`(${orList.join(" OR ")})`);
          }
        }
      }
    }

    if (options.notContains) {
      const notList = Array.isArray(options.notContains)
        ? options.notContains
        : [options.notContains];
      let ncIdx = 0;
      for (const nc of notList) {
        const resolvedNC = resolveLetter(nc, lang);
        if (resolvedNC) {
          for (const sym of resolvedNC.symbols) {
            const paramKey = `$nc_${ncIdx++}`;
            conditions.push(`lemma_normalized NOT LIKE ${paramKey}`);
            params[paramKey] = `%${sym}%`;
          }
        }
      }
    }

    if (options.pattern) {
      let cleanPattern = options.pattern.trim();
      const nameWildcardMatch = cleanPattern.match(/^([a-zA-Z]+)\*([a-zA-Z]+)$/);
      if (nameWildcardMatch && nameWildcardMatch[1] && nameWildcardMatch[2]) {
        const first = resolveLetter(nameWildcardMatch[1], lang);
        const second = resolveLetter(nameWildcardMatch[2], lang);
        if (first && second) {
          cleanPattern = `${first.symbols[0]}*${second.symbols[0]}`;
        }
      }
      const sqlLikePattern = cleanPattern.replace(/\*/g, "%").replace(/\?/g, "_");
      params.$pattern = sqlLikePattern;
      conditions.push("lemma_normalized LIKE $pattern");
    }

    if (options.length !== undefined) {
      params.$len = options.length;
      conditions.push("LENGTH(lemma_normalized) = $len");
    }
    if (options.minLength !== undefined) {
      params.$minLen = options.minLength;
      conditions.push("LENGTH(lemma_normalized) >= $minLen");
    }
    if (options.maxLength !== undefined) {
      params.$maxLen = options.maxLength;
      conditions.push("LENGTH(lemma_normalized) <= $maxLen");
    }

    const limit = options.limit ?? 50;
    const offset = options.offset ?? 0;
    params.$limit = limit;
    params.$offset = offset;

    const sql = `
      SELECT * FROM entries
      WHERE ${conditions.join(" AND ")}
      ORDER BY id ASC
      LIMIT $limit OFFSET $offset
    `;

    const query = this.db.prepare(sql);
    const rows = query.all(params) as RawDbRow[];

    if (rows.length === 0 && isRtl && options.pattern && options.pattern.includes("*")) {
      const parts = options.pattern.split("*");
      if (parts.length === 2 && parts[0] && parts[1]) {
        const reversedPattern = `${parts[1]}*${parts[0]}`;
        const fallbackResults = this.searchByLetters({
          ...options,
          pattern: reversedPattern
        });
        if (fallbackResults.length > 0) {
          return fallbackResults;
        }
      }
    }

    return rows.map(mapRow);
  }

  public detectInputType(
    text: string
  ): "strong" | "hebrew" | "greek" | "number" | "pattern" | "english" {
    const trimmed = text.trim();
    if (/^(?:[HGhg]\d+|ML_\d+|LAT_\d+|JAS_[A-Za-z0-9]+)$/i.test(trimmed)) return "strong";
    if (/^\d+$/.test(trimmed)) return "number";

    if (
      /starts?\s+with/i.test(trimmed) ||
      /ends?\s+with/i.test(trimmed) ||
      /contains?\s+/i.test(trimmed) ||
      /\*/.test(trimmed)
    ) {
      return "pattern";
    }

    if (/[\u0590-\u05FF]/.test(trimmed)) return "hebrew";
    if (/[\u0370-\u03FF\u1F00-\u1FFF]/.test(trimmed)) return "greek";
    return "english";
  }

  public autoLookup(input: string): LexiconEntry[] {
    const trimmed = input.trim();
    if (!trimmed) return [];

    const type = this.detectInputType(trimmed);

    switch (type) {
      case "strong": {
        const entry = this.findByStrong(trimmed);
        return entry ? [entry] : [];
      }
      case "hebrew":
        return this.lookupWord(trimmed); // searches Hebrew & Aramaic
      case "greek":
        return this.lookupWord(trimmed, "greek");
      case "number":
        return this.findWordsByValue(parseInt(trimmed, 10));
      case "pattern": {
        const startsEndsMatch = trimmed.match(
          /starts?\s+with\s+([^\s]+)\s+and\s+ends?\s+with\s+([^\s]+)/i
        );
        if (startsEndsMatch && startsEndsMatch[1] && startsEndsMatch[2]) {
          return this.searchByLetters({
            startsWith: startsEndsMatch[1],
            endsWith: startsEndsMatch[2]
          });
        }

        const endsStartsMatch = trimmed.match(
          /ends?\s+with\s+([^\s]+)\s+and\s+starts?\s+with\s+([^\s]+)/i
        );
        if (endsStartsMatch && endsStartsMatch[1] && endsStartsMatch[2]) {
          return this.searchByLetters({
            startsWith: endsStartsMatch[2],
            endsWith: endsStartsMatch[1]
          });
        }

        const startsOnly = trimmed.match(/^starts?\s+with\s+([^\s]+)$/i);
        if (startsOnly && startsOnly[1]) {
          return this.searchByLetters({ startsWith: startsOnly[1] });
        }

        const endsOnly = trimmed.match(/^ends?\s+with\s+([^\s]+)$/i);
        if (endsOnly && endsOnly[1]) {
          return this.searchByLetters({ endsWith: endsOnly[1] });
        }

        const containsMatch = trimmed.match(/^contains?\s+(.+)$/i);
        if (containsMatch && containsMatch[1]) {
          const parts = containsMatch[1].split(/\s+and\s+|,\s*|\s+/).filter(Boolean);
          return this.searchByLetters({ contains: parts });
        }

        if (trimmed.includes("*")) {
          return this.searchByLetters({ pattern: trimmed });
        }

        return this.searchMeaning(trimmed);
      }
      case "english": {
        // Searches Greek transliteration, Hebrew transliteration, AND Latin words like amor, deus, pax!
        const wordResults = this.lookupWord(trimmed);
        if (wordResults.length > 0) return wordResults;
        return this.searchMeaning(trimmed);
      }
    }
  }
}

// Convenient singleton instance helper
let defaultLexicon: Lexicon | null = null;

export function getLexicon(): Lexicon {
  if (!defaultLexicon) {
    defaultLexicon = new Lexicon();
  }
  return defaultLexicon;
}

export function lookupWord(
  word: string,
  language?: "hebrew" | "greek" | "latin" | "aramaic",
  options?: { source?: "strongs" | "middle-liddell" | "lewis" | "jastrow" | "all"; era?: "classical" | "biblical" | "talmudic" | "all" }
): LexiconEntry[] {
  return getLexicon().lookupWord(word, language, options);
}

export function searchMeaning(query: string, options?: SearchOptions): LexiconEntry[] {
  return getLexicon().searchMeaning(query, options);
}

export function findByStrong(strong: string): LexiconEntry | null {
  return getLexicon().findByStrong(strong);
}

export function findWordsByValue(
  value: number,
  language?: "hebrew" | "greek" | "latin" | "aramaic",
  limit?: number
): LexiconEntry[] {
  return getLexicon().findWordsByValue(value, language, limit);
}

export function searchByLetters(options: LetterSearchOptions): LexiconEntry[] {
  return getLexicon().searchByLetters(options);
}
