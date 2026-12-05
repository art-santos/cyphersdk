# XState v5 & Three.js Canvas Cipher Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement a formal statechart architecture using XState v5 to govern user interactions, gesture thresholding, 2D/3D camera transitions, and cipher validation workflows for the pure-canvas Three.js puzzle game, seamlessly bridged to the Effect TS immutable state backend.

**Architecture:** Two coordinated XState v5 state machines structure the application: `interactionMachine` (disambiguates pointer events, evaluates drag thresholds, separates tile clicks from row/slice drags, and locks input during animations) and `puzzleSessionMachine` (orchestrates level loading, 2D/3D mode transitions, async word validation actors, and victory cascades). An event-driven bridge (`XStateEffectBridge`) routes emitted XState intents directly to the Effect TS runtime via `Effect.runFork` and reflects Effect `SubscriptionRef` changes back to the actor system.

**Tech Stack:** TypeScript (strict mode, zero `: any`), Bun (`bun test`), XState v5 (`xstate`), Three.js (`three`), GSAP (`gsap`), Effect TS (`effect`).

---

## Global Constraints

- **Strict XState v5 Patterns:** Strictly use XState v5 syntax (`setup({...}).createMachine({...})`, `assertEvent`, `emit`, `fromPromise`, `fromCallback`). Zero legacy v4 patterns (`cond`, `schema`, `services`, `interpret`).
- **No DOM / Pure Canvas Scope:** All visual interaction occurs on a single `<canvas>` driven by a single `PerspectiveCamera`. No HTML/CSS overlays or DOM accessibility trees.
- **Finite Modes in States, Not Context:** Modes like `evaluating`, `slidingRow`, `rotatingSlice`, `orbitingCamera`, `transitioningMode`, and `snapping` must be modeled as discrete finite states with semantic tags (`interactive`, `locked`, `dragging`).
- **Pure Effect TS Interop:** The state machines must never directly mutate Effect TS state. All mutations flow through emitted `UserIntent` events executed via `Effect.runFork`.
- **Zero-Defect Quality Gate:** Every task must pass `bun test` with 100% green status and `bun x tsc -p ./geometry/tsconfig.json --noEmit` with zero errors.

---

## File Structure

```
geometry/src/game-client/
├── state-machines/
│   ├── interaction/
│   │   ├── interaction.types.ts                  # HitTarget, context, events, emitted intents
│   │   ├── interaction.test.ts                   # Unit tests for gesture transitions & guards
│   │   ├── interaction.machine.ts                # XState v5 interaction statechart
│   │   └── index.ts
│   ├── puzzle-session/
│   │   ├── puzzle-session.types.ts               # Session context, validation events, mode states
│   │   ├── puzzle-session.test.ts                # Unit tests for session lifecycle & actors
│   │   ├── puzzle-session.machine.ts             # XState v5 session & mode statechart
│   │   └── index.ts
│   ├── bridge/
│   │   ├── xstate-effect-bridge.types.ts
│   │   ├── xstate-effect-bridge.test.ts
│   │   ├── xstate-effect-bridge.ts               # Binds XState actors to Effect TS SubscriptionRef
│   │   └── index.ts
│   └── index.ts
├── scene/
│   ├── camera-director.ts                        # Perspective 2D/3D frustum transitions
│   └── canvas-hud.ts                             # Camera-pinned interactive buttons
├── components-2d/
│   ├── toroidal-slider.ts                        # Toroidal wrap-around mechanics
│   └── cardan-grille-mesh.ts                     # Aperture geometry plate
├── components-3d/
│   └── cube-slice-engine.ts                      # Rubik-style layer rotation engine
└── index.ts
```

---

## Phase 1: XState v5 Interaction Statechart

### Task 1: Pointer & Gesture Interaction Machine (`interactionMachine`)

**Files:**
- Create: `geometry/src/game-client/state-machines/interaction/interaction.types.ts`
- Create: `geometry/src/game-client/state-machines/interaction/interaction.test.ts`
- Create: `geometry/src/game-client/state-machines/interaction/interaction.machine.ts`
- Create: `geometry/src/game-client/state-machines/interaction/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export type HitTarget =
    | { readonly kind: "tile2d"; readonly row: number; readonly col: number; readonly id: string }
    | { readonly kind: "voxel3d"; readonly x: number; readonly y: number; readonly z: number; readonly normal: readonly [number, number, number] }
    | { readonly kind: "hud"; readonly buttonId: string }
    | { readonly kind: "background" };

  export interface InteractionContext {
    readonly pointerStart: { readonly x: number; readonly y: number };
    readonly pointerCurrent: { readonly x: number; readonly y: number };
    readonly dragThresholdPx: number;
    readonly activeTarget: HitTarget | null;
    readonly selectedWordPath: readonly string[];
  }

  export const interactionMachine = setup({...}).createMachine({...});
  ```

