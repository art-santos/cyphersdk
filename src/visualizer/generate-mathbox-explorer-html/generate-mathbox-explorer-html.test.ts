import { describe, expect, it } from "bun:test";
import {
  generateMathBoxExplorerHtml,
  MATHBOX_EXPLORER_HTML_TITLE,
  MATHBOX_JS_CDN_URL,
  MATHBOX_CSS_CDN_URL,
  MATHBOX_THREE_CDN_URL
} from "./index.ts";

describe("generateMathBoxExplorerHtml", () => {
  it("should generate a valid HTML5 document starting with <!DOCTYPE html>", () => {
    const html = generateMathBoxExplorerHtml();

    expect(typeof html).toBe("string");
    expect(html.trim().startsWith("<!DOCTYPE html>")).toBe(true);
    expect(html).toContain("<html");
    expect(html).toContain("</html>");
    expect(html).toContain("<head>");
    expect(html).toContain("</head>");
    expect(html).toContain("<body>");
    expect(html).toContain("</body>");
  });

  it("should include MathBox JS, MathBox CSS, and Three.js CDN scripts", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toContain(MATHBOX_JS_CDN_URL);
    expect(html).toContain(MATHBOX_CSS_CDN_URL);
    expect(html).toContain(MATHBOX_THREE_CDN_URL);
  });

  it("should use default title and allow custom options", () => {
    const defaultHtml = generateMathBoxExplorerHtml();
    expect(defaultHtml).toContain(`<title>${MATHBOX_EXPLORER_HTML_TITLE}</title>`);

    const customHtml = generateMathBoxExplorerHtml({
      title: "Custom MathBox Revelation Study",
      defaultView: "tesseract",
      threeCdnUrl: "https://cdn.example.com/three-custom.js",
      mathboxCdnUrl: "https://cdn.example.com/mathbox-custom.js",
      mathboxCssCdnUrl: "https://cdn.example.com/mathbox-custom.css"
    });

    expect(customHtml).toContain("<title>Custom MathBox Revelation Study</title>");
    expect(customHtml).toContain("https://cdn.example.com/three-custom.js");
    expect(customHtml).toContain("https://cdn.example.com/mathbox-custom.js");
    expect(customHtml).toContain("https://cdn.example.com/mathbox-custom.css");
    expect(customHtml).toMatch(/id="tab-tesseract"[^>]*class="[^"]*active[^"]*"/);
  });

  it("should contain 3D Cube of Grace coordinate pipelines and centroid info", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toMatch(/3D Cube/i);
    expect(html).toContain("cartesian");
    expect(html).toContain("5057");
    expect(html).toContain("centroid");
  });

  it("should contain 4D Tesseract projection models with 16 vertices and 32 edges", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toMatch(/4D Tesseract|Hypercube/i);
    expect(html).toContain("16");
    expect(html).toContain("32");
    expect(html).toMatch(/rot(?:ate)?4D|stereographic|projection/i);
    expect(html).toMatch(/Ribbon|Gray code|3916/i);
  });

  it("should include Shader Matrices pipeline and GPU math transformation logic", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toMatch(/Shader Matrices|shader|fragmentShader|vertexShader/i);
    expect(html).toMatch(/bilinear|contraction|matrix-multiply|hadamard/i);
  });

  it("should include interactive Mathematical Pattern Discovery Inspector", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toMatch(/Pattern Inspector|Pattern Discovery/i);
    // Key words from the cipher
    expect(html).toContain("מרנ");
    expect(html).toContain("פתר");
    expect(html).toContain("פסח");
    expect(html).toContain("חכם");
    expect(html).toContain("תרפא");
    expect(html).toContain("אַפָּא");
  });

  it("should support embedded data script when embedData is true", () => {
    const htmlWithout = generateMathBoxExplorerHtml({ embedData: false });
    expect(htmlWithout).not.toContain('id="mathbox-embedded-data"');

    const htmlWith = generateMathBoxExplorerHtml({ embedData: true });
    expect(htmlWith).toContain('id="mathbox-embedded-data"');
    expect(htmlWith).toContain("5057");
    expect(htmlWith).toContain("3916");
    expect(htmlWith).toContain("8973");
  });

  it("should support Canvas/WebGL fallback mechanism", () => {
    const html = generateMathBoxExplorerHtml();

    expect(html).toMatch(/hasWebGL|fallback|getContext\(["']2d["']\)/i);
  });
});
