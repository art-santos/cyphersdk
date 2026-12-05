import { describe, expect, it } from "bun:test";
import { cyphersdk } from "../../src/sdk.ts";
import { solveRevelation2221 } from "./index.ts";

describe("Revelation 22:21 Dynamic Pipeline & Word Isolation", () => {
  it("computes all properties dynamically through the SDK without hardcoded constants", () => {
    const solution = solveRevelation2221();

    expect(solution.normalizedUncial).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝΑΜΗΝ");
    expect(solution.greek.totalSum).toBeGreaterThan(0);
    expect(solution.hebrew.totalSum).toBeGreaterThan(0);

    // Traces are computed deterministically via SDK
    expect(solution.hebrew.trace.trace).toBe(
      solution.hebrew.trace.diagonal.reduce((a, b) => a + b, 0)
    );
    expect(solution.hebrew.antiTrace.antitrace).toBe(
      solution.hebrew.antiTrace.antidiagonal.reduce((a, b) => a + b, 0)
    );

    // Word isolation via SDK
    const patarIsolation = cyphersdk.isolateWord({
      matrix: solution.hebrew.matrix,
      word: "פתר",
      numericalGrid: solution.hebrew.numericalGrid,
    });

    const remezIsolation = cyphersdk.isolateWord({
      matrix: solution.hebrew.matrix,
      word: "רמז",
      numericalGrid: solution.hebrew.numericalGrid,
    });

    expect(patarIsolation.primaryPath).not.toBeNull();
    expect(remezIsolation.primaryPath).not.toBeNull();
    expect(patarIsolation.isContiguousWith(remezIsolation)).toBe(true);
  });
});
