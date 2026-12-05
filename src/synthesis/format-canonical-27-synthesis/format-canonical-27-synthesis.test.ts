import { describe, it, expect } from "bun:test";
import { formatCanonical27Synthesis } from "./format-canonical-27-synthesis.ts";

describe("formatCanonical27Synthesis", () => {
  it("should contain the 4 parts and canonical 27 words", () => {
    const report = formatCanonical27Synthesis();
    expect(report).toContain("CANONICAL 27-WORD CRYPTOGRAPHIC SYNTHESIS");
    expect(report).toContain("PART 1: THE 11 GREEK WORDS");
    expect(report).toContain("ΜΕΤΑ");
    expect(report).toContain("ΤΩΝ");
    expect(report).toContain("ΑΜΗΝ");
    expect(report).toContain("ΝΗΜΑ");
    expect(report).toContain("ΓΙΩΝ");
    expect(report).toContain("PART 2: THE 12 HEBREW DIRECTIONAL WORDS");
    expect(report).toContain("מרנ");
    expect(report).toContain("רמז");
    expect(report).toContain("פאת");
    expect(report).toContain("נזם");
    expect(report).toContain("PART 3: THE 4 HEBREW SNAKE PATH WORDS");
    expect(report).toContain("תרפא");
    expect(report).toContain("מתת");
    expect(report).toContain("PART 4: THE HEBREW TRIANGLE WORDS");
    expect(report).toContain("פתם");
    expect(report).toContain("רפת");
  });
});
