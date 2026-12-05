# Stage Execution Plan: TB-130 Visualizer Plugin Registry Quad

- **Parent Cycle Issue**: `../issue.md`
- **Target Workspace**: `@geometry/matrix-sdk` (`src/visualization/visualizer-registry/`)
- **Target Package**: `@geometry/matrix-sdk`
- **Assigned Skill Triad**: `/bdd-specification` ──► `/curry-howard` ──► `/implement` ──► `/diagnosing-bugs`

---

## 1. Objective & Seams

Construct the `VisualizerRegistry` Function-as-a-Component (FaaC) quad inside `src/visualization/visualizer-registry/`. This component implements an extensible plugin registry that manages visualizer plugins, alias routing, and automated heuristic selection based on matrix dimensions and input types.

Boundaries:
- In-memory plugin registry mapping names and aliases to `IVisualizerPlugin` implementations.
- Dimension and topology heuristics determining best plugin matches.
- Pre-registers default plugins (`fractal`, `cymatic`, `mandala`).
- Fulfills the SDK Documentation Law with complete algorithmic specifications and runnable `@example` blocks.

---

## 2. Focused Context (Subagents Read ONLY These Files)
1. `context.md` (Pre-compiled zero-discovery context with contracts and DevEx specs).
2. `src/visualization/visualizer-registry/visualizer-registry.types.ts` (Frozen types).

---

## 3. Sequential Tasks

### Task 1: Author BDD Outside-In Behavioral Test Suite (Phase 1 RED)
- **Assigned Subagent**: Subagent 1 (`sdk-bdd-test-architect`)
- **Loaded Skill**: `/bdd-specification`
- **Target File**: `src/visualization/visualizer-registry/visualizer-registry.test.ts`
- **Action Requirements**:
  Author an adversarial, outside-in test suite asserting registry functionality across 8 distinct BDD scenarios:
  1. **Default Pre-Registered Plugins Scenario**:
     - Given `defaultVisualizerRegistry`.
     - When inspecting registered plugins.
     - Then `"fractal"`, `"cymatic"`, and `"mandala"` are present and queryable.
  2. **Lookup by Primary Name Scenario**:
     - Given the registry.
     - When calling `registry.get("fractal")`.
     - Then it returns the `IVisualizerPlugin` instance for fractal visualizer.
  3. **Lookup by Alias Scenario**:
     - Given a plugin with alias `["rule-of-thirds"]`.
     - When calling `registry.get("rule-of-thirds")`.
     - Then it resolves to the same plugin instance.
  4. **Unregistered Plugin Error Scenario**:
     - Given an unregistered name `"unknown-plugin"`.
     - When calling `registry.get("unknown-plugin")`.
     - Then it throws `VisualizerNotFoundError` with the requested name.
  5. **Auto-Detection for 3^k Matrix Scenario**:
     - Given a $9 \times 9$ or $27 \times 27$ matrix.
     - When calling `registry.autoDetect(matrix)`.
     - Then it automatically resolves to `"fractal"`.
  6. **Auto-Detection for Non-Power-of-3 Square Matrix Scenario**:
     - Given a $4 \times 4$ or $5 \times 5$ square matrix.
     - When calling `registry.autoDetect(matrix)`.
     - Then it resolves to `"cymatic"`.
  7. **Auto-Detection for 1D Word Array Scenario**:
     - Given a 1D string array `["אמת", "שלום"]`.
     - When calling `registry.autoDetect(words)`.
     - Then it resolves to `"mandala"`.
  8. **Custom Plugin Registration & Unregistration Scenario**:
     - Given a new custom plugin.
     - When calling `registry.register(plugin)` followed by `registry.unregister(plugin.name)`.
     - Then the plugin is added and subsequent lookups succeed, then removed and lookups fail.
- **Verification**: Execute `bun test src/visualization/visualizer-registry/visualizer-registry.test.ts`. Assert runner fails with exit code `1` predictably (RED).