- [ ] **Step 1: Write the failing unit tests**

```typescript
// geometry/src/game-client/state-machines/interaction/interaction.test.ts
import { describe, it, expect } from "bun:test";
import { createActor } from "xstate";
import { interactionMachine } from "./interaction.machine.ts";

describe("interactionMachine (XState v5)", () => {
  it("starts in idle with interactive tag", () => {
    const actor = createActor(interactionMachine).start();
    expect(actor.getSnapshot().value).toBe("idle");
    expect(actor.getSnapshot().hasTag("interactive")).toBe(true);
    actor.stop();
  });

  it("transitions to evaluating on POINTER_DOWN and stays below drag threshold", () => {
    const actor = createActor(interactionMachine).start();
    actor.send({
      type: "POINTER_DOWN",
      x: 100,
      y: 100,
      target: { kind: "tile2d", row: 0, col: 1, id: "tile_0_1" }
    });

    expect(actor.getSnapshot().value).toBe("evaluating");
    expect(actor.getSnapshot().context.activeTarget).toEqual({ kind: "tile2d", row: 0, col: 1, id: "tile_0_1" });

    // Move 3px (below 6px threshold) -> remains evaluating
    actor.send({ type: "POINTER_MOVE", x: 103, y: 100 });
    expect(actor.getSnapshot().value).toBe("evaluating");
    actor.stop();
  });

  it("transitions to dragging.slidingRow when 2D tile is dragged past threshold", () => {
    const actor = createActor(interactionMachine).start();
    actor.send({
      type: "POINTER_DOWN",
      x: 100,
      y: 100,
      target: { kind: "tile2d", row: 0, col: 1, id: "tile_0_1" }
    });

    // Move 12px -> exceeds 6px threshold
    actor.send({ type: "POINTER_MOVE", x: 112, y: 100 });
    expect(actor.getSnapshot().matches({ dragging: "slidingRow" })).toBe(true);
    expect(actor.getSnapshot().hasTag("dragging")).toBe(true);

    // Releasing pointer moves to snapping and tags as locked
    actor.send({ type: "POINTER_UP" });
    expect(actor.getSnapshot().value).toBe("snapping");
    expect(actor.getSnapshot().hasTag("locked")).toBe(true);

    // Animation completion returns machine to idle
    actor.send({ type: "ANIMATION_COMPLETE" });
    expect(actor.getSnapshot().value).toBe("idle");
    actor.stop();
  });

  it("emits HUD intent on clean click without drag", () => {
    let emittedHudBtn: string | null = null;
    const actor = createActor(interactionMachine).start();

    actor.on("intent.triggerHud", (event) => {
      emittedHudBtn = event.buttonId;
    });

    actor.send({
      type: "POINTER_DOWN",
      x: 50,
      y: 50,
      target: { kind: "hud", buttonId: "toggle-3d" }
    });
    actor.send({ type: "POINTER_UP" });

    expect(emittedHudBtn).toBe("toggle-3d");
    expect(actor.getSnapshot().value).toBe("idle");
    actor.stop();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test geometry/src/game-client/state-machines/interaction/interaction.test.ts`
Expected: FAIL (Cannot find module)

- [ ] **Step 3: Implement `interaction.types.ts` and `interaction.machine.ts`**

