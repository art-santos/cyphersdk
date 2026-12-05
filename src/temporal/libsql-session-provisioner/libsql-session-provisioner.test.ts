import { afterEach, describe, expect, it } from "bun:test";
import { existsSync, rmSync } from "node:fs";
import {
  SQLITE_COMPATIBILITY_DDL,
  SessionProvisionError,
  mod22,
  provisionLibSqlSession,
  type LibSqlSession,
} from "./index.ts";

describe("TB-122 LibSqlSessionProvisioner Quad (Step 46 Dynamic LibSQL Persistence)", () => {
  const activeSessions: LibSqlSession[] = [];
  const tempPathsToClean: string[] = [];

  afterEach(async () => {
    while (activeSessions.length > 0) {
      const session = activeSessions.pop();
      if (session) {
        try {
          await session.close();
        } catch {
          // Teardown cleanup
        }
      }
    }

    while (tempPathsToClean.length > 0) {
      const targetPath = tempPathsToClean.pop();
      if (targetPath && existsSync(targetPath)) {
        try {
          rmSync(targetPath, { recursive: true, force: true });
        } catch {
          // Filesystem cleanup
        }
      }
    }
  });

  const getTempBaseDir = (): string => {
    const dir = `/tmp/test-libsql-prov-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    tempPathsToClean.push(dir);
    return dir;
  };

  // Scenario 1: In-Memory Session Provisioning Scenario
  describe("Scenario 1: In-Memory Session Provisioning", () => {
    it("provisions ephemeral in-memory session with isInMemory=true, dbPath=':memory:', and queryable client", async () => {
      const session = await provisionLibSqlSession({
        cipherId: "mem-test",
        inMemory: true,
      });
      activeSessions.push(session);

      expect(session.cipherId).toBe("mem-test");
      expect(session.isInMemory).toBe(true);
      expect(session.dbPath).toBe(":memory:");
      expect(typeof session.client.execute).toBe("function");

      const queryResult = await session.client.execute("SELECT 42 as num;");
      expect(queryResult.rows.length).toBe(1);
      const row = queryResult.rows[0];
      expect(row).toBeDefined();
      if (row) {
        expect(Number(row["num"])).toBe(42);
      }
    });
  });

  // Scenario 2: Automatic DDL Bootstrap Scenario
  describe("Scenario 2: Automatic DDL Bootstrap", () => {
    it("bootstraps TransformationEventRecord, BranchRecord, and compatibility views immediately", async () => {
      const session = await provisionLibSqlSession({
        cipherId: "ddl-bootstrap-test",
        inMemory: true,
      });
      activeSessions.push(session);

      // Verify master tables and views exist in sqlite_master
      const masterRes = await session.client.execute(
        "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view');"
      );
      const names = masterRes.rows.map((row) => String(row["name"]));

      expect(names).toContain("TransformationEventRecord");
      expect(names).toContain("BranchRecord");
      expect(names).toContain("transformation_events");
      expect(names).toContain("cipher_branches");

      // Verify queryability of compatibility views
      const transCount = await session.client.execute(
        "SELECT count(*) as count FROM transformation_events;"
      );
      expect(Number(transCount.rows[0]?.["count"] ?? -1)).toBe(0);

      const branchCount = await session.client.execute(
        "SELECT count(*) as count FROM cipher_branches;"
      );
      expect(Number(branchCount.rows[0]?.["count"] ?? -1)).toBe(0);

      // Verify SQLITE_COMPATIBILITY_DDL export is non-empty string
      expect(typeof SQLITE_COMPATIBILITY_DDL).toBe("string");
      expect(SQLITE_COMPATIBILITY_DDL.length).toBeGreaterThan(0);
    });
  });

  // Scenario 3: File-Backed Directory Creation Scenario
  describe("Scenario 3: File-Backed Directory Creation", () => {
    it("automatically creates non-existent directory recursively and creates the database file on disk", async () => {
      const tempBase = getTempBaseDir();
      const nestedBaseDir = `${tempBase}/nested/sub/data`;

      expect(existsSync(nestedBaseDir)).toBe(false);

      const session = await provisionLibSqlSession({
        cipherId: "file-test-artifact",
        baseDir: nestedBaseDir,
      });
      activeSessions.push(session);

      expect(existsSync(nestedBaseDir)).toBe(true);
      expect(existsSync(session.dbPath)).toBe(true);
      expect(session.isInMemory).toBe(false);
      expect(session.dbPath).toBe(`${nestedBaseDir}/cipher-file-test-artifact.db`);

      const res = await session.client.execute("SELECT 100 as test_val;");
      expect(Number(res.rows[0]?.["test_val"])).toBe(100);
    });
  });

  // Scenario 4: Multi-Cipher Isolation Scenario
  describe("Scenario 4: Multi-Cipher Isolation", () => {
    it("maintains strict physical file and data isolation between two provisioned sessions", async () => {
      const tempBase = getTempBaseDir();

      const sessionA = await provisionLibSqlSession({
        cipherId: "cipher-alpha",
        baseDir: tempBase,
      });
      activeSessions.push(sessionA);

      const sessionB = await provisionLibSqlSession({
        cipherId: "cipher-beta",
        baseDir: tempBase,
      });
      activeSessions.push(sessionB);

      expect(sessionA.dbPath).not.toBe(sessionB.dbPath);

      // Insert transformation event row into Session A
      const eventId = "evt-alpha-isolated-01";
      await sessionA.client.execute({
        sql: `INSERT INTO TransformationEventRecord (
          id, cipherId, branchName, parentEventId, stateId, sequenceNumber, scopeType, transformationName, matrixPayload, metadata, createdAt
        ) VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?);`,
        args: [
          eventId,
          "cipher-alpha",
          "main",
          "st-init-01",
          0,
          "matrix",
          "atbashSubstitution",
          JSON.stringify([[1, 2], [3, 4]]),
          JSON.stringify({ cipher: "alpha" }),
          new Date().toISOString(),
        ],
      });

      // Verify Session A contains the row
      const resA = await sessionA.client.execute(
        "SELECT count(*) as cnt FROM TransformationEventRecord;"
      );
      expect(Number(resA.rows[0]?.["cnt"])).toBe(1);

      // Verify Session B has zero rows (strict physical isolation)
      const resB = await sessionB.client.execute(
        "SELECT count(*) as cnt FROM TransformationEventRecord;"
      );
      expect(Number(resB.rows[0]?.["cnt"])).toBe(0);
    });
  });

  // Scenario 5: Clean Session Teardown Scenario
  describe("Scenario 5: Clean Session Teardown", () => {
    it("closes client cleanly and rejects subsequent operations without hanging handles", async () => {
      const session = await provisionLibSqlSession({
        cipherId: "teardown-test",
        inMemory: true,
      });

      // Verify functional query before close
      const beforeClose = await session.client.execute("SELECT 1 as val;");
      expect(Number(beforeClose.rows[0]?.["val"])).toBe(1);

      // Clean shutdown
      await session.close();

      // Subsequent query must fail because client is closed
      let threwAfterClose = false;
      try {
        await session.client.execute("SELECT 2 as val;");
      } catch (closeErr) {
        threwAfterClose = true;
        expect(closeErr instanceof Error).toBe(true);
      }
      expect(threwAfterClose).toBe(true);

      // Multiple close invocations must be idempotent and safe
      await expect(session.close()).resolves.toBeUndefined();
    });
  });

  // Scenario 6: Invalid Path Failure Scenario
  describe("Scenario 6: Invalid Path Failure", () => {
    it("throws typed SessionProvisionError when filesystem directory creation fails", async () => {
      try {
        await provisionLibSqlSession({
          cipherId: "invalid-path-cipher",
          baseDir: "/dev/null/forbidden-dir",
        });
        expect.unreachable("Expected provisionLibSqlSession to throw SessionProvisionError");
      } catch (error) {
        expect(error).toBeInstanceOf(SessionProvisionError);
        if (error instanceof SessionProvisionError) {
          expect(error._tag).toBe("SessionProvisionError");
          expect(error.cipherId).toBe("invalid-path-cipher");
          expect(error.message).toContain("Failed to provision LibSQL session");
          expect(error.cause).toBeDefined();
        }
      }
    });

    it("throws typed SessionProvisionError when cipherId is empty or whitespace", async () => {
      try {
        await provisionLibSqlSession({
          cipherId: "   ",
          inMemory: true,
        });
        expect.unreachable("Expected provisionLibSqlSession to throw for empty cipherId");
      } catch (error) {
        expect(error).toBeInstanceOf(SessionProvisionError);
        if (error instanceof SessionProvisionError) {
          expect(error._tag).toBe("SessionProvisionError");
          expect(error.message).toContain("cipherId must be a non-empty string");
        }
      }
    });
  });

  // Scenario 7: DevEx Inspection Properties Scenario
  describe("Scenario 7: DevEx Inspection Properties", () => {
    it("returns deeply frozen session descriptor with accurate DevEx inspectable fields", async () => {
      const tempBase = getTempBaseDir();
      const session = await provisionLibSqlSession({
        cipherId: "devex-qumran-01",
        baseDir: tempBase,
      });
      activeSessions.push(session);

      expect(session.cipherId).toBe("devex-qumran-01");
      expect(session.dbPath).toBe(`${tempBase}/cipher-devex-qumran-01.db`);
      expect(session.isInMemory).toBe(false);
      expect(Object.isFrozen(session)).toBe(true);
      expect(typeof session.close).toBe("function");
      expect(typeof session.client.execute).toBe("function");

      // Verify mathematical mod22 invariant helper
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
      expect(mod22(-23)).toBe(21);
    });
  });
});
