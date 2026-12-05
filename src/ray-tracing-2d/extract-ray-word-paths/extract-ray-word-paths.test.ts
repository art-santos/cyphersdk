import { describe, it, expect } from "bun:test";
import { traceGeometricRays } from "../trace-geometric-rays/index.ts";
import {
  extractRayWordPaths,
  getSemanticCluster,
  resolveAndCleanDefinition,
  lookupDirectGreekLexicon
} from "./extract-ray-word-paths.ts";

describe("extractRayWordPaths", () => {
  const canonicalHebrewMatrix = [
    ["ף", "ז", "ת", "נ"],
    ["ף", "מ", "א", "ז"],
    ["מ", "א", "פ", "ם"],
    ["מ", "ר", "נ", "ף"]
  ];

  it("extracts word paths of lengths 2, 3, and 4 from geometric rays", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");
    const wordPaths = extractRayWordPaths(rays, 2, 4);

    expect(wordPaths.length).toBeGreaterThan(0);
    expect(wordPaths.some(w => w.word === "ראמז")).toBe(true);
    expect(wordPaths.some(w => w.word === "זאם")).toBe(true);
    expect(wordPaths.some(w => w.word === "ממת")).toBe(true);
  });

  it("calculates bilinear gematria sum and formatted numerical sequence", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");
    const wordPaths = extractRayWordPaths(rays, 4, 4);
    const remez = wordPaths.find(w => w.word === "ראמז");

    expect(remez).toBeDefined();
    expect(remez!.gematriaSum).toBe(248);
    expect(remez!.numericalSequence).toContain("[ ר: 200 + א: 1 + מ: 40 + ז: 7 ] = 248");
  });

  it("deduplicates identical coordinate subpaths across overlapping scans", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");
    const wordPaths = extractRayWordPaths(rays, 2, 4);

    const pathKeys = new Set<string>();
    for (const w of wordPaths) {
      const key = w.coordinates.map(c => `${c.row},${c.col}`).join("->");
      expect(pathKeys.has(key)).toBe(false);
      pathKeys.add(key);
    }
  });

  it("classifies semantic clusters correctly", () => {
    expect(getSemanticCluster("רמז", "רֶמֶז", "hint, riddle, cipher")).toBe(
      "Divine Mystery, Prophecy & Revelation"
    );
    expect(getSemanticCluster("תרפא", "רְפָאָה", "cure, healing")).toBe(
      "Comfort, Restoration & Healing"
    );
    expect(getSemanticCluster("נפש", "נֶפֶשׁ", "living creature, soul")).toBe(
      "Life, Breath, Soul & Mind"
    );
    expect(getSemanticCluster("גשם", "גֶּשֶׁם", "rain, shower")).toBe(
      "Creation, Nature & Physical Elements"
    );
    expect(getSemanticCluster("זעם", "זַעַם", "wrath, indignation")).toBe(
      "Admonition, Judgment, Wrath & Covenant"
    );
    expect(getSemanticCluster("בלל", "", "")).toBe(
      "General Vocabulary & Linguistic Particles"
    );
  });

  it("cleans definitions and resolves cross references", () => {
    expect(resolveAndCleanDefinition("  ch. part. , a thing  ")).toBe("a thing");
    expect(resolveAndCleanDefinition("( cmp. latin ) word")).toBe("word");
  });

  it("supports Greek language extraction and Greek lexicon lookup", () => {
    const greekMatrix = [
      ["Μ", "Ε", "Τ", "Α"],
      ["Τ", "Ω", "Ν", "Α"],
      ["Γ", "Ι", "Ω", "Ν"],
      ["Α", "Μ", "Η", "Ν"]
    ];
    const rays = traceGeometricRays(greekMatrix, "greek");
    const paths = extractRayWordPaths(rays, 2, 4, { language: "greek" });

    expect(paths.length).toBeGreaterThan(0);
    const meta = paths.find(p => p.word === "ΜΕΤΑ");
    expect(meta).toBeDefined();
    expect(meta?.greekMatches).toBeDefined();
  });

  it("supports parameter object invocation", () => {
    const rays = traceGeometricRays(canonicalHebrewMatrix, "hebrew");
    const paths = extractRayWordPaths({
      rays,
      minLen: 3,
      maxLen: 3
    });
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.every(p => p.length === 3)).toBe(true);
  });
});
