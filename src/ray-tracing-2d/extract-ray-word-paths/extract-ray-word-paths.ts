import { getLexicon, type Lexicon, type LexiconEntry } from "../../../dictionary.ts";
import { bilinearSum } from "../../matrix-engine/bilinear-sum/index.ts";
import { normalizeHebrewOrthography } from "../normalize-hebrew-orthography/index.ts";
import type { GeometricRay } from "../trace-geometric-rays/index.ts";
import type {
  ExtractedWordPath,
  ExtractRayWordPathsOptions,
  ExtractRayWordPathsParams,
  LexiconMatchSummary
} from "./extract-ray-word-paths.types.ts";

function isParamsObject(
  arg: readonly GeometricRay[] | ExtractRayWordPathsParams
): arg is ExtractRayWordPathsParams {
  return typeof arg === "object" && arg !== null && "rays" in arg;
}

/**
 * Resolves lexicon cross-references (such as Jastrow's ", v. TARGET" / "v. TARGET")
 * and cleans leading Latin grammatical abbreviations so the English meaning is immediate.
 */
export function resolveAndCleanDefinition(rawDef: string, lexInstance?: Lexicon | null): string {
  let def = rawDef.trim().replace(/^[,\s]+/, "");

  // Follow cross-references: e.g. ", v. גּוֹפֶן" or "v. אוֹנְיָא"
  const crossMatch = def.match(/^(?:see\s+|,\s*v\.\s+|v\.\s+)([^\s,;.]+)/i);
  if (crossMatch && lexInstance) {
    const targetRef = crossMatch[1];
    if (targetRef) {
      const targetClean = targetRef.replace(/[\u0591-\u05C7]/g, "");
      try {
        const targetEntries = lexInstance.lookupWord(targetClean, "aramaic");
        const firstEntry = targetEntries[0];
        if (firstEntry && firstEntry.definition) {
          const resolved = resolveAndCleanDefinition(firstEntry.definition, null);
          return `(see ${targetRef}) ${resolved}`;
        }
      } catch {
        // ignore
      }
    }
  }

  // Clean leading grammatical abbreviations common in Jastrow/Lewis
  def = def.replace(/^(?:(?:[cmf]\.|ch\.|b\.\s*h\.|h\.|pl\.|part\.|prep\.|adv\.|conj\.|v\.|pron\.)\s*)+;?\s*/gi, "");
  // Strip "= h. [HebrewWord] ,"
  def = def.replace(/^=\s*h\.\s+[\u0590-\u05FF]+\s*,\s*/g, "");
  // Strip leading parentheses with grammar notes: "( cmp. ... )", "( prob. )", "( v. ... )"
  def = def.replace(/^\([^)]*\)\s*,?\s*/g, "");
  // Strip "followed by ... ,"
  def = def.replace(/^followed by [^,;.]+[,;.]\s*/gi, "");
  // Clean punctuation spacing (e.g. "word , next" -> "word, next")
  def = def.replace(/\s+([,;.])/g, "$1");
  // Clean any remaining leading punctuation
  def = def.replace(/^[;,.\s\-]+/, "");

  return def.trim() || rawDef.trim();
}

const lexiconCacheHebrew = new Map<string, LexiconMatchSummary[]>();
const lexiconCacheAramaic = new Map<string, LexiconMatchSummary[]>();
const lexiconCacheGreek = new Map<string, LexiconMatchSummary[]>();

const GREEK_INFLECTION_MAP: Readonly<Record<string, string>> = {
  ΤΩΝ: "ὁ",
  ΑΓΙΩΝ: "ἅγιος",
  ΙΩΝΑ: "Ἰωνᾶς",
  ΑΙΝΑ: "αἰνός",
  ΜΩΩΝ: "μῶν",
  ΓΙΩΝ: "Γηῶν"
};

/**
 * Directly looks up a word in Greek lexicons (Middle Liddell & Strong's Greek).
 * Handles biblical inflected forms by mapping to their canonical lemma.
 */
