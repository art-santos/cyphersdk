# AGENTS.MD: TYDD & CURRY-HOWARD ARCHITECTURAL SPECIFICATION

> **Target Audience:** Autonomous AI Agents, Coding Assistants (Claude, Cursor, Copilot), and Staff Engineers.  
> **Philosophy:** Curry-Howard Isomorphism (Propositions as Types, Programs as Proofs).  
> **Package:** `@geometry/matrix-sdk` / `geometry`  
> **Standard:** Strict Feature-Based Colocation with Sub-Function Encapsulation.  

---

## 1. The Curry-Howard File Suffixes

Every file inside a feature directory (`src/features/[feature-name]/`) must use a strict suffix defining its exact role in the formal proof system:

| File Suffix | Proof Role | Description & Content Rules |
| :--- | :--- | :--- |
| **`*.models.ts`** | **The Axioms** | Pure TypeScript types, interfaces, and algebraic data types ONLY. **Zero runtime code. Zero imports from runtime libraries. Zero external dependencies.** |
| **`*.schema.ts`** | **The I/O Propositions** | Strict Effect validation schemas (`import { Schema } from "effect"`) defining data entering and exiting the boundary layer. Exports inferred TypeScript types (`Schema.Schema.Type<typeof ...>`). **Zero business logic.** |
| **`*.ports.ts`** | **The Dependency Propositions** | Formal interfaces defining contracts for external dependencies (database clients, file systems, network gateways). Defines what the service requires to function. |
| **`*.spec.ts`** | **The Empirical Proofs** | Unit and integration test suites written strictly against the schemas, ports, and models before or alongside implementation. Mocks ports via explicit dependency injection. |
| **`*.service.ts`** | **The Constructive Proof** | The core deterministic business logic and mathematical algorithms that satisfy the type axioms and empirical tests. Orchestrates ports and models. Rich TSDoc comments explaining edge cases and mathematical proofs. |
| **`*.repo.ts`** | **The Storage Infrastructure Proof** | Concrete database adapter implementation satisfying `*.ports.ts` (LibSQL SQLite queries, Prisma, file system persistence). Pure functions accepting client instances explicitly. |
| **`*.route.ts`** | **The Interface Infrastructure Proof** | Transport boundary handlers (Bun.serve HTTP routes, CLI command handlers, Speakeasy MCP tool definitions). Validates input through `*.schema.ts` before calling `*.service.ts`. |
| **`README.md`** | **The Informal Specification** | Local domain manual for AI agents: explains domain vocabulary, state machines, Ring $\mathbb{Z}/22\mathbb{Z}$ invariants, and non-negotiable operational laws. |

---

## 2. Sub-Function Encapsulation (Strict Semantic Nesting)

When a feature contains complex sub-functions (e.g. matrix inversion, specific historical cipher algorithms, cryptographic hashing, vector projection):
1. **NEVER create generic `utils.ts` or `helpers.ts` files.** The word "utils" is strictly forbidden.
2. **Create a dedicated subfolder** named semantically by what it algebraically or mechanically does (e.g., `matrix-inversion/`, `crib-slider/`, `sha256-envelope/`).
3. **Apply the same Curry-Howard file suffixes** inside the subfolder:
   ```text
   src/features/[feature-name]/[sub-function]/
   ├── README.md             # Local context for this sub-function
   ├── [sub].models.ts       # (Optional) Sub-function pure types
   ├── [sub].schema.ts       # (Optional) Sub-function input/output Effect schemas
   ├── [sub].spec.ts         # Empirical proofs for the sub-function
   └── [sub].service.ts      # Sub-function constructive proof logic
   ```

---

## 3. Anti-Patterns & Banned Constructs

* **BANNED: Barrel Export Files (`index.ts`) in Features:** Do NOT create `index.ts` files inside feature directories. Consumers must import directly from the source file (e.g., `import { normalizeRingOrdinal } from "./features/core-vectors/core-vectors.service.ts"`). This prevents circular dependencies and protects LLM context windows from useless re-export noise.
* **BANNED: Type-Checking Suppressions:** `@ts-ignore`, `@ts-expect-error`, and `@ts-nocheck` are strictly rejected by the CI quality gate.
* **BANNED: `any` Types:** Zero instances of `any`. Use typed generics, `unknown` with schema validation, or algebraic union types.
* **BANNED: Monolithic Files ($> 400$ lines):** Decompose large files into semantic sub-functions immediately.
* **BANNED: Direct Database Imports:** Repositories must take the DB client (`LibSqlClient`) as an explicit parameter. Never import a global mutable DB connection.

---

## 4. Canonical Feature Folder Archetype

```text
src/features/[feature-name]/
├── README.md                 # 1. Informal Spec (Domain vocabulary, bounds, invariants)
├── [feature].models.ts       # 2. Axioms (Pure TypeScript domain interfaces)
├── [feature].schema.ts       # 3. I/O Propositions (Zod validation schemas & inferred types)
├── [feature].ports.ts        # 4. Dependency Propositions (Storage & gateway interfaces)
├── [feature].spec.ts         # 5. Empirical Proofs (Colocated Bun unit & integration tests)
├── [feature].service.ts      # 6. Constructive Proof (Core business & mathematical logic)
├── [feature].repo.ts         # 7. Storage Infrastructure (LibSQL / SQLite query implementations)
├── [feature].route.ts        # 8. Interface Infrastructure (HTTP / CLI / MCP routes)
│
└── [sub-function]/           # Semantic sub-module (e.g. modular-inverse/)
    ├── README.md             # Sub-function context & invariants
    ├── [sub].schema.ts       # Sub-function parameter schemas
    ├── [sub].spec.ts         # Sub-function unit tests
    └── [sub].service.ts      # Sub-function algorithmic proof
```

---

## 5. Mathematical Invariants of this Monorepo

All features operating on ancient matrix ciphers and linguistic models must preserve:
1. **Quotient Ring $\mathbb{Z}/22\mathbb{Z}$:** All modular arithmetic must use Euclidean safe reduction:
   $$\text{mod}_{22}(n) = ((n \pmod{22}) + 22) \pmod{22} \in [0, 21]$$
2. **Grand Total Sum:** $\Sigma = \sum_{i,j} M_{i,j} = 3916$ ($44 \times F_{11} = T_{88}$)
3. **Corner Diagonal Coupling:** $M_{0,0} + M_{0,C-1} + M_{R-1,0} + M_{R-1,C-1} = 1690$
4. **Anti-Diagonal Trace:** $\text{AntiTr}(M) = \sum_{i=0}^{N-1} M_{i, N-1-i} = 92$
5. **Main Diagonal Trace:** $\text{Tr}(M) = \sum_{i=0}^{N-1} M_{i,i} = 1720$
6. **Cartesian Coordinates:** Zero-indexed $(row, col) \in [0, 3] \times [0, 3]$. Never confuse Cartesian matrix coordinates with Semitic right-to-left reading flow.
