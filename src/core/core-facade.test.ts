import { describe, it, expect } from "bun:test";
import {
  CipherWord,
  WordGroup,
  Phrase,
  newPhrase,
  safeMod22,
} from "./index.ts";

describe("Core Domain Facade Barrel Export", () => {
  it("Scenario 1: Named Class & Factory Exports", () => {
    expect(typeof CipherWord).toBe("function");
    expect(typeof WordGroup).toBe("function");
    expect(typeof Phrase).toBe("function");
    expect(typeof newPhrase).toBe("function");
    expect(typeof safeMod22).toBe("function");
  });

  it("Scenario 2: End-to-End Pipeline Interoperability", () => {
    const phrase = newPhrase("שלום עולם");
    expect(phrase.wordCount).toBe(2);

    const wordGroup = phrase.toWordGroup();
    expect(wordGroup.wordCount).toBe(2);

    const firstWord = wordGroup.at(0);
    expect(firstWord).toBeDefined();
    expect(firstWord instanceof CipherWord).toBe(true);

    // Assert safe modulo Ring Z/22Z
    const rawVal = firstWord!.at(0)!;
    const residue = safeMod22(rawVal);
    expect(residue).toBe(rawVal % 22);
  });

  it("Scenario 3: Typecheck Surface Verification", () => {
    const w = new CipherWord([1, 2, 3]);
    const g = new WordGroup([w]);
    const p = new Phrase("test", g.toMatrix());

    expect(p.matrix.length).toBe(1);
    expect(p.matrix[0]).toEqual([1, 2, 3]);
  });
});
