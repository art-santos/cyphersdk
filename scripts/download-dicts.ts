#!/usr/bin/env bun
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, unlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fromHebrew, fromGreek } from "../calculator.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const DB_PATH = process.env.LEXICON_DB_PATH || join(DATA_DIR, "lexicon.db");

const HEBREW_URL =
  "https://raw.githubusercontent.com/andysaktia/strongs-dictionary-json/main/data/hebrew/strongs-hebrew.json";
const STRONGS_GREEK_URL =
  "https://raw.githubusercontent.com/andysaktia/strongs-dictionary-json/main/data/greek/strongs-greek.json";
const MIDDLE_LIDDELL_URL =
  "https://raw.githubusercontent.com/ousia/greek-latin-dictionaries/master/middle-liddell.html";
const LEWIS_LATIN_URL =
  "https://raw.githubusercontent.com/ousia/greek-latin-dictionaries/master/lewis-intermediate.html";
export const JASTROW_PART1_URL =
  "https://raw.githubusercontent.com/UniquePixels/jastrow/main/data/jastrow-part1.jsonl";
export const JASTROW_PART2_URL =
  "https://raw.githubusercontent.com/UniquePixels/jastrow/main/data/jastrow-part2.jsonl";
export const JASTROW_ARAMAIC_URL = JASTROW_PART1_URL;

export function normalizeHebrew(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0591-\u05C7]/g, "")
    .trim();
}

export function normalizeGreek(text: string): string {
  if (!text) return "";
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/ς/g, "σ")
    .trim();
}

const MACRON_MAP: Record<string, string> = {
  "ā": "a", "ē": "e", "ī": "i", "ō": "o", "ū": "u",
  "ă": "a", "ĕ": "e", "ĭ": "i", "ŏ": "o", "ŭ": "u",
  "Ā": "a", "Ē": "e", "Ī": "i", "Ō": "o", "Ū": "u"
};

export function normalizeLatin(text: string): string {
  if (!text) return "";
  return text
    .replace(/[āēīōūăĕĭŏŭĀĒĪŌŪ]/g, c => MACRON_MAP[c] || c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .trim();
}

const GREEK_TRANSLIT_MAP: Record<string, string> = {
  "α": "a", "β": "b", "γ": "g", "δ": "d", "ε": "e", "ϝ": "w", "ϛ": "st",
  "ζ": "z", "η": "e", "θ": "th", "ι": "i", "κ": "k", "λ": "l", "μ": "m",
  "ν": "n", "ξ": "x", "ο": "o", "π": "p", "ϟ": "q", "ρ": "r", "σ": "s",
  "ς": "s", "τ": "t", "υ": "y", "φ": "ph", "χ": "ch", "ψ": "ps", "ω": "o", "ϡ": "ts"
};

export function transliterateGreek(norm: string): string {
  let res = "";
  for (const ch of norm) {
    res += GREEK_TRANSLIT_MAP[ch] || ch;
  }
  return res;
}

// Classical Agrippa Latin Gematria values
const LATIN_GEMATRIA_MAP: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9, j: 9,
  k: 10, l: 20, m: 30, n: 40, o: 50, p: 60, q: 70, r: 80, s: 90,
  t: 100, u: 200, v: 200, x: 300, y: 400, z: 500
};

export function calculateLatinGematria(text: string): number {
  const norm = normalizeLatin(text);
  let sum = 0;
  for (const ch of norm) {
    if (LATIN_GEMATRIA_MAP[ch]) {
      sum += LATIN_GEMATRIA_MAP[ch]!;
    }
  }
  return sum;
}

function calculateGematria(text: string, language: "hebrew" | "greek" | "latin" | "aramaic"): number {
  try {
    if (language === "hebrew" || language === "aramaic") {
      const normalized = normalizeHebrew(text);
      return fromHebrew(normalized);
    } else if (language === "greek") {
      const normalized = normalizeGreek(text);
      return fromGreek(normalized);
    } else if (language === "latin") {
      return calculateLatinGematria(text);
    }
    return 0;
  } catch {
    return 0;
  }
}

interface StrongsRawEntry {
  strong_number: string;
  lemma: string;
  transliteration?: string | null;
  pronunciation?: string | null;
  language?: string | null;
  part_of_speech?: string | null;
  definition?: string | { en?: string | null } | null;
  kjv_translations?: string[] | null;
  root?: string | null;
  derivatives?: string[] | null;
}

