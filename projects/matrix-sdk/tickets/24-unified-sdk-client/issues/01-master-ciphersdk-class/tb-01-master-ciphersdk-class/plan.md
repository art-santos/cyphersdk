# Stage Execution Plan: TB-133 Master CipherSDK Class & cyphersdk Singleton

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/` and `src/unified-sdk/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the master `CipherSDK` class, the pre-instantiated global `cyphersdk` singleton, and the central public barrel at `src/index.ts`. This component synthesizes the entire 50-step deciphering lifecycle into a unified, highly ergonomic API with factory overloads, fluent chaining, and complete offline capability.

Boundaries:
- Unified facade encapsulating core vectors, linguistic morphology, matrix optics, profiling, 60 historical ciphers, pattern engine, branching tree, recipes, and visualizers.
- Fulfills the SDK Documentation Law with complete mathematical explanations, complexity metrics, and runnable `@example` blocks on every public method.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/unified-sdk/ciphersdk.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/sdk.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting master client capabilities across 8 distinct BDD scenarios:
  1. **Singleton Pre-Instantiation Scenario**:
     - Given `import { cyphersdk } from "./sdk.ts"`.
     - When inspecting `cyphersdk`.
     - Then `cyphersdk` is an initialized `CipherSDK` instance with `version` string matching `package.json`.
  2. **Text Ingestion & Phrase Construction Scenario**:
     - Given Hebrew text `"בראשית ברא"`.
     - When calling `cyphersdk.newPhrase(text)`.
     - Then it returns a fully functional `Phrase` instance with correct word tokens and gematria.
  3. **WordGroup & CipherWord Construction Scenario**:
     - Given 2D numbers or 1D vectors.
     - When calling `cyphersdk.newWordGroup(...)` and `cyphersdk.newCipherWord(...)`.
     - Then properly initialized, frozen domain vector instances are returned.
  4. **Branching Tree Factory Scenario**:
     - Given `cyphersdk.newBranchingTree("cipher-01")`.
     - When inspecting the tree.
     - Then it returns a functional `BranchingHistoryEngine` initialized with `"main"` branch.
  5. **Session Provisioning Factory Scenario**:
     - Given `await cyphersdk.openSession({ cipherId: "session-test", inMemory: true })`.
     - When executing queries on the session client.
     - Then the session is queryable immediately and closes cleanly.
  6. **Recipe Pipeline Runner Scenario**:
     - Given a valid `DecipheringRecipe` and input matrix.
     - When calling `await cyphersdk.runRecipe(recipe, matrix)`.
     - Then it delegates to `RecipeExecutor` and returns `RecipeExecutionResult`.
  7. **Custom Instance Configuration Scenario**:
     - Given `new CipherSDK({ defaultModulus: 27, defaultStorageDir: "./custom" })`.
     - When inspecting config.
     - Then custom options are honored.
  8. **DevEx Inspection Methods Scenario**:
     - Given `cyphersdk.toString()`.
     - When calling toString.
     - Then it outputs a clean diagnostic summary of the SDK version and subsystems.
- **Verification**: Execute `bun test src/sdk.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/unified-sdk/ciphersdk.types.ts`
  - `src/sdk.ts`
  - `src/index.ts`
- **Action Requirements**:
  1. **Types (`src/unified-sdk/ciphersdk.types.ts`)**:
     - Define `CipherSDKConfig`, `ICipherSDK`, and all factory method signatures.
     - Strict `readonly` modifiers on all properties. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`src/sdk.ts`)**:
     - Scaffold `CipherSDK` class implementing `ICipherSDK`.
     - Decorate every method with exhaustive TSDoc comments explaining mathematical foundations, complexity, and runnable `@example` blocks.
     - Export pre-instantiated singleton `cyphersdk`.
     - Stub methods with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing subsystem integration.
  3. **Barrel Export (`src/index.ts`)**:
     - Re-export `CipherSDK`, `cyphersdk`, core entities, and all public subsystems.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target Files**:
  - `src/sdk.ts`
  - `src/index.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and wire all subsystem factories:
     - `newPhrase`: instantiates `Phrase`.
     - `newWordGroup`: instantiates `WordGroup`.
     - `newCipherWord`: instantiates `CipherWord`.
     - `openSession`: calls `provisionLibSqlSession`.
     - `newBranchingTree`: instantiates `BranchingHistoryEngine`.
     - `runRecipe`: executes `executeRecipe`.
     - Deep immutability and defensive freezing on configuration.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/sdk.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/sdk.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
