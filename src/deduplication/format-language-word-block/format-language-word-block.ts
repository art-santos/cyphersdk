import type {
  ExtractedWordPath,
  LexiconMatchSummary
} from "../../ray-tracing-2d/index.ts";
import { formatWordCard } from "../format-word-card/index.ts";
import type { WordBlockLanguage } from "./format-language-word-block.types.ts";

/**
 * Formats a dedicated block for a single language, organized hierarchically by word length
 * and grouped into semantic clusters / root families.
 */
export function formatLanguageWordBlock(
  paths: readonly ExtractedWordPath[],
  language: WordBlockLanguage,
  minLen = 3,
  maxLen = 4
): string[] {
  const lines: string[] = [];
  const langKey =
    language === "hebrew"
      ? "hebrewMatches"
      : language === "aramaic"
      ? "aramaicMatches"
      : "greekMatches";
  const langTitle = language.toUpperCase();

  const matchingPaths = paths.filter(p => {
    const m = p[langKey];
    return m && m.length > 0 && p.length >= minLen && p.length <= maxLen;
  });

  lines.push(`----------------------------------------------------------------------`);
  lines.push(`${langTitle} VERIFIED WORDS (Lengths ${minLen}-${maxLen} - ${matchingPaths.length} path occurrences):`);
  lines.push(`----------------------------------------------------------------------`);

  if (matchingPaths.length === 0) {
    lines.push(`  (No direct ${language} lexicon matches of lengths ${minLen}-${maxLen} found for this branch)\n`);
    return lines;
  }

  for (let len = maxLen; len >= minLen; len--) {
    const pathsOfLen = matchingPaths.filter(p => p.length === len);

    const uniqueWordMap = new Map<string, ExtractedWordPath>();
    for (const p of pathsOfLen) {
      if (!uniqueWordMap.has(p.word)) {
        uniqueWordMap.set(p.word, p);
      }
    }

    lines.push(`\n  ======================================================================`);
    lines.push(`  ${len}-LETTER ${langTitle} WORDS (${uniqueWordMap.size} unique words, ${pathsOfLen.length} path occurrences)`);
    lines.push(`  ======================================================================\n`);

    if (uniqueWordMap.size === 0) {
      lines.push(`    (None found)\n`);
      continue;
    }

    const clusterMap = new Map<string, ExtractedWordPath[]>();
    for (const p of uniqueWordMap.values()) {
      const cluster = p.semanticCluster || "General Vocabulary";
      if (!clusterMap.has(cluster)) {
        clusterMap.set(cluster, []);
      }
      clusterMap.get(cluster)!.push(p);
    }

    for (const [clusterName, clusterWords] of clusterMap.entries()) {
      lines.push(`  --- Semantic Family: ${clusterName} (${clusterWords.length} words) ---`);
      for (const p of clusterWords) {
        const matches = (p[langKey] || []) as LexiconMatchSummary[];
        lines.push(formatWordCard(p, matches));
      }
    }
  }

  return lines;
}