interface ParsedEntry {
  strong_number?: string | null;
  language: "hebrew" | "greek" | "latin" | "aramaic";
  source: string;
  period?: string | null;
  authors?: string | null;
  lemma: string;
  lemma_normalized: string;
  transliteration?: string | null;
  transliteration_normalized?: string | null;
  pronunciation?: string | null;
  part_of_speech?: string | null;
  definition: string;
  kjv_translations?: string | null;
  root?: string | null;
  gematria_value?: number | null;
}

export async function buildLexiconDatabase(targetDbPath = DB_PATH): Promise<Database> {
  const dir = dirname(targetDbPath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }

  // If existing database exists, delete and rebuild clean
  if (existsSync(targetDbPath)) {
    try {
      unlinkSync(targetDbPath);
    } catch {
      // Ignore if locked
    }
  }

  console.log(`Creating SQLite multi-language lexicon at: ${targetDbPath}`);
  const db = new Database(targetDbPath);

  // Configure SQLite for high-performance writes
  db.run("PRAGMA journal_mode = WAL;");
  db.run("PRAGMA synchronous = NORMAL;");

  // Create schema
  db.run(`
    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      strong_number TEXT,
      language TEXT NOT NULL,
      source TEXT NOT NULL,
      period TEXT,
      authors TEXT,
      lemma TEXT NOT NULL,
      lemma_normalized TEXT NOT NULL,
      transliteration TEXT,
      transliteration_normalized TEXT,
      pronunciation TEXT,
      part_of_speech TEXT,
      definition TEXT NOT NULL,
      kjv_translations TEXT,
      root TEXT,
      gematria_value INTEGER
    );
  `);

  db.run("CREATE INDEX IF NOT EXISTS idx_strong ON entries(strong_number);");
  db.run("CREATE INDEX IF NOT EXISTS idx_lang_lemma ON entries(language, lemma);");
  db.run("CREATE INDEX IF NOT EXISTS idx_lang_normalized ON entries(language, lemma_normalized);");
  db.run("CREATE INDEX IF NOT EXISTS idx_translit_norm ON entries(language, transliteration_normalized);");
  db.run("CREATE INDEX IF NOT EXISTS idx_gematria ON entries(language, gematria_value);");
  db.run("CREATE INDEX IF NOT EXISTS idx_source ON entries(source);");
  db.run("CREATE INDEX IF NOT EXISTS idx_period ON entries(period);");

  // Create FTS5 virtual table
  db.run(`
    CREATE VIRTUAL TABLE IF NOT EXISTS entries_fts USING fts5(
      strong_number UNINDEXED,
      language UNINDEXED,
      source UNINDEXED,
      period UNINDEXED,
      authors UNINDEXED,
      lemma UNINDEXED,
      lemma_normalized UNINDEXED,
      transliteration UNINDEXED,
      definition,
      kjv_translations,
      content='entries',
      content_rowid='id'
    );
  `);

  // Trigger to keep FTS index synced
  db.run(`
    CREATE TRIGGER IF NOT EXISTS entries_ai AFTER INSERT ON entries BEGIN
      INSERT INTO entries_fts(rowid, strong_number, language, source, period, authors, lemma, lemma_normalized, transliteration, definition, kjv_translations)
      VALUES (new.id, new.strong_number, new.language, new.source, new.period, new.authors, new.lemma, new.lemma_normalized, new.transliteration, new.definition, new.kjv_translations);
    END;
  `);

  const insertStmt = db.prepare(`
    INSERT INTO entries (
      strong_number,
      language,
      source,
      period,
      authors,
      lemma,
      lemma_normalized,
      transliteration,
      transliteration_normalized,
      pronunciation,
      part_of_speech,
      definition,
      kjv_translations,
      root,
      gematria_value
    ) VALUES (
      $strong_number,
      $language,
      $source,
      $period,
      $authors,
      $lemma,
      $lemma_normalized,
      $transliteration,
      $transliteration_normalized,
      $pronunciation,
      $part_of_speech,
      $definition,
      $kjv_translations,
      $root,
      $gematria_value
    );
  `);

  // 1. Download and insert Strong's Hebrew & Biblical Aramaic
  console.log("Downloading Strong's Hebrew & Biblical Aramaic Dictionary...");
  const hebrewResp = await fetch(HEBREW_URL);
  if (!hebrewResp.ok) {
    throw new Error(`Failed to download Hebrew dictionary: ${hebrewResp.statusText}`);
  }
  const hebrewEntries = (await hebrewResp.json()) as StrongsRawEntry[];
  console.log(`Downloaded ${hebrewEntries.length} Strong's Hebrew entries.`);

  const insertStrongsHebrew = db.transaction((entries: StrongsRawEntry[]) => {
    for (const e of entries) {
      const def = typeof e.definition === "string" ? e.definition : e.definition?.en || "";
      const isAramaic = def.includes("(Aramaic)") || e.language === "aramaic";
      const lang = isAramaic ? "aramaic" : "hebrew";
      const period = isAramaic ? "Biblical Aramaic (~600 BC - 200 BC)" : "Biblical Hebrew (~1500 BC - 400 BC)";
      const authors = isAramaic ? "Daniel, Ezra, Old Testament" : "Tanakh / Old Testament";

      const lemma = e.lemma || "";
      const normLemma = normalizeHebrew(lemma);
      const translit = e.transliteration || "";
      const normTranslit = translit
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      const gematria = calculateGematria(lemma, lang);
      const kjv = JSON.stringify(e.kjv_translations || []);

      insertStmt.run({
        $strong_number: e.strong_number,
        $language: lang,
        $source: "strongs",
        $period: period,
        $authors: authors,
        $lemma: lemma,
        $lemma_normalized: normLemma,
        $transliteration: translit,
        $transliteration_normalized: normTranslit,
        $pronunciation: e.pronunciation || null,
        $part_of_speech: e.part_of_speech || null,
        $definition: def,
        $kjv_translations: kjv,
        $root: e.root || null,
        $gematria_value: gematria > 0 ? gematria : null
      });
    }
  });

  insertStrongsHebrew(hebrewEntries);
  console.log(`Inserted Strong's Hebrew & Biblical Aramaic entries.`);

  // 2. Download and insert Strong's Greek (Biblical / 1st Century AD)
  console.log("Downloading Strong's Greek Dictionary (Biblical / 1st Century AD)...");
  const greekResp = await fetch(STRONGS_GREEK_URL);
  if (!greekResp.ok) {
    throw new Error(`Failed to download Strong's Greek dictionary: ${greekResp.statusText}`);
  }
  const greekEntries = (await greekResp.json()) as StrongsRawEntry[];
  console.log(`Downloaded ${greekEntries.length} Strong's Greek entries.`);

  const insertStrongsGreek = db.transaction((entries: StrongsRawEntry[]) => {
    for (const e of entries) {
      const def = typeof e.definition === "string" ? e.definition : e.definition?.en || "";
      const lemma = e.lemma || "";
      const normLemma = normalizeGreek(lemma);
      const translit = e.transliteration || transliterateGreek(normLemma);
      const normTranslit = translit
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

      const gematria = calculateGematria(lemma, "greek");
      const kjv = JSON.stringify(e.kjv_translations || []);

      insertStmt.run({
        $strong_number: e.strong_number,
        $language: "greek",
        $source: "strongs",
        $period: "Biblical / 1st Century AD (~50 AD - 100 AD)",
        $authors: "New Testament",
        $lemma: lemma,
        $lemma_normalized: normLemma,
        $transliteration: translit,
        $transliteration_normalized: normTranslit,
        $pronunciation: e.pronunciation || null,
        $part_of_speech: e.part_of_speech || null,
        $definition: def,
        $kjv_translations: kjv,
        $root: e.root || null,
        $gematria_value: gematria > 0 ? gematria : null
      });
    }
  });

  insertStrongsGreek(greekEntries);
  console.log(`Inserted Strong's Greek entries.`);

  // 3. Download Middle Liddell (Homer to 1st Century AD Greek)
  console.log("Downloading Middle Liddell Greek Lexicon (Homer to 1st Century AD)...");
  const mlResp = await fetch(MIDDLE_LIDDELL_URL);
  if (!mlResp.ok) {
    throw new Error(`Failed to download Middle Liddell: ${mlResp.statusText}`);
  }
  const mlHtml = await mlResp.text();
  console.log(`Downloaded Middle Liddell HTML (${Math.round(mlHtml.length / 1024 / 1024)} MB). Parsing entries...`);

  const pRegex = /<p><b>([^<]+)<\/b>([\s\S]*?)<\/p>/g;
  let match: RegExpExecArray | null;
  const mlEntries: { lemma: string; def: string; authors: string; period: string }[] = [];

  while ((match = pRegex.exec(mlHtml)) !== null) {
    const rawLemma = match[1]!.trim();
    const body = match[2]!;
    if (!rawLemma) continue;

    const transMatches = [...body.matchAll(/<trans><i>([\s\S]*?)<\/i><\/trans>/g)];
    let def = "";
    if (transMatches.length > 0) {
      def = transMatches.map(m => m[1]!.replace(/<[^>]+>/g, "").trim()).join("; ");
    } else {
      def = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    }

    const usgMatches = [...body.matchAll(/<usg>([\s\S]*?)<\/usg>/g)].map(m => m[1]!.trim());
    const authors = [...new Set(usgMatches)].join(", ");

    let period = "Classical (~5th - 4th c. BC)";
    if (/Il\.|Od\.|Hom\.|Hes\.|Sapph\.|Pind\./i.test(authors)) {
      period = "Homeric & Archaic (~8th - 6th c. BC)";
    } else if (/NTest\.|Plut\.|Polyb\./i.test(authors)) {
      period = "Hellenistic & 1st Century AD (~3rd c. BC - 1st c. AD)";
    }

    mlEntries.push({
      lemma: rawLemma,
      def,
      authors: authors || "Classical",
      period
    });
  }

  const insertMiddleLiddell = db.transaction((entries: typeof mlEntries) => {
    let mlId = 1;
    for (const e of entries) {
      const normLemma = normalizeGreek(e.lemma);
      const translit = transliterateGreek(normLemma);
      const normTranslit = translit.replace(/[^a-z0-9]/g, "");
      const gematria = calculateGematria(e.lemma, "greek");

      insertStmt.run({
        $strong_number: `ML_${mlId++}`,
        $language: "greek",
        $source: "middle-liddell",
        $period: e.period,
        $authors: e.authors,
        $lemma: e.lemma,
        $lemma_normalized: normLemma,
        $transliteration: translit,
        $transliteration_normalized: normTranslit,
        $pronunciation: null,
        $part_of_speech: null,
        $definition: e.def,
        $kjv_translations: null,
        $root: null,
        $gematria_value: gematria > 0 ? gematria : null
      });
    }
  });

  insertMiddleLiddell(mlEntries);
  console.log(`Inserted ${mlEntries.length} Middle Liddell Greek entries.`);

  // 4. Download and insert Lewis Latin Lexicon (Classical Latin)
  console.log("Downloading Lewis Elementary Latin Dictionary (Classical Latin)...");
  const latinResp = await fetch(LEWIS_LATIN_URL);
  if (!latinResp.ok) {
    throw new Error(`Failed to download Latin dictionary: ${latinResp.statusText}`);
  }
  const latinHtml = await latinResp.text();
  console.log(`Downloaded Latin HTML (${Math.round(latinHtml.length / 1024 / 1024)} MB). Parsing entries...`);

  const latinRegex = /<p [^>]*key="([^"]+)"[^>]*>[\s\S]*?<orth[^>]*>([^<]+)<\/orth>[\s\S]*?<\/p>/g;
  let latinMatch: RegExpExecArray | null;
  const latinEntries: { key: string; lemma: string; def: string }[] = [];

  while ((latinMatch = latinRegex.exec(latinHtml)) !== null) {
    const key = latinMatch[1]!;
    const rawLemma = latinMatch[2]!.trim();
    const fullP = latinMatch[0]!;

    const transMatches = [...fullP.matchAll(/<translation[^>]*>([\s\S]*?)<\/translation>/g)];
    let def = "";
    if (transMatches.length > 0) {
      def = transMatches.map(m => m[1]!.replace(/<[^>]+>/g, "").trim()).join("; ");
    } else {
      def = fullP.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    }

    latinEntries.push({ key, lemma: rawLemma, def });
  }

  console.log(`Parsed ${latinEntries.length} Latin entries. Ingesting into SQLite...`);

  const insertLatin = db.transaction((entries: typeof latinEntries) => {
    let latId = 1;
    for (const e of entries) {
      const normLemma = normalizeLatin(e.lemma);
      if (!normLemma) continue;
      const gematria = calculateLatinGematria(normLemma);

      insertStmt.run({
        $strong_number: `LAT_${latId++}`,
        $language: "latin",
        $source: "lewis",
        $period: "Classical Latin (~3rd c. BC - 1st c. AD)",
        $authors: "Cicero, Caesar, Virgil, Horace, Ovid, Livy, Tacitus",
        $lemma: e.lemma,
        $lemma_normalized: normLemma,
        $transliteration: normLemma,
        $transliteration_normalized: normLemma,
        $pronunciation: null,
        $part_of_speech: null,
        $definition: e.def,
        $kjv_translations: null,
        $root: null,
        $gematria_value: gematria > 0 ? gematria : null
      });
    }
  });

  insertLatin(latinEntries);
  console.log(`Inserted ${latinEntries.length} Classical Latin entries.`);

  // 5. Download and insert Jastrow Aramaic & Talmudic Dictionary (Part 1 & Part 2: Alef to Tav)
  console.log("Downloading Jastrow Talmudic & Targumic Aramaic Dictionary (Part 1 & Part 2)...");
  for (const part of [1, 2] as const) {
    const url = part === 1 ? JASTROW_PART1_URL : JASTROW_PART2_URL;
    const prefix = part === 1 ? "JAS_" : "JAS2_";
    try {
      const jastrowResp = await fetch(url);
      if (jastrowResp.ok) {
        const jastrowText = await jastrowResp.text();
        const lines = jastrowText.trim().split("\n");
        const jastrowEntries: { id: string; hw: string; def: string }[] = [];

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const item = JSON.parse(line);
            if (item.hw && item.c?.s) {
              const defText = item.c.s
                .map((s: { d?: string }) => s.d || "")
                .join("; ")
                .replace(/<[^>]+>/g, " ")
                .replace(/\s+/g, " ")
                .trim();
              if (defText) {
                jastrowEntries.push({
                  id: item.id || "",
                  hw: item.hw.trim(),
                  def: defText
                });
              }
            }
          } catch {
            // ignore malformed lines
          }
        }

        console.log(`Parsed ${jastrowEntries.length} Jastrow Part ${part} entries. Ingesting into SQLite...`);

        const insertJastrow = db.transaction((entries: typeof jastrowEntries) => {
          for (const e of entries) {
            const norm = normalizeHebrew(e.hw);
            if (!norm) continue;
            const gematria = calculateGematria(norm, "aramaic");

            insertStmt.run({
              $strong_number: `${prefix}${e.id}`,
              $language: "aramaic",
              $source: "jastrow",
              $period: "Targumic & Talmudic Aramaic (~1st - 5th c. AD)",
              $authors: "Targum Onkelos, Talmud, Midrash",
              $lemma: e.hw,
              $lemma_normalized: norm,
              $transliteration: null,
              $transliteration_normalized: null,
              $pronunciation: null,
              $part_of_speech: null,
              $definition: e.def,
              $kjv_translations: null,
              $root: null,
              $gematria_value: gematria > 0 ? gematria : null
            });
          }
        });

        insertJastrow(jastrowEntries);
        console.log(`Inserted ${jastrowEntries.length} Jastrow Part ${part} entries.`);
      }
    } catch (jastrowErr) {
      console.warn(`Could not download Jastrow Part ${part} dictionary:`, jastrowErr);
    }
  }

  // Optimize FTS and database
  console.log("Rebuilding FTS5 index and optimizing...");
  db.run("INSERT INTO entries_fts(entries_fts) VALUES('rebuild');");
  db.run("VACUUM;");
  db.run("PRAGMA optimize;");

  const countRow = db.query("SELECT COUNT(*) as count FROM entries").get() as { count: number };
  console.log(`\nAll dictionaries built successfully! Total entries in database: ${countRow.count}`);

  return db;
}

// Run directly if called as a script
if (import.meta.main) {
  buildLexiconDatabase()
    .then(() => {
      console.log("Dictionary database build complete!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Error building lexicon database:", err);
      process.exit(1);
    });
}