```typescript
// geometry/src/game-client/state-machines/interaction/interaction.types.ts
export type HitTarget =
  | { readonly kind: "tile2d"; readonly row: number; readonly col: number; readonly id: string }
  | { readonly kind: "voxel3d"; readonly x: number; readonly y: number; readonly z: number; readonly normal: readonly [number, number, number] }
  | { readonly kind: "hud"; readonly buttonId: string }
  | { readonly kind: "background" };

export interface InteractionContext {
  readonly pointerStart: { readonly x: number; readonly y: number };
  readonly pointerCurrent: { readonly x: number; readonly y: number };
  readonly dragThresholdPx: number;
  readonly activeTarget: HitTarget | null;
  readonly selectedWordPath: readonly string[];
}

export type InteractionEvent =
  | { readonly type: "POINTER_DOWN"; readonly x: number; readonly y: number; readonly target: HitTarget }
  | { readonly type: "POINTER_MOVE"; readonly x: number; readonly y: number }
  | { readonly type: "POINTER_UP" }
  | { readonly type: "ANIMATION_COMPLETE" }
  | { readonly type: "CLEAR_SELECTION" };

export type InteractionEmitted =
  | { readonly type: "intent.shiftRow"; readonly row: number; readonly deltaX: number }
  | { readonly type: "intent.rotateSlice"; readonly axis: "x" | "y" | "z"; readonly layer: number; readonly direction: 1 | -1 }
  | { readonly type: "intent.orbitCamera"; readonly deltaX: number; readonly deltaY: number }
  | { readonly type: "intent.triggerHud"; readonly buttonId: string }
  | { readonly type: "intent.selectTile"; readonly target: HitTarget }
  | { readonly type: "intent.submitWord"; readonly path: readonly string[] };
```

```typescript
// geometry/src/game-client/state-machines/interaction/interaction.machine.ts
import { setup, assign, assertEvent } from "xstate";
import type {
  HitTarget,
  InteractionContext,
  InteractionEvent,
  InteractionEmitted
} from "./interaction.types.ts";

export const interactionMachine = setup({
  types: {
    context: {} as InteractionContext,
    events: {} as InteractionEvent,
    emitted: {} as InteractionEmitted,
    input: {} as { readonly dragThresholdPx?: number }
  },
  guards: {
    isPastThreshold: ({ context }) => {
      const dx = context.pointerCurrent.x - context.pointerStart.x;
      const dy = context.pointerCurrent.y - context.pointerStart.y;
      return Math.hypot(dx, dy) >= context.dragThresholdPx;
    },
    isTileHit: ({ context }) => context.activeTarget?.kind === "tile2d",
    isVoxelHit: ({ context }) => context.activeTarget?.kind === "voxel3d",
    isHudHit: ({ context }) => context.activeTarget?.kind === "hud"
  },
  actions: {
    recordPointerDown: assign({
      pointerStart: ({ event }) => {
        assertEvent(event, "POINTER_DOWN");
        return { x: event.x, y: event.y };
      },
      pointerCurrent: ({ event }) => {
        assertEvent(event, "POINTER_DOWN");
        return { x: event.x, y: event.y };
      },
      activeTarget: ({ event }) => {
        assertEvent(event, "POINTER_DOWN");
        return event.target;
      }
    }),
    updatePointerPosition: assign({
      pointerCurrent: ({ event }) => {
        assertEvent(event, "POINTER_MOVE");
        return { x: event.x, y: event.y };
      }
    }),
    resetTarget: assign({
      activeTarget: () => null
    }),
    emitHudClick: setup().emit(({ context }) => {
      if (context.activeTarget?.kind === "hud") {
        return { type: "intent.triggerHud", buttonId: context.activeTarget.buttonId };
      }
    }),
    emitSelectTile: setup().emit(({ context }) => {
      if (context.activeTarget) {
        return { type: "intent.selectTile", target: context.activeTarget };
      }
    }),
    emitOrbit: setup().emit(({ context }) => {
      const dx = context.pointerCurrent.x - context.pointerStart.x;
      const dy = context.pointerCurrent.y - context.pointerStart.y;
      return { type: "intent.orbitCamera", deltaX: dx, deltaY: dy };
    }),
    emitShiftRow: setup().emit(({ context }) => {
      if (context.activeTarget?.kind === "tile2d") {
        const dx = context.pointerCurrent.x - context.pointerStart.x;
        return { type: "intent.shiftRow", row: context.activeTarget.row, deltaX: dx };
      }
    }),
    appendWordPath: assign({
      selectedWordPath: ({ context }) => {
        if (context.activeTarget?.kind === "tile2d") {
          return [...context.selectedWordPath, context.activeTarget.id];
        }
        return context.selectedWordPath;
      }
    }),
    clearWordPath: assign({
      selectedWordPath: () => []
    })
  }
}).createMachine({
  id: "interaction",
  initial: "idle",
  context: ({ input }) => ({
    pointerStart: { x: 0, y: 0 },
    pointerCurrent: { x: 0, y: 0 },
    dragThresholdPx: input?.dragThresholdPx ?? 6,
    activeTarget: null,
    selectedWordPath: []
  }),
  states: {
    idle: {
      tags: ["interactive"],
      on: {
        POINTER_DOWN: {
          target: "evaluating",
          actions: ["recordPointerDown"]
        },
        CLEAR_SELECTION: {
          actions: ["clearWordPath"]
        }
      }
    },
    evaluating: {
      tags: ["tracking"],
      on: {
        POINTER_MOVE: [
          {
            guard: "isPastThreshold",
            target: "dragging",
            actions: ["updatePointerPosition"]
          },
          {
            actions: ["updatePointerPosition"]
          }
        ],
        POINTER_UP: [
          {
            guard: "isHudHit",
            target: "idle",
            actions: ["emitHudClick", "resetTarget"]
          },
          {
            target: "selecting",
            actions: ["emitSelectTile", "appendWordPath", "resetTarget"]
          }
        ]
      }
    },
    dragging: {
      tags: ["dragging", "tracking"],
      initial: "resolving",
      states: {
        resolving: {
          always: [
            { guard: "isTileHit", target: "slidingRow" },
            { guard: "isVoxelHit", target: "rotatingSlice" },
            { target: "orbitingCamera" }
          ]
        },
        slidingRow: {
          on: {
            POINTER_MOVE: {
              actions: ["updatePointerPosition", "emitShiftRow"]
            },
            POINTER_UP: {
              target: "#interaction.snapping",
              actions: ["resetTarget"]
            }
          }
        },
        rotatingSlice: {
          on: {
            POINTER_MOVE: {
              actions: ["updatePointerPosition"]
            },
            POINTER_UP: {
              target: "#interaction.snapping",
              actions: ["resetTarget"]
            }
          }
        },
        orbitingCamera: {
          on: {
            POINTER_MOVE: {
              actions: ["updatePointerPosition", "emitOrbit"]
            },
            POINTER_UP: {
              target: "#interaction.idle",
              actions: ["resetTarget"]
            }
          }
        }
      }
    },
    selecting: {
      tags: ["interactive"],
      after: {
        300: {
          target: "idle"
        }
      },
      on: {
        POINTER_DOWN: {
          target: "evaluating",
          actions: ["recordPointerDown"]
        }
      }
    },
    snapping: {
      tags: ["locked", "animating"],
      on: {
        ANIMATION_COMPLETE: {
          target: "idle"
        }
      }
    }
  }
});
```

