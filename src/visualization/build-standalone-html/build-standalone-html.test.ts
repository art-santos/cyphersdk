import { describe, it, expect } from "bun:test";
import { buildStandaloneHtml } from "./build-standalone-html.ts";
import { cymaticPlatePlugin } from "../plugins/cymatic-plate/index.ts";

describe("build-standalone-html Component (FaaC Quad)", () => {
  it("builds a complete HTML document with required Plotly scripts", () => {
    const html = buildStandaloneHtml({
      plugins: [cymaticPlatePlugin],
      data: [[1, 2], [3, 4]],
      options: {
        title: "Test Plotly Document",
        theme: "dark",
        inlineScripts: true,
      },
    });

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Test Plotly Document");
    expect(html).toContain("Plotly");
    expect(html).toContain("panel_container_cymatics_0");
  });
});
