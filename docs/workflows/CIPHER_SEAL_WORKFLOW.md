# Workflow Spec: Dual-Geometric Cipher & Autonomous Loop Engineering

## 1. Executive Summary & Core Directives
This workflow governs the deterministic, end-to-end implementation of the Dual-Geometric Seal of Revelation 22:21 (Line 1: $3 \times 3 \times 3 = 27$ Cube; Line 2: $4 \times 4 = 16$ Keystone Matrix), the 4D Tesseract projection engine, the 16-letter "Book of Revelation" colophon cipher, and modular refactoring under `geometry/cipher/`.

The primary operational directives are:
1. **Full Vertical Slice Cohesion:** Migration occurs modularly. Each geometric feature is developed alongside its mathematical proof, unit test suite, and visual export.
2. **TDD & Exhaustive Symmetries First (Red-Green-Refactor):** Define mathematical invariants and write failing test assertions BEFORE implementing code.
3. **STRICT ZERO-COST INVARIANT (Local SQLite Only):** All lexicon lookups must query the local indexed SQLite database (`geometry/data/lexicon.db`). Zero external network calls.
4. **Zero Runtime Dependencies for Visuals:** Visualizer HTML must be self-contained (standalone Three.js via unpkg CDN with embedded Canvas fallback); SVGs must be pure vector XML strings.
5. **Zero-Defect Quality Gate:** Every phase must pass `bun test` with 100% green status across all unit tests and zero TypeScript compiler errors.

---

## 2. Directory Hierarchy

```text
geometry/
├── cipher/
│   ├── matrix-2d.ts            # 2D normalization, Atbash inversion, spatial reflection
│   ├── cube-3d.ts              # 3D Cube (3x3x3) data structures, centroid, 178 rays
│   ├── tesseract-4d.ts         # 4D Tesseract (2^4=16) Vector4, 6-plane rotation, stereographic projection
│   ├── ray-tracer-2d.ts        # 2D Ray tracing (Straight, Serpent, 516 Triangles)
│   ├── keystone.ts             # Keystone (0,2)ת isolation & vector radiance
│   ├── phrases.ts              # Contiguous node chaining & 10-node Eulerian circuit
│   ├── temple.ts               # Temple decomposition (12-cell wall vs. 4-cell throne)
│   ├── coupling.ts             # Dual-seal coupling tensor (5057 + 3916 = 8973)
│   ├── deduplication.ts        # Root-lemma card consolidation & sofit aggregation
│   ├── synthesis.ts            # Dynamic executive synthesis ranking
│   ├── visualizer.ts           # Three.js 3D WebGL HTML & SVG vector generators
│   ├── colophon.ts  # 16-letter 'Book of Revelation' cipher engine
│   ├── monograph.ts            # Automated SEAL_MONOGRAPH.md generator
│   └── index.ts                # Public barrel re-exporting all APIs
│
├── cipher-matrix.ts            # Backwards-compatible public facade
├── cli.ts                      # CLI flags (--cube, --keystone, --temple, --phrases, --plot, --dual-seal)
├── cipher-matrix.test.ts       # Comprehensive unit & integration test suite
│
├── seal_visualizer.html        # Interactive 3D WebGL visualizer (Cube, Tesseract, Temple modes)
├── seal_keystone_2d.svg        # 2D Vector graphic of Keystone Seal
├── seal_cube_3d.svg            # 3D Isometric projection vector graphic of Cube
├── SEAL_DECRYPTOGRAPH_3D.txt   # Unified 3D Decryptograph Report
├── COLOPHON_DECRYPTOGRAPH.txt # Colophon Decryptograph Report
├── ΜΕΤΑ_ΤΩΝ_ΑΓΙΩΝ_ΑΜΗΝ_phrases.txt # Canonical Phrasal Catalog
└── SEAL_MONOGRAPH.md           # Formal academic monograph with proofs
```

---

## 3. The 16-Step Micro-Loop Protocol