```typescript
// geometry/src/game-client/state-machines/interaction/index.ts
export * from "./interaction.types.ts";
export * from "./interaction.machine.ts";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/game-client/state-machines/interaction/interaction.test.ts`
Expected: PASS (4 tests passing)

- [ ] **Step 5: Commit**

```bash
git add geometry/src/game-client/state-machines/interaction/
git commit -m "feat(xstate): implement XState v5 interaction and gesture statechart"
```

---

## Phase 2: XState v5 Puzzle Session & Validation Machine

### Task 2: Session & Mode Coordinator (`puzzleSessionMachine`)

**Files:**
- Create: `geometry/src/game-client/state-machines/puzzle-session/puzzle-session.types.ts`
- Create: `geometry/src/game-client/state-machines/puzzle-session/puzzle-session.test.ts`
- Create: `geometry/src/game-client/state-machines/puzzle-session/puzzle-session.machine.ts`
- Create: `geometry/src/game-client/state-machines/puzzle-session/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export interface PuzzleSessionContext {
    readonly levelId: string;
    readonly targetWords: readonly string[];
    readonly foundWords: readonly string[];
    readonly currentMode: "2d" | "3d";
    readonly validationError: string | null;
  }

  export const puzzleSessionMachine = setup({...}).createMachine({...});
  ```

- [ ] **Step 1: Write the failing unit tests**

