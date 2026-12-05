import { describe, it, expect, afterEach } from "bun:test";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { startVisualizerServer, handleVisualizerRequest } from "./server.ts";
import type { ServerInstance, HealthResponse } from "./server.types.ts";

describe("Visualizer HTTP Server (geometry/src/server/)", () => {
  let activeServer: ServerInstance | null = null;
  let tempDir: string | null = null;

  afterEach(async () => {
    if (activeServer) {
      await activeServer.stop();
      activeServer = null;
    }
    if (tempDir) {
      rmSync(tempDir, { recursive: true, force: true });
      tempDir = null;
    }
  });

  describe("Server lifecycle and initialization", () => {
    it("should start server with ephemeral port (port: 0) and report valid URL", () => {
      activeServer = startVisualizerServer({ port: 0 });
      expect(activeServer.port).toBeGreaterThan(0);
      expect(activeServer.hostname).toBe("127.0.0.1");
      expect(activeServer.url).toBe(`http://127.0.0.1:${activeServer.port}/`);
    });

    it("should stop server cleanly and reject further requests", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const { url } = activeServer;

      // Verify running
      const res = await fetch(`${url}health`);
      expect(res.status).toBe(200);

      // Stop server
      await activeServer.stop();

      // Subsequent requests should fail to connect
      let failed = false;
      try {
        await fetch(`${url}health`);
      } catch {
        failed = true;
      }
      expect(failed).toBe(true);

      // Multiple stops should not throw
      expect(() => activeServer?.stop()).not.toThrow();
    });
  });

  describe("Route handling", () => {
    it("serves / returning mathbox_seal_explorer.html (or HTML content)", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}`);
      expect(res.status).toBe(200);
      const contentType = res.headers.get("content-type") || "";
      expect(contentType).toContain("text/html");

      const body = await res.text();
      expect(body).toContain("<!DOCTYPE html>");
      expect(body.toLowerCase()).toContain("mathbox");
      expect(body).toContain("The Dual-Geometric Seal");
    });

    it("serves /mathbox as alias returning mathbox_seal_explorer.html", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}mathbox`);
      expect(res.status).toBe(200);
      const contentType = res.headers.get("content-type") || "";
      expect(contentType).toContain("text/html");

      const body = await res.text();
      expect(body).toContain("<!DOCTYPE html>");
      expect(body.toLowerCase()).toContain("mathbox");
    });

    it("serves /three returning seal_visualizer.html", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}three`);
      expect(res.status).toBe(200);
      const contentType = res.headers.get("content-type") || "";
      expect(contentType).toContain("text/html");

      const body = await res.text();
      expect(body).toContain("<!DOCTYPE html>");
      expect(body).toContain("The Dual-Geometric Seal");
      expect(body).toContain("three");
    });

    it("serves /tesseract returning seal_tesseract_4d.svg", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}tesseract`);
      expect(res.status).toBe(200);
      const contentType = res.headers.get("content-type") || "";
      expect(contentType).toContain("image/svg+xml");

      const body = await res.text();
      expect(body).toContain("<svg");
      expect(body).toContain("</svg>");
      expect(body).toContain("TESSERACT");
      // Euler-Poincaré or vertex check
      expect(body).toContain("16");
    });

    it("serves /health returning status ok, port, and uptime", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}health`);
      expect(res.status).toBe(200);
      const contentType = res.headers.get("content-type") || "";
      expect(contentType).toContain("application/json");

      const data = (await res.json()) as HealthResponse;
      expect(data.status).toBe("ok");
      expect(data.port).toBe(activeServer.port);
      expect(typeof data.uptime).toBe("number");
      expect(data.uptime).toBeGreaterThanOrEqual(0);
    });

    it("returns 404 for unknown routes", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}nonexistent-route-12345`);
      expect(res.status).toBe(404);
    });

    it("includes CORS headers on responses", async () => {
      activeServer = startVisualizerServer({ port: 0 });
      const res = await fetch(`${activeServer.url}health`);
      expect(res.headers.get("access-control-allow-origin")).toBe("*");
    });
  });

  describe("Custom static directory support", () => {
    it("serves custom files from staticDir when specified", async () => {
      tempDir = mkdtempSync(join(tmpdir(), "visualizer-test-"));
      const customMathbox = "<!-- CUSTOM MATHBOX TEST --><html><body>Custom MathBox Explorer</body></html>";
      const customThree = "<!-- CUSTOM THREE TEST --><html><body>Custom Three Visualizer</body></html>";
      const customTesseract = `<svg xmlns="http://www.w3.org/2000/svg"><text>CUSTOM 4D TESSERACT</text></svg>`;

      writeFileSync(join(tempDir, "mathbox_seal_explorer.html"), customMathbox, "utf-8");
      writeFileSync(join(tempDir, "seal_visualizer.html"), customThree, "utf-8");
      writeFileSync(join(tempDir, "seal_tesseract_4d.svg"), customTesseract, "utf-8");

      activeServer = startVisualizerServer({ port: 0, staticDir: tempDir });

      const resRoot = await fetch(`${activeServer.url}`);
      expect(resRoot.status).toBe(200);
      expect(await resRoot.text()).toBe(customMathbox);

      const resThree = await fetch(`${activeServer.url}three`);
      expect(resThree.status).toBe(200);
      expect(await resThree.text()).toBe(customThree);

      const resTesseract = await fetch(`${activeServer.url}tesseract`);
      expect(resTesseract.status).toBe(200);
      expect(await resTesseract.text()).toBe(customTesseract);
    });

    it("prevents directory traversal attacks via staticDir", async () => {
      tempDir = mkdtempSync(join(tmpdir(), "visualizer-traversal-"));
      activeServer = startVisualizerServer({ port: 0, staticDir: tempDir });

      const res = await fetch(`${activeServer.url}../../../etc/passwd`);
      expect(res.status).toBe(404);
    });
  });

  describe("handleVisualizerRequest pure handler", () => {
    it("purely resolves health check without active Bun.serve listener", async () => {
      const req = new Request("http://localhost:3000/health");
      const res = await handleVisualizerRequest(req, { port: 3000 });
      expect(res.status).toBe(200);
      const data = (await res.json()) as HealthResponse;
      expect(data.status).toBe("ok");
      expect(data.port).toBe(3000);
    });
  });
});
