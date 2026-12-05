#!/usr/bin/env bun
import {
  getLexicon,
  resolveLetter,
  type LexiconEntry,
  type LetterSearchOptions
} from "./dictionary.ts";

function printHelp() {
  console.log(`
Ancient Hebrew, Greek, Latin & Aramaic Lexicon CLI

Usage:
  bun run dict-cli.ts <query> [--lang hebrew|greek|latin|aramaic]
  bun run dict-cli.ts --starts-with <letter> --ends-with <letter> [--lang <lang>]
  bun run dict-cli.ts --contains <letters> [--lang <lang>]
  bun run dict-cli.ts --pattern <wildcard>
  bun run dict-cli.ts --search <meaning> [--lang <lang>] [--era classical|biblical|talmudic]
  bun run dict-cli.ts --value <number> [--lang <lang>]
  bun run dict-cli.ts --strong <ID (H#, G#, ML_#, LAT_#, JAS_#)>

Dictionary Lookups by Language:
  # Latin (Lewis Classical Latin Dictionary)
  bun run dict-cli.ts amor           # Look up Latin "amor" (love)
  bun run dict-cli.ts deus           # Look up Latin "deus" (God)
  bun run dict-cli.ts pax            # Look up Latin "pax" (peace)

  # Aramaic (Biblical Aramaic & Jastrow Talmudic/Targumic)
  bun run dict-cli.ts שלם --lang aramaic # Look up Aramaic "Shlam" (peace)
  bun run dict-cli.ts אבא            # Look up Aramaic "Abba" (father)
  bun run dict-cli.ts בר --lang aramaic  # Look up Aramaic "Bar" (son)

  # Greek (Homeric, Classical & Biblical)
  bun run dict-cli.ts ἄναξ           # Wanax (lord/master)
  bun run dict-cli.ts logos          # Logos (word/reason)
  bun run dict-cli.ts ἀρετή --era classical

  # Hebrew (Biblical Hebrew)
  bun run dict-cli.ts אב             # Father
  bun run dict-cli.ts H3068          # Strong's H3068 (YHWH)

Letter / Pattern Searches:
  bun run dict-cli.ts "starts with alpha and ends with omega"
  bun run dict-cli.ts "starts with aleph and ends with mem"
  bun run dict-cli.ts --starts-with a --ends-with m --lang latin
  bun run dict-cli.ts --search peace # Searches across all 4 ancient languages
  `);
}

function displayEntry(entry: LexiconEntry, index?: number) {
  const langUpper = entry.language.toUpperCase();
  const prefix = index !== undefined ? `[${index + 1}] ` : "";
  const sourceLabel =
    entry.source === "middle-liddell"
      ? "Middle Liddell"
      : entry.source === "lewis"
      ? "Lewis Latin"
      : entry.source === "jastrow"
      ? "Jastrow Aramaic"
      : "Strong's";

  const idStr = entry.strong_number ? `${entry.strong_number} ` : "";

  console.log(`------------------------------------------------------------`);
  console.log(
    `${prefix}${idStr}(${langUpper} | ${sourceLabel}): ${entry.lemma} [${entry.transliteration || ""}]`
  );
  if (entry.period) {
    console.log(`  Period: ${entry.period}`);
  }
  if (entry.authors) {
    console.log(`  Citations / Authors: ${entry.authors}`);
  }
  if (entry.pronunciation) {
    console.log(`  Pronunciation: ${entry.pronunciation}`);
  }
  if (entry.gematria_value) {
    console.log(`  Gematria / Value: ${entry.gematria_value}`);
  }
  if (entry.part_of_speech) {
    console.log(`  Part of Speech: ${entry.part_of_speech}`);
  }
  console.log(`  Definition: ${entry.definition}`);
  if (entry.kjv_translations && entry.kjv_translations.length > 0) {
    console.log(`  KJV Glosses: ${entry.kjv_translations.join(", ")}`);
  }
  if (entry.root) {
    console.log(`  Root: ${entry.root}`);
  }
}

