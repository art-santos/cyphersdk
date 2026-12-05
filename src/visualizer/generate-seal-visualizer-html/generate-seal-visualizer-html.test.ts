import { describe, expect, it } from "bun:test";
import {
  generateSealVisualizerHtml,
  VISUALIZER_HTML_TITLE,
  THREE_JS_CDN_URL,
  ORBIT_CONTROLS_CDN_URL
} from "./index.ts";

describe("generateSealVisualizerHtml", () => {
  it("should generate a valid HTML5 document starting with <!DOCTYPE html>", () => {
    const html = generateSealVisualizerHtml();

    expect(typeof html).toBe("string");
    expect(html.trim().startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("<html");
    expect(html).toContain("</html>");
    expect(html).toContain("<head>");
    expect(html).toContain("</head>");
    expect(html).toContain("<body>");
    expect(html).toContain("</body>");
  });

  it("should use default title and constants when no options provided", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain(`<title>${VISUALIZER_HTML_TITLE}</title>`);
    expect(html).toContain(THREE_JS_CDN_URL);
    expect(html).toContain(ORBIT_CONTROLS_CDN_URL);
  });

  it("should respect custom title, defaultView, and custom CDN URLs", () => {
    const customTitle = "Custom Revelation Visualizer";
    const customThree = "https://cdn.example.com/three.js";
    const customControls = "https://cdn.example.com/orbit.js";

    const html = generateSealVisualizerHtml({
      title: customTitle,
      defaultView: "temple",
      threeCdnUrl: customThree,
      orbitControlsCdnUrl: customControls
    });

    expect(html).toContain(`<title>${customTitle}</title>`);
    expect(html).toContain(customThree);
    expect(html).toContain(customControls);
    expect(html).toMatch(/id="view-temple"[^>]*class="[^"]*active[^"]*"/);
  });

  it("should provide #viewport container and 2D Canvas fallback mechanism", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain('id="viewport"');
    expect(html).toMatch(/canvas-fallback|getContext\(["']2d["']\)|CanvasRenderingContext2D/i);
    expect(html).toMatch(/hasWebGL/i);
  });

  it("should embed Temple Mode elements with Amber #D97706 and Radiant Blue #2563EB", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain("#D97706");
    expect(html).toContain("#2563EB");
    expect(html).toMatch(/Outer Wall/i);
    expect(html).toMatch(/Inner Sanctuary|Holy of Holies/i);
  });

  it("should include Beatific Vision tooltip text referencing Revelation 22:4 and אַפָּא", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toMatch(/Revelation 22:4/i);
    expect(html).toContain("אַפָּא");
    expect(html).toContain("620");
    expect(html).toContain("כתר");
  });

  it("should document the Dual-Seal combined invariant energy sum 8973 (5057 + 3916)", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain("8973");
    expect(html).toContain("5057");
    expect(html).toContain("3916");
  });

  it("should provide mode selectors for 3D Cube, 2D Keystone, Temple Architecture, and 4D Tesseract", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain('id="view-cube"');
    expect(html).toContain('id="view-keystone"');
    expect(html).toContain('id="view-temple"');
    expect(html).toContain('id="view-tesseract"');
  });

  it("should include 4D Tesseract rotation controls and Gray code ribbon toggle", () => {
    const html = generateSealVisualizerHtml();

    expect(html).toContain('id="tesseract-controls"');
    expect(html).toContain('id="rot-xw"');
    expect(html).toContain('id="rot-yw"');
    expect(html).toContain('id="rot-zw"');
    expect(html).toContain('id="btn-hyperspin"');
    expect(html).toContain('id="btn-ribbon"');
  });

  it("should optionally embed canonical JSON data when embedData is true", () => {
    const htmlWithout = generateSealVisualizerHtml({ embedData: false });
    expect(htmlWithout).not.toContain('id="seal-embedded-data"');

    const htmlWith = generateSealVisualizerHtml({ embedData: true });
    expect(htmlWith).toContain('id="seal-embedded-data"');
    expect(htmlWith).toContain("5057");
    expect(htmlWith).toContain("3916");
    expect(htmlWith).toContain("8973");
  });
});
