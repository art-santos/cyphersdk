import { describe, it, expect } from "bun:test";
import { normalizeDiplomaticUncial } from "./normalize-diplomatic-uncial.ts";

describe("normalizeDiplomaticUncial", () => {
  it("strips editorial brackets, dots, lacuna markers, and numbers", () => {
    expect(normalizeDiplomaticUncial("[ΜΕΤΑ] ΤΩΝ. [Α]ΓΙΩΝ.")).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝ");
  });

  it("normalizes lunate sigmas and lowercase variants to uncial Σ", () => {
    expect(normalizeDiplomaticUncial("ϲαρξ εγενετο")).toBe("ΣΑΡΞΕΓΕΝΕΤΟ");
    expect(normalizeDiplomaticUncial("ΕΠΙΦΑΝΕΙΑC")).toBe("ΕΠΙΦΑΝΕΙΑΣ");
  });

  it("handles nomina sacra overline markers and punctuation", () => {
    expect(normalizeDiplomaticUncial("Ι̅Υ̅ Χ̅Υ̅")).toBe("ΙΥΧΥ");
  });

  it("removes combining diacritical marks", () => {
    expect(normalizeDiplomaticUncial("μετὰ τῶν ἁγίων")).toBe("ΜΕΤΑΤΩΝΑΓΙΩΝ");
  });
});
