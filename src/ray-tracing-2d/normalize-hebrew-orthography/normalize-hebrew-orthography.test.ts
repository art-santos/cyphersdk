import { describe, it, expect } from "bun:test";
import { normalizeHebrewOrthography } from "./normalize-hebrew-orthography.ts";

describe("normalizeHebrewOrthography", () => {
  it("returns empty string for empty input", () => {
    expect(normalizeHebrewOrthography("")).toBe("");
  });

  it("converts medial letters at the end of word to sofit forms", () => {
    expect(normalizeHebrewOrthography("מלך")).toBe("מלך");
    expect(normalizeHebrewOrthography("מלכ")).toBe("מלך");
    expect(normalizeHebrewOrthography("שלמ")).toBe("שלם");
    expect(normalizeHebrewOrthography("כנ")).toBe("כן");
    expect(normalizeHebrewOrthography("כספ")).toBe("כסף");
    expect(normalizeHebrewOrthography("ארצ")).toBe("ארץ");
  });

  it("converts final letters (sofit) at non-final positions to medial forms", () => {
    expect(normalizeHebrewOrthography("םלך")).toBe("מלך");
    expect(normalizeHebrewOrthography("ןהר")).toBe("נהר");
    expect(normalizeHebrewOrthography("ףרי")).toBe("פרי");
    expect(normalizeHebrewOrthography("ץבא")).toBe("צבא");
    expect(normalizeHebrewOrthography("ךלב")).toBe("כלב");
  });

  it("normalizes internal sofit letters and terminal medial letters simultaneously", () => {
    // םלכ -> מלך
    expect(normalizeHebrewOrthography("םלכ")).toBe("מלך");
    // ףרנ -> פרן
    expect(normalizeHebrewOrthography("ףרנ")).toBe("פרן");
  });

  it("supports parameter object invocation", () => {
    expect(normalizeHebrewOrthography({ word: "שלמ" })).toBe("שלם");
  });
});
