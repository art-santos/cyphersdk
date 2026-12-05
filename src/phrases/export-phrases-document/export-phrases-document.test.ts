import { describe, it, expect } from "bun:test";
import { existsSync, unlinkSync, readFileSync } from "node:fs";
import {
  exportPhrasesDocument,
  DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS,
} from "./export-phrases-document.ts";

describe("exportPhrasesDocument", () => {
  it("should export default target paths constant", () => {
    expect(DEFAULT_PHRASES_DOCUMENT_TARGET_PATHS).toEqual([
      "phrases.txt",
      "ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt",
    ]);
  });

  it("should export phrases document to custom file path and verify file contents", () => {
    const testExportPath = "/tmp/test_phrases_export_subtask.txt";

    try {
      if (existsSync(testExportPath)) {
        unlinkSync(testExportPath);
      }

      const paths = exportPhrasesDocument([testExportPath]);
      expect(paths).toEqual([testExportPath]);
      expect(existsSync(testExportPath)).toBe(true);

      const content = readFileSync(testExportPath, "utf-8");
      expect(content.length).toBeGreaterThan(500);
      expect(content).toContain("4144");
      expect(content).toContain("מרנףםפאמףמאזנתזף");
      expect(content).toContain("נְאֻם מָרָן");
    } finally {
      if (existsSync(testExportPath)) {
        unlinkSync(testExportPath);
      }
    }
  });

  it("should support parameter object with custom content", () => {
    const testExportPath = "/tmp/test_phrases_custom_content.txt";
    const customContent = "Custom Content for ULMM Phrasal Document";

    try {
      if (existsSync(testExportPath)) {
        unlinkSync(testExportPath);
      }

      const paths = exportPhrasesDocument({
        targetPaths: [testExportPath],
        content: customContent,
      });

      expect(paths).toEqual([testExportPath]);
      expect(existsSync(testExportPath)).toBe(true);

      const content = readFileSync(testExportPath, "utf-8");
      expect(content).toBe(customContent);
    } finally {
      if (existsSync(testExportPath)) {
        unlinkSync(testExportPath);
      }
    }
  });

  it("should return frozen immutable array of written file paths", () => {
    const testExportPath = "/tmp/test_phrases_frozen.txt";
    try {
      const paths = exportPhrasesDocument({
        targetPaths: [testExportPath],
        content: "frozen test",
      });
      expect(Object.isFrozen(paths)).toBe(true);
    } finally {
      if (existsSync(testExportPath)) {
        unlinkSync(testExportPath);
      }
    }
  });
});
