import { describe, it, expect } from "bun:test";
import { existsSync, readFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  openStandaloneWindow,
  assertOfflineHtml,
  formatLaunchArguments,
} from "./open-standalone-window.ts";
import {
  OfflineViolationError,
  WindowLaunchError,
  type SpawnFunction,
  type WindowChildProcess,
} from "./open-standalone-window.types.ts";

describe("open-standalone-window Component (TB-131 Quad)", () => {
  describe("Scenario 1: Strict Offline Assertion Passing Scenario", () => {
    it("accepts valid self-contained HTML with inline styles and inline scripts", () => {
      const validHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Offline Matrix Viewer</title>
  <style>
    body { background-color: #0b0f19; color: #f8fafc; font-family: monospace; }
    .matrix-cell { display: inline-block; width: 32px; height: 32px; text-align: center; }
  </style>
  <script>
    const hebrewModulo22 = (n) => ((n % 22) + 22) % 22;
    console.log("Offline matrix initialized:", hebrewModulo22(33));
  </script>
</head>
<body>
  <div id="root"><h1>Toroidal Matrix Visualization</h1></div>
</body>
</html>`;

      expect(() => assertOfflineHtml(validHtml)).not.toThrow();
    });

    it("accepts HTML with data URIs and local SVG graphics", () => {
      const svgHtml = `<!DOCTYPE html>
<html>
<body>
  <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg'></svg>" alt="Local SVG" />
</body>
</html>`;

      expect(() => assertOfflineHtml(svgHtml)).not.toThrow();
    });
  });

  describe("Scenario 2: External Script CDN Rejection Scenario", () => {
    it("rejects HTML containing external script CDN with OfflineViolationError citing exact URL", () => {
      const scriptCdnHtml = `<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
</head>
<body></body>
</html>`;

      expect(() => assertOfflineHtml(scriptCdnHtml)).toThrow(OfflineViolationError);

      try {
        assertOfflineHtml(scriptCdnHtml);
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(OfflineViolationError);
        if (err instanceof OfflineViolationError) {
          expect(err.url).toBe("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js");
          expect(err.message).toContain("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js");
          expect(err._tag).toBe("OfflineViolationError");
        }
      }
    });

    it("rejects protocol-relative and unsecure http scripts", () => {
      const httpScriptHtml = `<html><body><script src="http://code.jquery.com/jquery-3.7.1.min.js"></script></body></html>`;

      expect(() => assertOfflineHtml(httpScriptHtml)).toThrow(OfflineViolationError);
    });
  });

  describe("Scenario 3: External Stylesheet Rejection Scenario", () => {
    it("rejects HTML containing external stylesheet link with OfflineViolationError citing URL", () => {
      const linkCdnHtml = `<!DOCTYPE html>
<html>
<head>
  <link rel="stylesheet" href="http://example.com/styles/vendor.css">
</head>
<body></body>
</html>`;

      expect(() => assertOfflineHtml(linkCdnHtml)).toThrow(OfflineViolationError);

      try {
        assertOfflineHtml(linkCdnHtml);
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(OfflineViolationError);
        if (err instanceof OfflineViolationError) {
          expect(err.url).toBe("http://example.com/styles/vendor.css");
          expect(err._tag).toBe("OfflineViolationError");
        }
      }
    });

    it("rejects external remote images and iframes", () => {
      const remoteImgHtml = `<html><body><img src="https://images.unsplash.com/photo-test.jpg" /></body></html>`;
      expect(() => assertOfflineHtml(remoteImgHtml)).toThrow(OfflineViolationError);

      const iframeHtml = `<html><body><iframe src="https://www.youtube.com/embed/xyz"></iframe></body></html>`;
      expect(() => assertOfflineHtml(iframeHtml)).toThrow(OfflineViolationError);
    });
  });

  describe("Scenario 4: Temp File Creation Scenario", () => {
    it("writes offline HTML document to temp directory with exact contents", async () => {
      const testContent = `<!DOCTYPE html><html><body><h1>Z/22Z Resonant Plate</h1></body></html>`;
      const handle = await openStandaloneWindow(testContent, { autoOpen: false });

      expect(handle.filePath).toBeDefined();
      expect(existsSync(handle.filePath)).toBe(true);
      expect(handle.filePath.startsWith(tmpdir())).toBe(true);

      const savedHtml = readFileSync(handle.filePath, "utf-8");
      expect(savedHtml).toBe(testContent);

      handle.close();
      expect(existsSync(handle.filePath)).toBe(false);
    });

    it("supports custom outputPath persistence", async () => {
      const customPath = join(tmpdir(), `custom-matrix-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.html`);
      const testHtml = `<html><body>Custom Output</body></html>`;

      const handle = await openStandaloneWindow(testHtml, {
        outputPath: customPath,
        autoOpen: false,
      });

      expect(handle.filePath).toBe(customPath);
      expect(existsSync(customPath)).toBe(true);

      handle.close();
      expect(existsSync(customPath)).toBe(false);
    });
  });

  describe("Scenario 5: Clean Process Teardown & File Cleanup Scenario", () => {
    it("terminates child process and deletes temp file on handle.close()", async () => {
      let processKilled = false;

      const mockProcess: WindowChildProcess = {
        pid: 99881,
        unref: () => {},
        on: () => {},
        kill: (_signal?: NodeJS.Signals | number) => {
          processKilled = true;
          return true;
        },
      };

      const mockSpawn: SpawnFunction = () => mockProcess;

      const handle = await openStandaloneWindow("<h1>Teardown Verification</h1>", {
        autoOpen: true,
        spawnFn: mockSpawn,
        autoCleanTempFile: true,
      });

      expect(handle.pid).toBe(99881);
      expect(existsSync(handle.filePath)).toBe(true);
      expect(processKilled).toBe(false);

      handle.close();

      expect(processKilled).toBe(true);
      expect(existsSync(handle.filePath)).toBe(false);
    });

    it("preserves temp file when autoCleanTempFile is false", async () => {
      const handle = await openStandaloneWindow("<h1>Keep File</h1>", {
        autoOpen: false,
        autoCleanTempFile: false,
      });

      expect(existsSync(handle.filePath)).toBe(true);

      handle.close();

      expect(existsSync(handle.filePath)).toBe(true);
      unlinkSync(handle.filePath);
      expect(existsSync(handle.filePath)).toBe(false);
    });

    it("is safe and idempotent when handle.close() is called repeatedly", async () => {
      const handle = await openStandaloneWindow("<h1>Idempotent Teardown</h1>", {
        autoOpen: false,
      });

      expect(() => {
        handle.close();
        handle.close();
        handle.close();
      }).not.toThrow();
    });
  });

  describe("Scenario 6: Frameless Window Flag Formatting Scenario", () => {
    it("formats chromium arguments with --app=file:// and --window-size for linux", () => {
      const testFile = "/tmp/matrix-render.html";
      const config = formatLaunchArguments(testFile, {
        frameless: true,
        width: 800,
        height: 600,
      }, "linux");

      expect(config.command).toBe("google-chrome");
      expect(config.args.some((arg) => arg === "file:///tmp/matrix-render.html" || arg.startsWith("--app=file://"))).toBe(true);
      expect(config.args).toContain("--window-size=800,600");
    });

    it("formats darwin arguments using open -na Google Chrome --args", () => {
      const testFile = "/tmp/matrix-render.html";
      const config = formatLaunchArguments(testFile, {
        frameless: true,
        width: 1280,
        height: 800,
      }, "darwin");

      expect(config.command).toBe("open");
      expect(config.args).toContain("-na");
      expect(config.args).toContain("Google Chrome");
      expect(config.args).toContain("--args");
      expect(config.args.some((arg) => arg.startsWith("--app=file://"))).toBe(true);
      expect(config.args).toContain("--window-size=1280,800");
    });

    it("formats win32 arguments using cmd.exe start chrome", () => {
      const testFile = "C:\\temp\\matrix.html";
      const config = formatLaunchArguments(testFile, {
        frameless: true,
        width: 1024,
        height: 768,
      }, "win32");

      expect(config.command).toBe("cmd.exe");
      expect(config.args).toContain("/c");
      expect(config.args).toContain("start");
      expect(config.args).toContain("chrome");
      expect(config.args.some((arg) => arg.startsWith("--app=file://"))).toBe(true);
      expect(config.args).toContain("--window-size=1024,768");
    });

    it("falls back to standard OS open commands when frameless is false", () => {
      const testFile = "/tmp/standard-view.html";

      const linuxNonApp = formatLaunchArguments(testFile, { frameless: false }, "linux");
      expect(linuxNonApp.command).toBe("xdg-open");
      expect(linuxNonApp.args).toEqual([testFile]);

      const darwinNonApp = formatLaunchArguments(testFile, { frameless: false }, "darwin");
      expect(darwinNonApp.command).toBe("open");
      expect(darwinNonApp.args).toEqual([testFile]);

      const winNonApp = formatLaunchArguments(testFile, { frameless: false }, "win32");
      expect(winNonApp.command).toBe("cmd.exe");
      expect(winNonApp.args).toEqual(["/c", "start", testFile]);
    });
  });

  describe("Scenario 7: Launch Error Handling Scenario", () => {
    it("throws typed WindowLaunchError when process spawning fails", async () => {
      const mockFailingSpawn: SpawnFunction = () => {
        throw new Error("spawn ENOENT: google-chrome executable not found");
      };

      try {
        await openStandaloneWindow("<h1>Launch Failure Test</h1>", {
          autoOpen: true,
          spawnFn: mockFailingSpawn,
        });
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(WindowLaunchError);
        if (err instanceof WindowLaunchError) {
          expect(err.command).toContain("google-chrome");
          expect(err.message).toContain("spawn ENOENT");
          expect(err._tag).toBe("WindowLaunchError");
        }
      }
    });

    it("rejects immediately with OfflineViolationError when HTML contains remote resources without launching", async () => {
      let spawnAttempted = false;
      const mockSpawn: SpawnFunction = () => {
        spawnAttempted = true;
        return { pid: 1 };
      };

      try {
        await openStandaloneWindow(
          `<html><head><script src="https://evil.cdn/script.js"></script></head></html>`,
          {
            autoOpen: true,
            spawnFn: mockSpawn,
          }
        );
        expect.unreachable();
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(OfflineViolationError);
        expect(spawnAttempted).toBe(false);
      }
    });
  });
});