function describeReadingOrder(options: LetterSearchOptions, lang: "hebrew" | "greek" | "latin" | "aramaic") {
  const isRtl = lang === "hebrew" || lang === "aramaic";
  const sInput = options.startsWith ?? options.firstLetter ?? (isRtl ? options.rightLetter : options.leftLetter);
  const eInput = options.endsWith ?? options.lastLetter ?? (isRtl ? options.leftLetter : options.rightLetter);

  const startRes = sInput ? resolveLetter(sInput, lang) : null;
  const endRes = eInput ? resolveLetter(eInput, lang) : null;

  const langName = lang.toUpperCase();
  if (isRtl) {
    const startStr = startRes ? `${startRes.symbols.join("/")} (${startRes.name})` : "*";
    const endStr = endRes ? `${endRes.symbols.join("/")} (${endRes.name})` : "*";
    console.log(`[${langName} RTL Reading Order]: Start [Right]: ${startStr}  --->  End [Left]: ${endStr}`);
  } else {
    const startStr = startRes ? `${startRes.symbols.join("/")} (${startRes.name})` : "*";
    const endStr = endRes ? `${endRes.symbols.join("/")} (${endRes.name})` : "*";
    console.log(`[${langName} LTR Reading Order]: Start [Left]: ${startStr}  --->  End [Right]: ${endStr}`);
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }

  const lex = getLexicon();

  // Flag indices
  const searchIdx = args.indexOf("--search");
  const valueIdx = args.indexOf("--value");
  const strongIdx = args.indexOf("--strong");
  const langIdx = args.indexOf("--lang");
  const eraIdx = args.indexOf("--era");
  const sourceIdx = args.indexOf("--source");

  const startsWithIdx = Math.max(
    args.indexOf("--starts-with"),
    args.indexOf("--first"),
    args.indexOf("--right")
  );
  const endsWithIdx = Math.max(
    args.indexOf("--ends-with"),
    args.indexOf("--last"),
    args.indexOf("--left")
  );
  const containsIdx = args.indexOf("--contains");
  const notContainsIdx = args.indexOf("--not-contains");
  const patternIdx = args.indexOf("--pattern");
  const lengthIdx = args.indexOf("--length");
  const limitIdx = args.indexOf("--limit");

  const lang =
    langIdx !== -1 && ["hebrew", "greek", "latin", "aramaic"].includes(args[langIdx + 1] || "")
      ? (args[langIdx + 1] as "hebrew" | "greek" | "latin" | "aramaic")
      : undefined;

  const era =
    eraIdx !== -1 && ["classical", "biblical", "talmudic", "all"].includes(args[eraIdx + 1] || "")
      ? (args[eraIdx + 1] as "classical" | "biblical" | "talmudic" | "all")
      : undefined;

  const source =
    sourceIdx !== -1 && ["strongs", "middle-liddell", "lewis", "jastrow", "all"].includes(args[sourceIdx + 1] || "")
      ? (args[sourceIdx + 1] as "strongs" | "middle-liddell" | "lewis" | "jastrow" | "all")
      : undefined;

  const limit = limitIdx !== -1 ? parseInt(args[limitIdx + 1] || "20", 10) : 20;

  // 1. Definition search
  if (searchIdx !== -1) {
    const query = args[searchIdx + 1];
    if (!query) {
      console.error("Error: --search requires a search term");
      return;
    }
    console.log(`Searching definitions for "${query}"...`);
    const results = lex.searchMeaning(query, { language: lang, era, source, limit });
    if (results.length === 0) {
      console.log("No matching entries found.");
      return;
    }
    console.log(`Found ${results.length} results:\n`);
    results.forEach((e, i) => displayEntry(e, i));
    return;
  }

  // 2. Numerical value search
  if (valueIdx !== -1) {
    const valStr = args[valueIdx + 1];
    if (!valStr) {
      console.error("Error: --value requires a number");
      return;
    }
    const val = parseInt(valStr, 10);
    if (isNaN(val)) {
      console.error("Error: --value requires a number");
      return;
    }
    console.log(`Finding words with numerical value ${val}...`);
    const results = lex.findWordsByValue(val, lang, limit);
    if (results.length === 0) {
      console.log("No entries found with that numerical value.");
      return;
    }
    console.log(`Found ${results.length} words:\n`);
    results.forEach((e, i) => displayEntry(e, i));
    return;
  }

  // 3. Strong's / Entry number lookup
  if (strongIdx !== -1) {
    const strong = args[strongIdx + 1];
    if (!strong) {
      console.error("Error: --strong requires an ID (e.g. H1, G3056, ML_2384, LAT_984, JAS_A00020)");
      return;
    }
    const entry = lex.findByStrong(strong);
    if (!entry) {
      console.log(`No entry found for ID ${strong}`);
      return;
    }
    displayEntry(entry);
    return;
  }

  // 4. Letter / pattern search via flags
  if (
    startsWithIdx !== -1 ||
    endsWithIdx !== -1 ||
    containsIdx !== -1 ||
    notContainsIdx !== -1 ||
    patternIdx !== -1 ||
    lengthIdx !== -1
  ) {
    const startsWith = startsWithIdx !== -1 ? args[startsWithIdx + 1] : undefined;
    const endsWith = endsWithIdx !== -1 ? args[endsWithIdx + 1] : undefined;
    const contains = containsIdx !== -1 && args[containsIdx + 1] ? args[containsIdx + 1]?.split(",") : undefined;
    const notContains = notContainsIdx !== -1 && args[notContainsIdx + 1] ? args[notContainsIdx + 1]?.split(",") : undefined;
    const pattern = patternIdx !== -1 ? args[patternIdx + 1] : undefined;
    const length = lengthIdx !== -1 && args[lengthIdx + 1] ? parseInt(args[lengthIdx + 1] as string, 10) : undefined;

    const letterOptions: LetterSearchOptions = {
      startsWith,
      endsWith,
      contains,
      notContains,
      pattern,
      length,
      language: lang,
      era,
      source,
      limit
    };

    const results = lex.searchByLetters(letterOptions);
    const effectiveLang = results[0]?.language ?? lang ?? "greek";
    describeReadingOrder(letterOptions, effectiveLang);

    if (results.length === 0) {
      console.log("No matching words found.");
      return;
    }

    console.log(`Found ${results.length} words:\n`);
    results.forEach((e, i) => displayEntry(e, i));
    return;
  }

  // 5. Free-form input: smart autoLookup
  const positionalArgs: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a.startsWith("--")) {
      i++; // skip flag value
    } else {
      positionalArgs.push(a);
    }
  }

  const input = positionalArgs.join(" ").trim();
  if (!input) {
    printHelp();
    return;
  }

  let results: LexiconEntry[] = [];
  if (era || source || lang) {
    results = lex.lookupWord(input, lang, { era, source });
    if (results.length === 0) {
      results = lex.searchMeaning(input, { language: lang, era, source, limit });
    }
  } else {
    results = lex.autoLookup(input);
  }

  if (results.length === 0) {
    console.log(`No entries found for query: "${input}"`);
    return;
  }

  const effectiveLang = results[0]?.language ?? "greek";
  if (lex.detectInputType(input) === "pattern") {
    console.log(`[Letter Pattern Search: "${input}"]`);
    if (effectiveLang === "hebrew" || effectiveLang === "aramaic") {
      console.log(`[${effectiveLang.toUpperCase()} RTL Reading Order]: Start is on the Right ---> End is on the Left`);
    } else {
      console.log(`[${effectiveLang.toUpperCase()} LTR Reading Order]: Start is on the Left ---> End is on the Right`);
    }
  }

  console.log(`Query: "${input}" (${results.length} match${results.length > 1 ? "es" : ""}):\n`);
  results.slice(0, 15).forEach((e, i) => displayEntry(e, i));
}

main().catch((err) => {
  console.error("Lexicon error:", err.message);
  process.exit(1);
});