```typescript
// geometry/src/game-client/state-machines/puzzle-session/puzzle-session.test.ts
import { describe, it, expect } from "bun:test";
import { createActor } from "xstate";
import { puzzleSessionMachine } from "./puzzle-session.machine.ts";

describe("puzzleSessionMachine (XState v5)", () => {
  it("initializes in view2D mode", () => {
    const actor = createActor(puzzleSessionMachine, {
      input: {
        levelId: "level_01",
        targetWords: ["CIPHER", "MATRIX"]
      }
    }).start();

    expect(actor.getSnapshot().matches({ playing: "view2D" })).toBe(true);
    expect(actor.getSnapshot().context.targetWords).toEqual(["CIPHER", "MATRIX"]);
    expect(actor.getSnapshot().context.foundWords).toEqual([]);
    actor.stop();
  });

  it("handles mode transition to 3D via camera transition state", () => {
    const actor = createActor(puzzleSessionMachine).start();

    actor.send({ type: "mode.toggle" });
    expect(actor.getSnapshot().matches({ playing: "transitioningCamera" })).toBe(true);
    expect(actor.getSnapshot().hasTag("locked")).toBe(true);

    actor.send({ type: "camera.transitionComplete" });
    expect(actor.getSnapshot().matches({ playing: "view3D" })).toBe(true);
    actor.stop();
  });

  it("transitions to solved when all target words are found", () => {
    const actor = createActor(puzzleSessionMachine, {
      input: {
        levelId: "level_01",
        targetWords: ["CIPHER"]
      }
    }).start();

    actor.send({ type: "word.validated", word: "CIPHER" });
    expect(actor.getSnapshot().value).toBe("solved");
    expect(actor.getSnapshot().hasTag("victory")).toBe(true);
    actor.stop();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test geometry/src/game-client/state-machines/puzzle-session/puzzle-session.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement `puzzle-session.types.ts` and `puzzle-session.machine.ts`**

```typescript
// geometry/src/game-client/state-machines/puzzle-session/puzzle-session.types.ts
export interface PuzzleSessionContext {
  readonly levelId: string;
  readonly targetWords: readonly string[];
  readonly foundWords: readonly string[];
  readonly currentMode: "2d" | "3d";
  readonly validationError: string | null;
}

export type PuzzleSessionEvent =
  | { readonly type: "mode.toggle" }
  | { readonly type: "camera.transitionComplete" }
  | { readonly type: "word.submit"; readonly word: string }
  | { readonly type: "word.validated"; readonly word: string }
  | { readonly type: "word.rejected"; readonly reason: string }
  | { readonly type: "session.reset" };

export type PuzzleSessionEmitted =
  | { readonly type: "camera.requestTransition"; readonly targetMode: "2d" | "3d" }
  | { readonly type: "fx.wordSolved"; readonly word: string }
  | { readonly type: "fx.wordError"; readonly reason: string }
  | { readonly type: "fx.levelCompleted" };
```

```typescript
// geometry/src/game-client/state-machines/puzzle-session/puzzle-session.machine.ts
import { setup, assign, assertEvent } from "xstate";
import type {
  PuzzleSessionContext,
  PuzzleSessionEvent,
  PuzzleSessionEmitted
} from "./puzzle-session.types.ts";