export function lookupDirectGreekLexicon(
  rawWord: string,
  lexiconInstance?: Lexicon
): LexiconMatchSummary[] {
  const upper = rawWord.toUpperCase();
  const cached = lexiconCacheGreek.get(upper);
  if (cached) {
    return cached;
  }

  let lex: Lexicon | null = null;
  try {
    lex = lexiconInstance ?? getLexicon();
  } catch {
    return [];
  }

  const entries: LexiconEntry[] = [];
  const seenIds = new Set<number>();

  const directResults = lex.lookupWord(upper, "greek");
  for (const r of directResults) {
    if (!seenIds.has(r.id)) {
      seenIds.add(r.id);
      entries.push(r);
    }
  }

  const lemma = GREEK_INFLECTION_MAP[upper];
  if (lemma) {
    const lemmaResults = lex.lookupWord(lemma, "greek");
    for (const r of lemmaResults) {
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        entries.push(r);
      }
    }
  }

  const result: LexiconMatchSummary[] = entries.map(e => ({
    strongNumber: e.strong_number,
    lemma: e.lemma,
    definition: resolveAndCleanDefinition(e.definition, lex),
    language: "greek" as const,
    source: e.source
  }));

  lexiconCacheGreek.set(upper, result);
  return result;
}

/**
 * Assigns an extracted word to a thematic/semantic family.
 */
export function getSemanticCluster(word: string, lemma = "", definition = ""): string {
  const text = (word + " " + lemma + " " + definition).toLowerCase();

  if (
    /רמז|ראמז|פתר|מפת|נאם|משא|מרנ|אות|ιωνα|μων|μωων|cipher|secret|hint|mystery|interpret|oracle|prophe|lord|vision|wonder|sign/.test(
      text
    )
  ) {
    return "Divine Mystery, Prophecy & Revelation";
  }

  if (
    /נחמ|נחמא|תרפא|תרופה|מתת|יפה|שגא|αμην|amen|comfort|console|heal|cure|gift|reward|beaut|enlarge|increase|remedy/.test(
      text
    )
  ) {
    return "Comfort, Restoration & Healing";
  }

  if (
    /נפש|נףש|שפן|שףנ|נפח|נףח|חפן|חףנ|שיח|חיש|חי|νημα|ανω|thread|yarn|above|heaven|soul|breath|creature|life|living|mind|meditat|ponder|haste|hurry|fist|handful/.test(
      text
    )
  ) {
    return "Life, Breath, Soul & Mind";
  }

  if (
    /גשם|גשמ|גיפ|גיפן|גופן|שהם|שהמ|חמא|חם|ים|ימ|אש|γιων|gihon|eden|river|rain|shower|body|vine|grape|cotton|shore|stone|onyx|gem|heat|hot|sea|lake|fire/.test(
      text
    )
  ) {
    return "Creation, Nature & Physical Elements";
  }

  if (
    /זאם|זעם|ממת|מות|מאן|נאף|אנף|אנן|תמם|תם|ανια|αινα|grief|sorrow|dread|terrible|wrath|rage|anger|fury|death|kill|refuse|reject|adulter|mourn|complete|upright|perfect/.test(
      text
    )
  ) {
    return "Admonition, Judgment, Wrath & Covenant";
  }

  return "General Vocabulary & Linguistic Particles";
}

/**
 * Directly looks up a word in Hebrew and/or Aramaic lexicons without fuzzy approximation.
 * Tries the exact raw string first, and if orthographically normalized (e.g. terminal sofit),
 * also checks the normalized orthographic variant.
 */
export function lookupDirectLexicon(
  rawWord: string,
  language: "hebrew" | "aramaic",
  lexiconInstance?: Lexicon
): LexiconMatchSummary[] {
  const cache = language === "hebrew" ? lexiconCacheHebrew : lexiconCacheAramaic;
  const cached = cache.get(rawWord);
  if (cached) {
    return cached;
  }

  let lex: Lexicon | null = null;
  try {
    lex = lexiconInstance ?? getLexicon();
  } catch {
    return [];
  }

  const entries: LexiconEntry[] = [];
  const seenIds = new Set<number>();

  // 1. Try exact raw word as formed in matrix
  const rawResults = lex.lookupWord(rawWord, language);
  for (const r of rawResults) {
    if (!seenIds.has(r.id)) {
      seenIds.add(r.id);
      entries.push(r);
    }
  }

  // 2. Try normalized orthography (standardizing final/medial positions)
  const orthoWord = normalizeHebrewOrthography(rawWord);
  if (orthoWord !== rawWord) {
    const orthoResults = lex.lookupWord(orthoWord, language);
    for (const r of orthoResults) {
      if (!seenIds.has(r.id)) {
        seenIds.add(r.id);
        entries.push(r);
      }
    }
  }

  const result: LexiconMatchSummary[] = entries.map(e => ({
    strongNumber: e.strong_number,
    lemma: e.lemma,
    definition: resolveAndCleanDefinition(e.definition, lex),
    language: e.language === "aramaic" ? ("aramaic" as const) : ("hebrew" as const),
    source: e.source
  }));

  cache.set(rawWord, result);
  return result;
}

