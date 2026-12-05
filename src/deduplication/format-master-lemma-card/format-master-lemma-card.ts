import type { MasterLemmaCard } from "./format-master-lemma-card.types.ts";

/**
 * Formats a consolidated Master Lemma Card with aggregated surface forms, gematria values,
 * tier classification, and all preserved coordinate sub-trajectories.
 */
export function formatMasterLemmaCard(card: MasterLemmaCard): string {
  const lines: string[] = [];
  const strongStr = card.strongNumber ? ` [${card.strongNumber}]` : "";
  const tierLabels: Record<number, string> = {
    1: "Tier 1: Linear Rays",
    2: "Tier 2: Serpent Ribbon",
    3: "Tier 3: Symmetrical Polygons",
    4: "Tier 4: ELS Skips"
  };

  lines.push(`  ╔══════════════════════════════════════════════════════════════════════════════`);
  lines.push(`  ║ MASTER LEMMA: ${card.rootWord} (${card.lemma})${strongStr}`.padEnd(79, " ") + `║`);
  lines.push(`  ╠══════════════════════════════════════════════════════════════════════════════`);
  lines.push(`  ║ Classification:    ${tierLabels[card.tier] ?? `Tier ${card.tier}`}`);
  lines.push(`  ║ Surface Spellings: ${card.surfaceForms.join(", ")}`);
  lines.push(`  ║ Gematria Values:   ${card.gematriaValues.join(", ")}`);
  if (card.semanticCluster) {
    lines.push(`  ║ Semantic Cluster:  ${card.semanticCluster}`);
  }
  if (card.definition) {
    const cleanDef = card.definition.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    lines.push(`  ║ Definition:        ${cleanDef}`);
  }
  lines.push(`  ║ Sub-trajectories:  ${card.occurrences.length} distinct grid paths`);
  lines.push(`  ╟──────────────────────────────────────────────────────────────────────────────`);

  for (let i = 0; i < card.occurrences.length; i++) {
    const p = card.occurrences[i]!;
    const coordsStr = p.coordinates.map(c => `(${c.row},${c.col})`).join("->");
    lines.push(`  ║  ${i + 1}. [${p.word}] ${p.numericalSequence} | ${p.rayName} (${coordsStr})`);
  }
  lines.push(`  ╚══════════════════════════════════════════════════════════════════════════════\n`);

  return lines.join("\n");
}