export const puzzleSessionMachine = setup({
  types: {
    context: {} as PuzzleSessionContext,
    events: {} as PuzzleSessionEvent,
    emitted: {} as PuzzleSessionEmitted,
    input: {} as { readonly levelId?: string; readonly targetWords?: readonly string[] }
  },
  guards: {
    allWordsFound: ({ context }) =>
      context.targetWords.length > 0 &&
      context.targetWords.every((w) => context.foundWords.includes(w)),
    isTargetWord: ({ context, event }) => {
      assertEvent(event, "word.validated");
      return context.targetWords.includes(event.word);
    }
  },
  actions: {
    toggleModeContext: assign({
      currentMode: ({ context }) => (context.currentMode === "2d" ? "3d" : "2d")
    }),
    emitCameraTransition: setup().emit(({ context }) => ({
      type: "camera.requestTransition",
      targetMode: context.currentMode === "2d" ? "3d" : "2d"
    })),
    addFoundWord: assign({
      foundWords: ({ context, event }) => {
        assertEvent(event, "word.validated");
        if (context.foundWords.includes(event.word)) return context.foundWords;
        return [...context.foundWords, event.word];
      }
    }),
    setValidationError: assign({
      validationError: ({ event }) => {
        assertEvent(event, "word.rejected");
        return event.reason;
      }
    }),
    emitWordSolvedFx: setup().emit(({ event }) => {
      assertEvent(event, "word.validated");
      return { type: "fx.wordSolved", word: event.word };
    }),
    emitVictoryFx: setup().emit(() => ({
      type: "fx.levelCompleted"
    }))
  }
}).createMachine({
  id: "puzzleSession",
  initial: "playing",
  context: ({ input }) => ({
    levelId: input?.levelId ?? "level_01",
    targetWords: input?.targetWords ?? [],
    foundWords: [],
    currentMode: "2d",
    validationError: null
  }),
  states: {
    playing: {
      initial: "view2D",
      states: {
        view2D: {
          tags: ["interactive", "mode-2d"],
          on: {
            "mode.toggle": {
              target: "transitioningCamera",
              actions: ["emitCameraTransition", "toggleModeContext"]
            }
          }
        },
        view3D: {
          tags: ["interactive", "mode-3d"],
          on: {
            "mode.toggle": {
              target: "transitioningCamera",
              actions: ["emitCameraTransition", "toggleModeContext"]
            }
          }
        },
        transitioningCamera: {
          tags: ["locked", "animating"],
          on: {
            "camera.transitionComplete": [
              {
                guard: ({ context }) => context.currentMode === "3d",
                target: "view3D"
              },
              {
                target: "view2D"
              }
            ]
          }
        }
      },
      on: {
        "word.validated": [
          {
            guard: "allWordsFound",
            target: "solved",
            actions: ["addFoundWord", "emitWordSolvedFx", "emitVictoryFx"]
          },
          {
            actions: ["addFoundWord", "emitWordSolvedFx"]
          }
        ],
        "word.rejected": {
          actions: ["setValidationError"]
        }
      }
    },
    solved: {
      tags: ["victory", "locked"]
    }
  }
});
```

```typescript
// geometry/src/game-client/state-machines/puzzle-session/index.ts
export * from "./puzzle-session.types.ts";
export * from "./puzzle-session.machine.ts";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/game-client/state-machines/puzzle-session/puzzle-session.test.ts`
Expected: PASS (3 tests passing)

- [ ] **Step 5: Commit**

```bash
git add geometry/src/game-client/state-machines/puzzle-session/
git commit -m "feat(xstate): implement XState v5 puzzle session and validation machine"
```

---

## Phase 3: Bridge Adapter (XState $\leftrightarrow$ Effect TS)

### Task 3: `XStateEffectBridge` Integration

**Files:**
- Create: `geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.types.ts`
- Create: `geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.test.ts`
- Create: `geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.ts`
- Create: `geometry/src/game-client/state-machines/bridge/index.ts`
- Modify: `geometry/src/game-client/state-machines/index.ts`

**Interfaces:**
- Produces:
  ```typescript
  export class XStateEffectBridge {
    constructor(
      interactionActor: ActorRefFrom<typeof interactionMachine>,
      sessionActor: ActorRefFrom<typeof puzzleSessionMachine>,
      stateRef: SubscriptionRef.SubscriptionRef<GameState>,
      dispatchIntent: (intent: UserIntent) => Effect.Effect<void>
    );
    start(): void;
    stop(): void;
  }
  ```

- [ ] **Step 1: Write integration test**

```typescript
// geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.test.ts
import { describe, it, expect } from "bun:test";
import { createActor } from "xstate";
import { Effect, SubscriptionRef } from "effect";
import { interactionMachine } from "../interaction/index.ts";
import { puzzleSessionMachine } from "../puzzle-session/index.ts";
import { XStateEffectBridge } from "./xstate-effect-bridge.ts";
import type { GameState, UserIntent } from "../../core-bridge/types.ts";

