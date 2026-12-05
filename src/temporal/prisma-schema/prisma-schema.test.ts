import { describe, expect, it } from "bun:test";
import { Database } from "bun:sqlite";
import * as fs from "node:fs";
import * as path from "node:path";
import {
  PRISMA_SCHEMA_DEFINITIONS,
  SQLITE_MIGRATION_DDL,
  mod22,
  parseBranchDto,
  parseTransformationEventDto,
  serializeBranchRecord,
  serializeTransformationEventRecord,
} from "./prisma-schema.ts";
import {
  SchemaValidationError,
  type BranchDto,
  type BranchRecord,
  type TransformationEventDto,
  type TransformationEventRecord,
} from "./prisma-schema.types.ts";

function loadSchemaPrismaContent(): string {
  const candidatePaths = [
    path.resolve(process.cwd(), "prisma/schema.prisma"),
    path.resolve(process.cwd(), "geometry/prisma/schema.prisma"),
    path.resolve(import.meta.dir, "../../../prisma/schema.prisma"),
    path.resolve(import.meta.dir, "../../../../prisma/schema.prisma"),
  ];

  for (const candidate of candidatePaths) {
    if (fs.existsSync(candidate)) {
      return fs.readFileSync(candidate, "utf-8");
    }
  }

  throw new Error(
    `prisma/schema.prisma not found in candidate paths: ${candidatePaths.join(", ")}`
  );
}