```text
[Trigger: Next Pending Task in PLAN.md]
                           │
                           ▼
    === PHASE 1: FORENSIC MATHEMATICAL AUDIT (cipher-forensic-auditor) ===
    Stage 1:  Extract Uncial Scriptio Continua & Character Count (Line 1: 27, Line 2: 16, Colophon: 16)
    Stage 2:  Audit Cartesian Coordinates ((z,y,x) in 3D, (row,col) in 2D, (x,y,z,w) in 4D)
    Stage 3:  Calculate Invariant Gematria & Isopsephy Energy Sums
    Stage 4:  Verify Greek Atbash & Hebrew Mispar Gadol Bijective Maps
                           │
                           ▼
    === PHASE 2: TEST MULTIPLICATION & TDD (cipher-test-multiplier) ===
    Stage 5:  Author Unit Tests in `cipher-matrix.test.ts` [RED PHASE - MUST FAIL]
    Stage 6:  Author Space Diagonal & Centroid Coordinate Assertions
    Stage 7:  Author Keystone Intersection & Eulerian Circuit Assertions
    Stage 8:  Author Temple Decomposition & Partition Invariant Assertions
                           │
                           ▼
    === PHASE 3: CODE IMPLEMENTATION (cipher-code-implementer) ===
    Stage 9:  Implement Modular Engine in `geometry/cipher/*`
    Stage 10: Implement 3D Cube Ray-Tracer (178 paths) & Dual Coupling Tensor
    Stage 11: Implement Keystone Filter, Contiguous Phrasal Chaining & Temple Engine
    Stage 12: Implement Standalone Three.js Visualizer HTML & SVG Generators
    Stage 13: Wire CLI Flags & Automated Report Hooks in `geometry/cli.ts`
                           │
                           ▼
    === PHASE 4: AUTONOMOUS HEALING & VERIFICATION (cipher-healing-verifier) ===
    Stage 14: Execute Autonomous Non-Stop Self-Healing Loop:
      ├─ Run `bun test` across all test suites
      ├─ Catch coordinate, off-by-one, or import errors
      ├─ Apply surgical fixes to engine and re-verify
      └─ Repeat until 100% GREEN (Zero failures)
                           │
                           ▼
    === PHASE 5: ARTIFACT GENERATION & MONOGRAPH EXPORT (cipher-code-implementer) ===
    Stage 15: Generate Visuals & Reports:
      ├─ Produce `seal_visualizer.html`, `seal_keystone_2d.svg`, `seal_cube_3d.svg`
      ├─ Produce `SEAL_DECRYPTOGRAPH_3D.txt`, `COLOPHON_DECRYPTOGRAPH.txt`, `SEAL_MONOGRAPH.md`
      └─ Verify HTML opens cleanly without browser console errors
                           │
                           ▼
    === PHASE 6: CHECKOFF & ADVANCE (cipher-seal-orchestrator) ===
    Stage 16: Mark Phase Completed in PLAN.md and advance to next phase non-stop.
```

---

## 4. Subagent Autonomous Delegation Specifications

### A. `cipher-seal-orchestrator` (Master Loop Manager)
* **Mode:** `primary`
* **Purpose:** Reads `PLAN.md`, tracks overall progress with `todowrite`, and dispatches worker subagents phase-by-phase sequentially without pausing between steps.

### B. `cipher-forensic-auditor` (Mathematical & Paleographic Specialist)
* **Mode:** `subagent`
* **Deliverables:** Mathematical audit contracts detailing character lengths, uncial scriptio continua, coordinate bounds, Atbash bijective mappings, and invariant energy sums.

### C. `cipher-test-multiplier` (Test-Driven Development Specialist)
* **Mode:** `subagent`
* **Deliverables:** Exhaustive unit and integration test assertions in `geometry/cipher-matrix.test.ts` covering 3D space diagonals, 4D hypercubes, keystone intersections, Eulerian circuits, and temple partitions.

### D. `cipher-code-implementer` (Modular TypeScript & Visual Specialist)
* **Mode:** `subagent`
* **Deliverables:** Production TypeScript modules in `geometry/cipher/*`, standalone Three.js WebGL visualizer (`seal_visualizer.html`), vector SVGs, and CLI flags in `geometry/cli.ts`.

### E. `cipher-healing-verifier` (Autonomous Diagnostic Healer)
* **Mode:** `subagent`
* **Deliverables:** Non-stop test-driven repair loop running `bun test`, diagnosing failures, fixing root causes, and re-running until 100% green.

---

## 5. Subagent Structured Output Standards

### Pre-Task Handshake (Before Coding):
```markdown
### 📋 Cipher Subagent Pre-Task Handshake
- **Target Phase:** [Phase Number & Title]
- **Target Files:** `geometry/cipher/[module].ts`, `geometry/cipher-matrix.test.ts`
- **Mathematical Invariant:** [e.g., Grand Total 3916, Space Diagonals, 8973 Coupling]
- **Subagent Role:** [Forensic Auditor / Test Multiplier / Code Implementer / Healing Verifier]
- **Expected Artifact:** [Code / Tests / Visuals / Reports]
```

### Completion Report:
```markdown
### ✅ Cipher Subagent Task Completed
- **Phase:** [Phase Number & Title]
- **Modules Implemented:** `geometry/cipher/[module].ts`
- **Tests Passing:** 100% Green (`bun test`)
- **Artifacts Verified:** [List of generated files]
- **Mathematical Invariants Verified:** [List of confirmed sums]
```
