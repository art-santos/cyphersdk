import { describe, it, expect } from "bun:test";
import {
  formatPhrasesDocument,
  CANONICAL_PHRASES_DOCUMENT_TEMPLATE,
} from "./format-phrases-document.ts";

describe("formatPhrasesDocument", () => {
  it("should export non-empty CANONICAL_PHRASES_DOCUMENT_TEMPLATE", () => {
    expect(typeof CANONICAL_PHRASES_DOCUMENT_TEMPLATE).toBe("string");
    expect(CANONICAL_PHRASES_DOCUMENT_TEMPLATE.length).toBeGreaterThan(500);
  });

  it("should format comprehensive phrases document containing oracle, Hamiltonian ribbons, and 46 pairs", () => {
    const doc = formatPhrasesDocument();

    expect(typeof doc).toBe("string");
    expect(doc.length).toBeGreaterThan(500);

    // Header and metadata
    expect(doc).toMatch(/Revelation|22:21|3916|Canonical Phrases/i);

    // Part 1: Closed-Loop Eulerian Circuit
    expect(doc).toMatch(/Eulerian|Closed-Loop/i);
    expect(doc).toContain("4144");
    expect(doc).toContain("נְאֻם מָרָן");

    // Part 2: Hamiltonian Serpents
    expect(doc).toMatch(/Hamiltonian|Serpent/i);
    expect(doc).toContain("מרנףםפאמףמאזנתזף");
    expect(doc).toContain("נזםףנפאתזמארממףף");
    expect(doc).toContain("ףףממראמזתאפנףםזנ");
    expect(doc).toContain("זמארנפאת");

    // Part 6: 46 Pairs Catalog
    expect(doc).toMatch(/Catalog|46/i);
    expect(doc).toContain("נְאֻם מָרָן");
    expect(doc).toContain("מַתָּת תִּרְפָּא");
  });

  it("should accept custom template override via parameter object", () => {
    const customTemplate = "CUSTOM CANONICAL TEMPLATE FOR TEST";
    const result = formatPhrasesDocument({ template: customTemplate });
    expect(result).toBe(customTemplate);
  });
});