describe("PrismaTransformationEventSchema (TB-119)", () => {
  // Scenario 1: Schema File Verification Scenario
  describe("Scenario 1: Schema File Verification", () => {
    it("locates prisma/schema.prisma and asserts SQLite provider and model definitions", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toContain('provider = "sqlite"');
      expect(content).toContain("model TransformationEventRecord {");
      expect(content).toContain("model BranchRecord {");
    });

    it("verifies PRISMA_SCHEMA_DEFINITIONS export matches schema models", () => {
      expect(PRISMA_SCHEMA_DEFINITIONS).toContain('provider = "sqlite"');
      expect(PRISMA_SCHEMA_DEFINITIONS).toContain("model TransformationEventRecord");
      expect(PRISMA_SCHEMA_DEFINITIONS).toContain("model BranchRecord");
    });
  });

  // Scenario 2: Field & Relationship Verification Scenario
  describe("Scenario 2: Field & Relationship Verification", () => {
    it("asserts self-referential DAG parentEvent and childEvents hierarchy in TransformationEventRecord", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toMatch(/parentEvent\s+TransformationEventRecord\?\s+@relation/);
      expect(content).toMatch(/childEvents\s+TransformationEventRecord\[\]\s+@relation/);
      expect(content).toMatch(/fields:\s*\[parentEventId\]/);
      expect(content).toMatch(/references:\s*\[id\]/);
    });

    it("asserts mandatory column typing in TransformationEventRecord", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toMatch(/id\s+String\s+@id/);
      expect(content).toMatch(/cipherId\s+String/);
      expect(content).toMatch(/branchName\s+String/);
      expect(content).toMatch(/parentEventId\s+String\?/);
      expect(content).toMatch(/stateId\s+String/);
      expect(content).toMatch(/sequenceNumber\s+Int/);
      expect(content).toMatch(/scopeType\s+String/);
      expect(content).toMatch(/transformationName\s+String/);
      expect(content).toMatch(/matrixPayload\s+String/);
      expect(content).toMatch(/metadata\s+String/);
      expect(content).toMatch(/createdAt\s+DateTime/);
    });

    it("asserts BranchRecord fields and unique constraints", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toMatch(/id\s+String\s+@id/);
      expect(content).toMatch(/cipherId\s+String/);
      expect(content).toMatch(/name\s+String/);
      expect(content).toMatch(/headEventId\s+String\?/);
      expect(content).toMatch(/@@unique\(\[cipherId,\s*name\]\)/);
    });
  });

  // Scenario 3: Index Definition Scenario
  describe("Scenario 3: Index Definition", () => {
    it("asserts required composite and foreign key indices exist on TransformationEventRecord", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toMatch(/@@index\(\[cipherId,\s*branchName\]\)/);
      expect(content).toMatch(/@@index\(\[cipherId,\s*sequenceNumber\]\)/);
      expect(content).toMatch(/@@index\(\[parentEventId\]\)/);
    });

    it("asserts cipherId index exists on BranchRecord", () => {
      const content = loadSchemaPrismaContent();

      expect(content).toMatch(/@@index\(\[cipherId\]\)/);
    });
  });

  // Scenario 4: DTO Parsing Happy Path Scenario
  describe("Scenario 4: DTO Parsing Happy Path", () => {
    it("successfully parses valid DTO into frozen domain TransformationEventRecord", () => {
      const validDto: TransformationEventDto = {
        id: "evt-01",
        cipherId: "qumran-scroll-07",
        branchName: "main",
        parentEventId: null,
        stateId: "st-001",
        sequenceNumber: 0,
        scopeType: "matrix",
        transformationName: "turningGrilleMaskRotation",
        matrixPayload: JSON.stringify([
          [1, 2, 3],
          [4, 5, 6],
        ]),
        metadata: JSON.stringify({ angle: 90, inverted: false }),
        createdAt: "2026-09-18T12:00:00.000Z",
      };

      const record = parseTransformationEventDto(validDto);

      expect(record.id).toBe("evt-01");
      expect(record.cipherId).toBe("qumran-scroll-07");
      expect(record.branchName).toBe("main");
      expect(record.parentEventId).toBeNull();
      expect(record.stateId).toBe("st-001");
      expect(record.sequenceNumber).toBe(0);
      expect(record.scopeType).toBe("matrix");
      expect(record.transformationName).toBe("turningGrilleMaskRotation");
      expect(record.matrixPayload).toEqual([
        [1, 2, 3],
        [4, 5, 6],
      ]);
      expect(record.metadata).toEqual({ angle: 90, inverted: false });
      expect(record.createdAt.toISOString()).toBe("2026-09-18T12:00:00.000Z");

      // Deep immutability checks
      expect(Object.isFrozen(record)).toBe(true);
      expect(Object.isFrozen(record.matrixPayload)).toBe(true);
      expect(Object.isFrozen(record.matrixPayload[0])).toBe(true);
      expect(Object.isFrozen(record.matrixPayload[1])).toBe(true);
      expect(Object.isFrozen(record.metadata)).toBe(true);
    });

    it("parses DTO when createdAt is already a Date object", () => {
      const now = new Date();
      const validDto: TransformationEventDto = {
        id: "evt-02",
        cipherId: "qumran-scroll-07",
        branchName: "hypothesis-atbash",
        parentEventId: "evt-01",
        stateId: "st-002",
        sequenceNumber: 1,
        scopeType: "word",
        transformationName: "atbashInvolution",
        matrixPayload: JSON.stringify([[21, 20]]),
        metadata: JSON.stringify({ layer: 1 }),
        createdAt: now,
      };

      const record = parseTransformationEventDto(validDto);
      expect(record.createdAt.getTime()).toBe(now.getTime());
    });
  });

  // Scenario 5: Invalid JSON Payload Scenario
  describe("Scenario 5: Invalid JSON Payload", () => {
    it("throws SchemaValidationError when matrixPayload has invalid JSON", () => {
      const invalidDto: TransformationEventDto = {
        id: "evt-bad-json",
        cipherId: "c1",
        branchName: "main",
        parentEventId: null,
        stateId: "st-bad",
        sequenceNumber: 0,
        scopeType: "matrix",
        transformationName: "test",
        matrixPayload: "not-valid-json{",
        metadata: "{}",
        createdAt: new Date().toISOString(),
      };

      expect(() => parseTransformationEventDto(invalidDto)).toThrow(
        SchemaValidationError
      );

      try {
        parseTransformationEventDto(invalidDto);
      } catch (e) {
        expect(e).toBeInstanceOf(SchemaValidationError);
        const err = e as SchemaValidationError;
        expect(err.field).toBe("matrixPayload");
        expect(err.message).toContain("Failed to parse matrixPayload JSON");
      }
    });

    it("throws SchemaValidationError when matrixPayload is not a 2D array of numbers", () => {
      const non2dDto: TransformationEventDto = {
        id: "evt-not-2d",
        cipherId: "c1",
        branchName: "main",
        parentEventId: null,
        stateId: "st-bad",
        sequenceNumber: 0,
        scopeType: "matrix",
        transformationName: "test",
        matrixPayload: JSON.stringify(["not", "numbers"]),
        metadata: "{}",
        createdAt: new Date().toISOString(),
      };

      expect(() => parseTransformationEventDto(non2dDto)).toThrow(
        SchemaValidationError
      );
      try {
        parseTransformationEventDto(non2dDto);
      } catch (e) {
        const err = e as SchemaValidationError;
        expect(err.field).toBe("matrixPayload");
      }
    });

    it("throws SchemaValidationError when metadata has invalid JSON", () => {
      const invalidMetadataDto: TransformationEventDto = {
        id: "evt-bad-meta",
        cipherId: "c1",
        branchName: "main",
        parentEventId: null,
        stateId: "st-bad",
        sequenceNumber: 0,
        scopeType: "phrase",
        transformationName: "test",
        matrixPayload: JSON.stringify([[1, 2]]),
        metadata: "{invalid-json",
        createdAt: new Date().toISOString(),
      };

      expect(() => parseTransformationEventDto(invalidMetadataDto)).toThrow(
        SchemaValidationError
      );
      try {
        parseTransformationEventDto(invalidMetadataDto);
      } catch (e) {
        const err = e as SchemaValidationError;
        expect(err.field).toBe("metadata");
      }
    });

    it("throws SchemaValidationError when scopeType is invalid", () => {
      const invalidScopeDto: TransformationEventDto = {
        id: "evt-bad-scope",
        cipherId: "c1",
        branchName: "main",
        parentEventId: null,
        stateId: "st-bad",
        sequenceNumber: 0,
        scopeType: "invalid-scope",
        transformationName: "test",
        matrixPayload: JSON.stringify([[1]]),
        metadata: "{}",
        createdAt: new Date().toISOString(),
      };

      expect(() => parseTransformationEventDto(invalidScopeDto)).toThrow(
        SchemaValidationError
      );
      try {
        parseTransformationEventDto(invalidScopeDto);
      } catch (e) {
        const err = e as SchemaValidationError;
        expect(err.field).toBe("scopeType");
      }
    });

    it("throws SchemaValidationError when createdAt date string is invalid", () => {
      const invalidDateDto: TransformationEventDto = {
        id: "evt-bad-date",
        cipherId: "c1",
        branchName: "main",
        parentEventId: null,
        stateId: "st-bad",
        sequenceNumber: 0,
        scopeType: "matrix",
        transformationName: "test",
        matrixPayload: JSON.stringify([[1]]),
        metadata: "{}",
        createdAt: "not-a-date",
      };

      expect(() => parseTransformationEventDto(invalidDateDto)).toThrow(
        SchemaValidationError
      );
      try {
        parseTransformationEventDto(invalidDateDto);
      } catch (e) {
        const err = e as SchemaValidationError;
        expect(err.field).toBe("createdAt");
      }
    });
  });

  // Scenario 6: Domain Record Serialization Scenario
  describe("Scenario 6: Domain Record Serialization", () => {
    it("serializes domain TransformationEventRecord into DTO with JSON strings", () => {
      const domainRecord: TransformationEventRecord = {
        id: "evt-serialize-01",
        cipherId: "qumran-07",
        branchName: "alt-branch",
        parentEventId: "evt-root",
        stateId: "st-99",
        sequenceNumber: 3,
        scopeType: "matrix",
        transformationName: "dihedralRotationD4",
        matrixPayload: [
          [10, 11],
          [12, 13],
        ],
        metadata: { rotationAngle: 180, parity: "even" },
        createdAt: new Date("2026-09-18T10:30:00.000Z"),
      };

      const dto = serializeTransformationEventRecord(domainRecord);

      expect(dto.id).toBe("evt-serialize-01");
      expect(dto.cipherId).toBe("qumran-07");
      expect(dto.branchName).toBe("alt-branch");
      expect(dto.parentEventId).toBe("evt-root");
      expect(dto.stateId).toBe("st-99");
      expect(dto.sequenceNumber).toBe(3);
      expect(dto.scopeType).toBe("matrix");
      expect(dto.transformationName).toBe("dihedralRotationD4");
      expect(typeof dto.matrixPayload).toBe("string");
      expect(typeof dto.metadata).toBe("string");
      expect(dto.createdAt).toBe("2026-09-18T10:30:00.000Z");

      // Round-trip parse check
      const rehydrated = parseTransformationEventDto(dto);
      expect(rehydrated.id).toBe(domainRecord.id);
      expect(rehydrated.matrixPayload).toEqual(domainRecord.matrixPayload);
      expect(rehydrated.metadata).toEqual(domainRecord.metadata);
      expect(rehydrated.createdAt.getTime()).toBe(domainRecord.createdAt.getTime());
    });

    it("parses and serializes BranchRecord with round-trip fidelity", () => {
      const branchDto: BranchDto = {
        id: "br-01",
        cipherId: "qumran-07",
        name: "main",
        headEventId: "evt-head-01",
        createdAt: "2026-09-18T08:00:00.000Z",
      };

      const branchRecord: BranchRecord = parseBranchDto(branchDto);
      expect(branchRecord.id).toBe("br-01");
      expect(branchRecord.name).toBe("main");
      expect(branchRecord.headEventId).toBe("evt-head-01");
      expect(branchRecord.createdAt.toISOString()).toBe("2026-09-18T08:00:00.000Z");

      const serializedDto = serializeBranchRecord(branchRecord);
      expect(serializedDto.id).toBe(branchDto.id);
      expect(serializedDto.cipherId).toBe(branchDto.cipherId);
      expect(serializedDto.name).toBe(branchDto.name);
      expect(serializedDto.headEventId).toBe(branchDto.headEventId);
      expect(serializedDto.createdAt).toBe(branchDto.createdAt);
    });
  });

  // Scenario 7: DevEx DDL Constant Scenario
  describe("Scenario 7: DevEx DDL Constant", () => {
    it("exports valid SQLite CREATE TABLE IF NOT EXISTS statements for both tables", () => {
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE TABLE IF NOT EXISTS TransformationEventRecord"
      );
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE TABLE IF NOT EXISTS BranchRecord"
      );
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE INDEX IF NOT EXISTS idx_trans_event_cipher_branch"
      );
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE INDEX IF NOT EXISTS idx_trans_event_cipher_seq"
      );
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE INDEX IF NOT EXISTS idx_trans_event_parent"
      );
      expect(SQLITE_MIGRATION_DDL).toContain(
        "CREATE INDEX IF NOT EXISTS idx_branch_cipher"
      );
    });

    it("executes SQLITE_MIGRATION_DDL successfully in an in-memory SQLite database", () => {
      const db = new Database(":memory:");

      // Execute the multi-statement DDL
      db.run(SQLITE_MIGRATION_DDL);

      // Verify tables exist in SQLite master catalog
      const tables = db
        .query(
          "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name ASC"
        )
        .all() as { name: string }[];

      const tableNames = tables.map((t) => t.name);
      expect(tableNames).toContain("TransformationEventRecord");
      expect(tableNames).toContain("BranchRecord");

      // Verify indices exist
      const indices = db
        .query(
          "SELECT name FROM sqlite_master WHERE type='index' ORDER BY name ASC"
        )
        .all() as { name: string }[];

      const indexNames = indices.map((i) => i.name);
      expect(indexNames).toContain("idx_trans_event_cipher_branch");
      expect(indexNames).toContain("idx_trans_event_cipher_seq");
      expect(indexNames).toContain("idx_trans_event_parent");
      expect(indexNames).toContain("idx_branch_cipher");

      // Verify insert and foreign key integrity
      db.run(`
        INSERT INTO TransformationEventRecord (
          id, cipherId, branchName, parentEventId, stateId, sequenceNumber,
          scopeType, transformationName, matrixPayload, metadata
        ) VALUES (
          'e1', 'c1', 'main', NULL, 's1', 0, 'matrix', 'init', '[[0]]', '{}'
        )
      `);

      const inserted = db
        .query("SELECT * FROM TransformationEventRecord WHERE id = 'e1'")
        .get() as Record<string, unknown>;

      expect(inserted.id).toBe("e1");
      expect(inserted.cipherId).toBe("c1");
      expect(inserted.transformationName).toBe("init");

      db.close();
    });

    it("verifies mod22 ring arithmetic helper", () => {
      expect(mod22(0)).toBe(0);
      expect(mod22(21)).toBe(21);
      expect(mod22(22)).toBe(0);
      expect(mod22(23)).toBe(1);
      expect(mod22(-1)).toBe(21);
      expect(mod22(-22)).toBe(0);
    });
  });
});
