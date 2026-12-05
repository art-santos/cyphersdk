import { describe, expect, it } from "bun:test";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { exportVisualizerArtifacts } from "./index.ts";

describe("exportVisualizerArtifacts", () => {
  it("should write SVG, HTML, and terminal artifacts to target output directory", () => {
    const testDir = `/tmp/test_vis_artifacts_${Date.now()}`;

    try {
      const result = exportVisualizerArtifacts(testDir);

      expect(result.outputDir).toBe(testDir);
      expect(existsSync(result.htmlPath)).toBe(true);
      expect(existsSync(result.keystoneSvgPath)).toBe(true);
      expect(existsSync(result.cubeSvgPath)).toBe(true);
      expect(result.terminalPath !== undefined && existsSync(result.terminalPath)).toBe(true);

      const htmlContent = readFileSync(result.htmlPath, "utf-8");
      expect(htmlContent).toContain("<!DOCTYPE html>");
      expect(htmlContent).toContain("viewport");

      const keystoneContent = readFileSync(result.keystoneSvgPath, "utf-8");
      expect(keystoneContent).toContain("<svg");
      expect(keystoneContent).toContain("3916");

      const cubeContent = readFileSync(result.cubeSvgPath, "utf-8");
      expect(cubeContent).toContain("<svg");
      expect(cubeContent).toContain("5057");

      if (result.terminalPath) {
        const terminalContent = readFileSync(result.terminalPath, "utf-8");
        expect(terminalContent).toContain("LINE 1: 3D CUBE OF GRACE");
        expect(terminalContent).toContain("3916");
        expect(terminalContent).toContain("8973");
      }
    } finally {
      if (existsSync(testDir)) {
        rmSync(testDir, { recursive: true, force: true });
      }
    }
  });

  it("should support parameter object invocation { outputDir, ... }", () => {
    const testDir = `/tmp/test_vis_params_${Date.now()}`;

    try {
      const result = exportVisualizerArtifacts({
        outputDir: testDir,
        htmlFilename: "custom_seal.html",
        keystoneSvgFilename: "custom_keystone.svg",
        cubeSvgFilename: "custom_cube.svg",
        terminalFilename: "custom_terminal.txt",
        templeMode: true
      });

      expect(result.htmlPath).toBe(join(testDir, "custom_seal.html"));
      expect(result.keystoneSvgPath).toBe(join(testDir, "custom_keystone.svg"));
      expect(result.cubeSvgPath).toBe(join(testDir, "custom_cube.svg"));
      expect(result.terminalPath).toBe(join(testDir, "custom_terminal.txt"));

      expect(existsSync(result.htmlPath)).toBe(true);
      expect(existsSync(result.keystoneSvgPath)).toBe(true);
      expect(existsSync(result.cubeSvgPath)).toBe(true);
      expect(result.terminalPath !== undefined && existsSync(result.terminalPath)).toBe(true);

      const keystoneContent = readFileSync(result.keystoneSvgPath, "utf-8");
      expect(keystoneContent).toContain("TEMPLE ARCHITECTURE SEAL");
    } finally {
      if (existsSync(testDir)) {
        rmSync(testDir, { recursive: true, force: true });
      }
    }
  });

  it("should export MathBox explorer HTML when mathboxFilename is provided", () => {
    const testDir = `/tmp/test_vis_mathbox_${Date.now()}`;

    try {
      const result = exportVisualizerArtifacts(testDir, {
        mathboxFilename: "mathbox_seal_explorer.html"
      });

      expect(result.mathboxPath).toBe(join(testDir, "mathbox_seal_explorer.html"));
      expect(result.mathboxPath !== undefined && existsSync(result.mathboxPath)).toBe(true);

      if (result.mathboxPath) {
        const mathboxContent = readFileSync(result.mathboxPath, "utf-8");
        expect(mathboxContent).toContain("<!DOCTYPE html>");
        expect(mathboxContent).toContain("mathbox");
        expect(mathboxContent).toContain("Pattern Inspector");
      }
    } finally {
      if (existsSync(testDir)) {
        rmSync(testDir, { recursive: true, force: true });
      }
    }
  });

  it("should create non-existent directories recursively", () => {
    const nestedDir = `/tmp/test_nested_${Date.now()}/sub1/sub2`;

    try {
      const result = exportVisualizerArtifacts(nestedDir);
      expect(existsSync(nestedDir)).toBe(true);
      expect(existsSync(result.htmlPath)).toBe(true);
    } finally {
      const topLevel = `/tmp/test_nested_${Date.now()}`;
      if (existsSync(topLevel)) {
        rmSync(topLevel, { recursive: true, force: true });
      }
    }
  });
});