---

### Task 2: Scaffold Curry-Howard Skeletons & Frozen Types (Phase 2 Skeletons)
- **Assigned Subagent**: Subagent 2 (`sdk-curry-howard-architect`)
- **Loaded Skill**: `/curry-howard`
- **Target Files**:
  - `src/visualization/visualizer-registry/visualizer-registry.types.ts`
  - `src/visualization/visualizer-registry/visualizer-registry.ts`
  - `src/visualization/visualizer-registry/index.ts`
- **Action Requirements**:
  1. **Types (`visualizer-registry.types.ts`)**:
     - Formalize `VisualizerNotFoundError` using `Schema.TaggedError`.
     - Define `VisualizerOutput`, `IVisualizerPlugin`, `VisualizerPluginDescriptor`, and `VisualizerRegistryInterface`.
     - Strict `readonly` modifiers on all properties and arrays. Zero `: any`, zero `@ts-ignore`.
  2. **Skeleton & Documentation Law (`visualizer-registry.ts`)**:
     - Scaffold `VisualizerRegistry` class and export `defaultVisualizerRegistry`.
     - Decorate all classes, methods, and properties with exhaustive TSDoc comments explaining auto-detection heuristics, complexity ($O(1)$), and runnable `@example` blocks.
     - Stub with throwing typed errors.
     - Embed `// IMPLEMENTER INSTRUCTIONS:` detailing Map storage and alias resolution.
  3. **Barrel Export (`index.ts`)**:
     - Re-export `VisualizerRegistry`, `defaultVisualizerRegistry`, types, and errors.
  4. **Compile-Time Proof Gate**:
     - Run `bun x tsc -p ./geometry/tsconfig.json --noEmit`. Assert exit code `0` (**FROZEN SIGNATURES**).

---

### Task 3: Implement Pure Functional Logic & DevEx Polish (Phase 3 GREEN)
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Loaded Skill**: `/implement`
- **Target File**: `src/visualization/visualizer-registry/visualizer-registry.ts`
- **Action Requirements**:
  1. Ingest frozen signatures and implement registry logic:
     - Internal `Map<string, IVisualizerPlugin>` for primary names.
     - Internal `Map<string, string>` for alias-to-primary name mapping.
     - `register(plugin)`: registers primary name and all aliases.
     - `get(nameOrAlias)`: resolves alias, looks up plugin, throws `VisualizerNotFoundError` if missing.
     - `autoDetect(input)`: inspects dimensions:
       - If 2D square matrix with length $3^k$ ($k \ge 1$), return "fractal".
       - If 2D square matrix, return "cymatic".
       - If 1D string array or words, return "mandala".
       - Fallback to first compatible plugin via `plugin.canRender(input)`.
     - `[Symbol.iterator]()` yielding all registered plugins.
     - Register built-in default plugins in `defaultVisualizerRegistry`.
  2. Strict preservation of frozen signatures established by Curry-Howard architect.
  3. Drive all Phase 1 BDD unit tests to 100% GREEN.

---

### Task 4: CI Gatekeeper & Quality Audit
- **Assigned Subagent**: Subagent 3 (`sdk-pure-logic-implementer`)
- **Governing Skills**: `/diagnosing-bugs`
- **Action Requirements**:
  1. `bun test src/visualization/visualizer-registry/visualizer-registry.test.ts` (Assert 100% green).
  2. `bun x tsc -p ./geometry/tsconfig.json --noEmit` (Assert 0 errors).
  3. Static audit: Assert zero `: any`, `as any`, or `@ts-ignore`.

---

## 4. Measurable Done Objective
- **Terminal Command**: `bun x tsc -p ./geometry/tsconfig.json --noEmit && bun test src/visualization/visualizer-registry/visualizer-registry.test.ts`
- **Expected Exit Code**: `0`
- **Output Assertion**: Clean typecheck and all 8 BDD test scenarios pass green.
