import { describe, expect, it } from "bun:test";
import { renderTerminalProjections } from "./index.ts";

describe("renderTerminalProjections", () => {
  it("should return an object with all required string projections", () => {
    const result = renderTerminalProjections();

    expect(typeof result).toBe("object");
    expect(typeof result.cubeSlicesAscii).toBe("string");
    expect(result.cubeSlicesAscii.length).toBeGreaterThan(50);
    expect(typeof result.keystoneMatrixAscii).toBe("string");
    expect(result.keystoneMatrixAscii.length).toBeGreaterThan(50);
    expect(typeof result.templeDecompositionAscii).toBe("string");
    expect(result.templeDecompositionAscii.length).toBeGreaterThan(50);
    expect(typeof result.fullReport).toBe("string");
    expect(result.fullReport.length).toBeGreaterThan(200);
  });

  it("should format cubeSlicesAscii with all 3 layers, centroid Ο, and layer sums", () => {
    const result = renderTerminalProjections();

    expect(result.cubeSlicesAscii).toMatch(/Layer 0/i);
    expect(result.cubeSlicesAscii).toMatch(/Layer 1/i);
    expect(result.cubeSlicesAscii).toMatch(/Layer 2/i);
    expect(result.cubeSlicesAscii).toContain("Ο");
    expect(result.cubeSlicesAscii).toContain("5057");
    expect(result.cubeSlicesAscii).toContain("Layer 0 Sum: 1689");
    expect(result.cubeSlicesAscii).toContain("Layer 1 Sum: 1218");
    expect(result.cubeSlicesAscii).toContain("Layer 2 Sum: 2150");
  });

  it("should include 4 space diagonals passing through centroid by default", () => {
    const result = renderTerminalProjections();

    expect(result.cubeSlicesAscii).toMatch(/Space Diagonals/i);
    expect(result.cubeSlicesAscii).toContain("478");
    expect(result.cubeSlicesAscii).toContain("371");
    expect(result.cubeSlicesAscii).toContain("970");
    expect(result.cubeSlicesAscii).toContain("540");
  });

  it("should omit space diagonals when includeDiagonals is false", () => {
    const result = renderTerminalProjections({ includeDiagonals: false });

    expect(result.cubeSlicesAscii).not.toMatch(/Space Diagonals Passing Through Centroid/i);
  });

  it("should format keystoneMatrixAscii displaying 4x4 matrix and Keystone cell (0, 2)ת", () => {
    const result = renderTerminalProjections();

    expect(result.keystoneMatrixAscii).toContain("ת");
    expect(result.keystoneMatrixAscii).toContain("400");
    expect(result.keystoneMatrixAscii).toContain("3916");
    expect(result.keystoneMatrixAscii).toMatch(/\*\[ת\]:400\*|\*\[ת\]\*|ת:400/);
    expect(result.keystoneMatrixAscii).toMatch(/Row 0/);
    expect(result.keystoneMatrixAscii).toMatch(/Row 3/);
  });

  it("should format templeDecompositionAscii with 12 outer wall cells (3174) and 4 inner cells (742)", () => {
    const result = renderTerminalProjections();

    expect(result.templeDecompositionAscii).toContain("Outer Wall (12 Perimeter Gates)");
    expect(result.templeDecompositionAscii).toContain("3794");
    expect(result.templeDecompositionAscii).toContain("3174");
    expect(result.templeDecompositionAscii).toContain("Inner Sanctuary");
    expect(result.templeDecompositionAscii).toContain("122");
    expect(result.templeDecompositionAscii).toContain("742");
    expect(result.templeDecompositionAscii).toContain("3916");
    expect(result.templeDecompositionAscii).toContain("620");
    expect(result.templeDecompositionAscii).toContain("אַפָּא אֱמֶת וְאָמֵן");
  });

  it("should format fullReport integrating all projections and dual-seal total 8973", () => {
    const result = renderTerminalProjections();

    expect(result.fullReport).toContain("8973");
    expect(result.fullReport).toContain("5057");
    expect(result.fullReport).toContain("3916");
    expect(result.fullReport).toContain(result.cubeSlicesAscii);
    expect(result.fullReport).toContain(result.keystoneMatrixAscii);
    expect(result.fullReport).toContain(result.templeDecompositionAscii);
  });

  it("should support ANSI color highlighting when color option is true", () => {
    const plainResult = renderTerminalProjections({ color: false });
    expect(plainResult.fullReport).not.toContain("\x1b[");

    const colorResult = renderTerminalProjections({ color: true });
    expect(colorResult.fullReport).toContain("\x1b[");
    expect(colorResult.fullReport).toContain("\x1b[0m");
  });

  it("should be deterministic across multiple executions", () => {
    const run1 = renderTerminalProjections();
    const run2 = renderTerminalProjections();

    expect(run1.cubeSlicesAscii).toBe(run2.cubeSlicesAscii);
    expect(run1.keystoneMatrixAscii).toBe(run2.keystoneMatrixAscii);
    expect(run1.templeDecompositionAscii).toBe(run2.templeDecompositionAscii);
    expect(run1.fullReport).toBe(run2.fullReport);
  });
});
