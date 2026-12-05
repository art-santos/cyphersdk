import type {
  ExtractedWordPath,
  LexiconMatchSummary
} from "../../ray-tracing-2d/index.ts";

/**
 * Formats a clean boxed ASCII word card with word, orthography, gematria,
 * letter-by-letter numerical sequence, trajectory, algorithm, geometry, and dictionary entries.
 */
export function formatWordCard(
  wp: ExtractedWordPath,
  matches: readonly LexiconMatchSummary[]
): string {
  const lines: string[] = [];
  const coordsStr = wp.coordinates.map(c => `(${c.row},${c.col})`).join("->");
  const orthoNote =
    wp.orthographicWord && wp.orthographicWord !== wp.word
      ? ` (orthographic: ${wp.orthographicWord})`
      : "";

  lines.push(`    ┌────────────────────────────────────────────────────────────────────────────`);
  lines.push(`    │ • ${wp.word}${orthoNote}`.padEnd(58, " ") + `Gematria: ${wp.gematriaSum.toString().padStart(4, " ")} │`);
  lines.push(`    ├────────────────────────────────────────────────────────────────────────────`);
  lines.push(`    │   Numerical Sequence: ${wp.numericalSequence}`);
  lines.push(`    │   Trajectory:         ${wp.rayName} (${coordsStr})`);
  lines.push(`    │   Algorithm:          [${wp.algorithmType}]`);
  if (wp.triangleGeometry) {
    lines.push(`    │   Geometry:           [${wp.triangleGeometry.label}] (Apex Angle: ${wp.triangleGeometry.apexAngleDegrees}°)`);
  }
  if (wp.semanticCluster) {
    lines.push(`    │   Semantic Family:    ${wp.semanticCluster}`);
  }
  lines.push(`    │   Lexicon Matches:`);
  for (const m of matches.slice(0, 3)) {
    const id = m.strongNumber ? ` [${m.strongNumber}]` : "";
    const cleanDef = m.definition.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const shortDef = cleanDef.length > 70 ? `${cleanDef.slice(0, 67)}...` : cleanDef;
    lines.push(`    │     - ${m.lemma}${id}: ${shortDef}`);
  }
  lines.push(`    └────────────────────────────────────────────────────────────────────────────\n`);

  return lines.join("\n");
}