/**
 * Extracts all contiguous word paths of length between minLen and maxLen from rays.
 * Deduplicates exact coordinate paths, calculates letter-by-letter numerical sequence,
 * assigns semantic cluster, and looks up direct lexicon matches.
 */
export function extractRayWordPaths(
  params: ExtractRayWordPathsParams
): ExtractedWordPath[];
export function extractRayWordPaths(
  rays: readonly GeometricRay[],
  minLen?: number,
  maxLen?: number,
  options?: ExtractRayWordPathsOptions
): ExtractedWordPath[];
export function extractRayWordPaths(
  raysOrParams: readonly GeometricRay[] | ExtractRayWordPathsParams,
  maybeMinLen?: number,
  maybeMaxLen?: number,
  maybeOptions?: ExtractRayWordPathsOptions
): ExtractedWordPath[] {
  let rays: readonly GeometricRay[];
  let minLen = 2;
  let maxLen = 4;
  let options: ExtractRayWordPathsOptions | undefined;

  if (isParamsObject(raysOrParams)) {
    rays = raysOrParams.rays;
    if (raysOrParams.minLen !== undefined) minLen = raysOrParams.minLen;
    if (raysOrParams.maxLen !== undefined) maxLen = raysOrParams.maxLen;
    options = raysOrParams.options;
  } else {
    rays = raysOrParams;
    if (maybeMinLen !== undefined) minLen = maybeMinLen;
    if (maybeMaxLen !== undefined) maxLen = maybeMaxLen;
    options = maybeOptions;
  }

  const seenPaths = new Set<string>();
  const wordPaths: ExtractedWordPath[] = [];
  const shouldLookup = options?.lookupLexicon ?? true;
  const lang = options?.language ?? "hebrew";

  for (const ray of rays) {
    const rayLen = ray.coordinates.length;
    for (let len = minLen; len <= Math.min(maxLen, rayLen); len++) {
      for (let start = 0; start <= rayLen - len; start++) {
        const subCoords = ray.coordinates.slice(start, start + len);
        const pathKey = subCoords.map(c => `${c.row},${c.col}`).join("->");

        if (seenPaths.has(pathKey)) continue;
        seenPaths.add(pathKey);

        const subChars = ray.characters.slice(start, start + len);
        const subValues = ray.values.slice(start, start + len);
        const word = subChars.join("");
        const orthographicWord = lang === "hebrew" ? normalizeHebrewOrthography(word) : word;
        const gematriaSum = bilinearSum({ matrix: [subValues] }).total;

        const seqParts = subChars.map((c, i) => `${c}: ${subValues[i]}`).join(" + ");
        const numericalSequence = `[ ${seqParts} ] = ${gematriaSum}`;

        let hebrewMatches: LexiconMatchSummary[] = [];
        let aramaicMatches: LexiconMatchSummary[] = [];
        let greekMatches: LexiconMatchSummary[] = [];

        if (shouldLookup) {
          if (lang === "greek") {
            greekMatches = lookupDirectGreekLexicon(word, options?.lexiconInstance);
          } else {
            hebrewMatches = lookupDirectLexicon(word, "hebrew", options?.lexiconInstance);
            aramaicMatches = lookupDirectLexicon(word, "aramaic", options?.lexiconInstance);
          }
        }

        const firstDef =
          hebrewMatches[0]?.definition ||
          aramaicMatches[0]?.definition ||
          greekMatches[0]?.definition ||
          "";
        const firstLemma =
          hebrewMatches[0]?.lemma ||
          aramaicMatches[0]?.lemma ||
          greekMatches[0]?.lemma ||
          "";
        const semanticCluster = getSemanticCluster(word, firstLemma, firstDef);

        wordPaths.push({
          word,
          orthographicWord,
          length: len,
          rayId: ray.id,
          rayName: ray.name,
          direction: ray.direction,
          algorithmType: ray.algorithmType,
          triangleGeometry: ray.triangleGeometry,
          coordinates: subCoords,
          values: subValues,
          gematriaSum,
          numericalSequence,
          semanticCluster,
          hebrewMatches,
          aramaicMatches,
          greekMatches,
          hasDictionaryMatch:
            hebrewMatches.length > 0 || aramaicMatches.length > 0 || greekMatches.length > 0
        });
      }
    }
  }

  return wordPaths;
}
