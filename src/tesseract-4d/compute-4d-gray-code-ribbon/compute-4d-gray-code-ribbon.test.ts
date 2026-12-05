import { describe, expect, it } from "bun:test";
import { compute4DGrayCodeRibbon } from "./compute-4d-gray-code-ribbon.ts";
import {
  GRAY_CODE_RIBBON_SUM,
  KEYSTONE_INDEX,
} from "./compute-4d-gray-code-ribbon.types.ts";
import { getTesseractVertices } from "../get-tesseract-vertices/index.ts";

function bitHammingDistance(a: number, b: number): number {
  let diff = a ^ b;
  let count = 0;
  while (diff > 0) {
    count += diff & 1;
    diff >>= 1;
  }
  return count;
}

describe("compute4DGrayCodeRibbon", () => {
  it("should generate a 16-step Hamiltonian cycle visiting every vertex 0..15 exactly once", () => {
    const ribbon = compute4DGrayCodeRibbon();

    expect(ribbon).toBeDefined();
    expect(ribbon.sequence.length).toBe(16);
    expect(new Set(ribbon.sequence).size).toBe(16);
    for (let i = 0; i < 16; i++) {
      expect(ribbon.sequence.includes(i)).toBe(true);
    }
    expect(ribbon.isHamiltonianCycle).toBe(true);
  });

  it("should ensure every consecutive transition in ribbon has Hamming distance strictly 1", () => {
    const ribbon = compute4DGrayCodeRibbon();

    for (let i = 0; i < 15; i++) {
      const u = ribbon.sequence[i]!;
      const v = ribbon.sequence[i + 1]!;
      expect(bitHammingDistance(u, v)).toBe(1);
    }
    expect(ribbon.allStepsHammingOne).toBe(true);
  });

  it("should close the Hamiltonian cycle with Hamming distance 1 between step 15 and step 0", () => {
    const ribbon = compute4DGrayCodeRibbon();

    const u = ribbon.sequence[15]!;
    const v = ribbon.sequence[0]!;
    expect(bitHammingDistance(u, v)).toBe(1);
    expect(ribbon.isHamiltonianCycle).toBe(true);
  });

  it("should conserve total gematria sum 3916 along the ribbon", () => {
    const ribbon = compute4DGrayCodeRibbon();

    expect(ribbon.totalGematriaSum).toBe(GRAY_CODE_RIBBON_SUM);
    const sum = ribbon.values.reduce((a, b) => a + b, 0);
    expect(sum).toBe(GRAY_CODE_RIBBON_SUM);
  });

  it("should anchor ribbon sequence starting at Keystone Tav index 2 when startAtKeystone is true", () => {
    const ribbon = compute4DGrayCodeRibbon(true);

    expect(ribbon.sequence[0]).toBe(KEYSTONE_INDEX);
    expect(ribbon.letters[0]).toBe("ת");
    expect(ribbon.values[0]).toBe(400);
    expect(ribbon.startsAtKeystone).toBe(true);
    expect(ribbon.sequence.length).toBe(16);
    expect(new Set(ribbon.sequence).size).toBe(16);
    expect(ribbon.totalGematriaSum).toBe(GRAY_CODE_RIBBON_SUM);
  });

  it("should support startAtKeystone = false starting at vertex 0", () => {
    const ribbon = compute4DGrayCodeRibbon(false);

    expect(ribbon.sequence[0]).toBe(0);
    expect(ribbon.startsAtKeystone).toBe(false);
    expect(ribbon.isHamiltonianCycle).toBe(true);
    expect(ribbon.allStepsHammingOne).toBe(true);
    expect(ribbon.totalGematriaSum).toBe(GRAY_CODE_RIBBON_SUM);
  });

  it("should alternate bit parity across every consecutive step in the ribbon", () => {
    const ribbon = compute4DGrayCodeRibbon();

    const parities = ribbon.sequence.map((idx) => {
      let bits = 0;
      for (let b = 0; b < 4; b++) bits += (idx >> b) & 1;
      return bits % 2;
    });

    for (let i = 0; i < 15; i++) {
      expect(parities[i]).not.toBe(parities[i + 1]);
    }
  });

  it("should support parameter object input signature", () => {
    const customVerts = getTesseractVertices();
    const ribbon = compute4DGrayCodeRibbon({
      startAtKeystone: true,
      vertices: customVerts,
    });

    expect(ribbon.sequence[0]).toBe(2);
    expect(ribbon.totalGematriaSum).toBe(3916);
    expect(ribbon.vertices?.length).toBe(16);
  });
});