describe("XStateEffectBridge", () => {
  const initial: GameState = {
    mode: "2d",
    dimension: 5,
    matrix2D: [["A", "B"], ["C", "D"]],
    activeApertures: [],
    solvedWords: []
  };

  it("relays XState emitted intents to Effect TS runtime", async () => {
    let dispatched: UserIntent | null = null;
    const ref = await Effect.runPromise(SubscriptionRef.make(initial));
    const interactionActor = createActor(interactionMachine).start();
    const sessionActor = createActor(puzzleSessionMachine).start();

    const bridge = new XStateEffectBridge(
      interactionActor,
      sessionActor,
      ref,
      (intent) =>
        Effect.sync(() => {
          dispatched = intent;
        })
    );

    bridge.start();

    // Trigger row shift on interaction machine
    interactionActor.send({
      type: "POINTER_DOWN",
      x: 10,
      y: 10,
      target: { kind: "tile2d", row: 2, col: 0, id: "tile_2_0" }
    });
    interactionActor.send({ type: "POINTER_MOVE", x: 30, y: 10 }); // exceeds 6px

    expect(dispatched).toEqual({ _tag: "ShiftRow", rowIndex: 2, steps: 20 });

    bridge.stop();
    interactionActor.stop();
    sessionActor.stop();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun test geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.test.ts`
Expected: FAIL

- [ ] **Step 3: Implement bridge logic**

```typescript
// geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.types.ts
import type { ActorRefFrom } from "xstate";
import type { Effect, SubscriptionRef } from "effect";
import type { interactionMachine } from "../interaction/index.ts";
import type { puzzleSessionMachine } from "../puzzle-session/index.ts";
import type { GameState, UserIntent } from "../../core-bridge/types.ts";

export type InteractionActor = ActorRefFrom<typeof interactionMachine>;
export type SessionActor = ActorRefFrom<typeof puzzleSessionMachine>;
export type EffectDispatch = (intent: UserIntent) => Effect.Effect<void>;
```

```typescript
// geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.ts
import { Effect, Fiber, Stream } from "effect";
import type { SubscriptionRef } from "effect";
import type { GameState, UserIntent } from "../../core-bridge/types.ts";
import type { InteractionActor, SessionActor, EffectDispatch } from "./xstate-effect-bridge.types.ts";

export class XStateEffectBridge {
  private subscriptionFiber: Fiber.RuntimeFiber<void, never> | null = null;
  private unsubscribeListeners: (() => void)[] = [];

  constructor(
    private readonly interactionActor: InteractionActor,
    private readonly sessionActor: SessionActor,
    private readonly stateRef: SubscriptionRef.SubscriptionRef<GameState>,
    private readonly dispatchIntent: EffectDispatch
  ) {}

  public start(): void {
    // 1. Subscribe to Interaction Machine emitted events
    const sub1 = this.interactionActor.on("intent.shiftRow", (event) => {
      Effect.runFork(this.dispatchIntent({
        _tag: "ShiftRow",
        rowIndex: event.row,
        steps: Math.round(event.deltaX)
      }));
    });

    const sub2 = this.interactionActor.on("intent.rotateSlice", (event) => {
      Effect.runFork(this.dispatchIntent({
        _tag: "RotateSlice",
        axis: event.axis,
        layer: event.layer,
        direction: event.direction
      }));
    });

    const sub3 = this.sessionActor.on("camera.requestTransition", (event) => {
      Effect.runFork(this.dispatchIntent({
        _tag: "SwitchMode",
        targetMode: event.targetMode
      }));
    });

    this.unsubscribeListeners.push(
      () => sub1.unsubscribe(),
      () => sub2.unsubscribe(),
      () => sub3.unsubscribe()
    );

    // 2. Subscribe to Effect TS state stream and push updates into XState
    const stream = this.stateRef.changes;
    const runner = Stream.runForEach(stream, (state) =>
      Effect.sync(() => {
        for (const solved of state.solvedWords) {
          this.sessionActor.send({ type: "word.validated", word: solved });
        }
      })
    );
    this.subscriptionFiber = Effect.runFork(runner);
  }

  public stop(): void {
    if (this.subscriptionFiber) {
      Effect.runFork(Fiber.interrupt(this.subscriptionFiber));
      this.subscriptionFiber = null;
    }
    for (const unsub of this.unsubscribeListeners) {
      unsub();
    }
    this.unsubscribeListeners = [];
  }
}
```

```typescript
// geometry/src/game-client/state-machines/bridge/index.ts
export * from "./xstate-effect-bridge.types.ts";
export * from "./xstate-effect-bridge.ts";
```

```typescript
// geometry/src/game-client/state-machines/index.ts
export * from "./interaction/index.ts";
export * from "./puzzle-session/index.ts";
export * from "./bridge/index.ts";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun test geometry/src/game-client/state-machines/bridge/xstate-effect-bridge.test.ts`
Expected: PASS

- [ ] **Step 5: Run full project test suite and type check**

Run: `bun test`
Expected: 100% green tests.

Run: `bun x tsc -p ./geometry/tsconfig.json --noEmit`
Expected: zero errors.

- [ ] **Step 6: Commit**

```bash
git add geometry/src/game-client/state-machines/
git commit -m "feat(xstate): implement XState Effect bridge adapter"
```

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-09-16-xstate-v5-canvas-cipher-engine.md`. Two execution options:

1. **Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, and maintain fast iteration.
2. **Inline Execution** - Execute tasks directly in this session using `executing-plans` with checkpoints.

Which approach would you like to take?
