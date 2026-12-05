/**
 * @file hagelin-pin-drum.spec.ts
 * @description Outside-In BDD Behavioral Specification for TB-172:
 * Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table Visualizer.
 *
 * Curry-Howard Role: The Empirical Proofs
 * Step 35: Mechanical Pin-Lug Interaction in 50-Step Deciphering Lifecycle
 */

import { describe, expect, it } from "bun:test";
import { Schema } from "effect";
import type {
  HagelinPinDrumOptions,
  HagelinPinDrumPalette,
  PinWheelDefinition,
  DrumBarDefinition,
} from "./hagelin-pin-drum.models.ts";
import {
  HagelinPinDrumOptionsSchema,
  HagelinPinDrumPaletteSchema,
  PinWheelDefinitionSchema,
  DrumBarDefinitionSchema,
} from "./hagelin-pin-drum.schema.ts";
import {
  CANONICAL_HAGELIN_PALETTE,
  CANONICAL_M209_WHEEL_SIZES,
  CANONICAL_M209_BARS_COUNT,
  createHagelinPinDrum,
  renderHagelinPinDrum,
  inspectHagelinPinDrum,
  calculateHagelinDisplacement,
  simulateHagelinSteps,
  SOFIT_TO_BASE_MAP,
} from "./hagelin-pin-drum.service.ts";
import { HEBREW_ALPHABET_22 } from "./square-radial-wheel.service.ts";

describe("TB-172: Hagelin M-209 Pin-Wheel Bank & Drum Lug Engagement Table Visualizer", () => {
  describe("1. Canonical Pin-Wheel Bank Geometry & Coprime Invariants", () => {
    it("Given: default configuration, When: instantiated, Then: creates 6 canonical pin-wheels with M-209 coprime sizes [26, 25, 23, 21, 19, 17]", () => {
      const machine = createHagelinPinDrum();
      expect(machine.wheelCount).toBe(6);
      expect(machine.wheels.map((w) => w.size)).toEqual([26, 25, 23, 21, 19, 17]);
      expect(machine.barCount).toBe(CANONICAL_M209_BARS_COUNT);
      expect(machine.alphabetSize).toBe(22);
      expect(machine.positions).toEqual([0, 0, 0, 0, 0, 0]);
    });

    it("Given: canonical wheel sizes, When: verified for coprimality, Then: matches M-209 standard periods", () => {
      expect(CANONICAL_M209_WHEEL_SIZES).toEqual([26, 25, 23, 21, 19, 17]);
      // Total mechanical cycle length is product of sizes: 101,405,850
      const totalPeriod = CANONICAL_M209_WHEEL_SIZES.reduce((acc, s) => acc * s, 1);
      expect(totalPeriod).toBe(101405850);
    });

    it("Given: negative initial positions or rotational offsets, When: initialized, Then: reduces positions via Euclidean modulo ((pos % size) + size) % size", () => {
      const machine = createHagelinPinDrum({
        initialPositions: [-1, -26, -5, 30, -50, 0],
      });
      // Sizes: [26, 25, 23, 21, 19, 17]
      // -1 mod 26 = 25
      expect(machine.positions[0]).toBe(25);
      // -26 mod 25 = -1 mod 25 = 24
      expect(machine.positions[1]).toBe(24);
      // -5 mod 23 = 18
      expect(machine.positions[2]).toBe(18);
      // 30 mod 21 = 9
      expect(machine.positions[3]).toBe(9);
      // -50 mod 19 = -50 + 3*19 = -50 + 57 = 7
      expect(machine.positions[4]).toBe(7);
      // 0 mod 17 = 0
      expect(machine.positions[5]).toBe(0);
    });

    it("Given: custom wheels and drum bars, When: instantiated, Then: respects custom configuration dimensions", () => {
      const customWheels: readonly PinWheelDefinition[] = [
        { size: 5, activePins: [true, false, true, false, true], initialPosition: 2 },
        { size: 7, activePins: [false, true, false, true, false, true, false], initialPosition: 0 },
      ];
      const customBars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
        { lugs: [1] },
        { lugs: [0, 1] },
      ];
      const machine = createHagelinPinDrum({
        wheels: customWheels,
        bars: customBars,
        alphabetSize: 22,
      });

      expect(machine.wheelCount).toBe(2);
      expect(machine.barCount).toBe(3);
      expect(machine.positions).toEqual([2, 0]);
    });
  });

  describe("2. TrueColor Palette & 24-Bit Visual Invariants", () => {
    it("Given: canonical palette, When: inspected, Then: contains 24-bit TrueColor definitions for engaged lugs, active pins, and actuated bars", () => {
      expect(CANONICAL_HAGELIN_PALETTE.engagedLug.bg).toBe("#064E3B");
      expect(CANONICAL_HAGELIN_PALETTE.engagedLug.fg).toBe("#10B981");
      expect(CANONICAL_HAGELIN_PALETTE.engagedLug.bold).toBe(true);

      expect(CANONICAL_HAGELIN_PALETTE.unengagedLug.bg).toBe("#082F49");
      expect(CANONICAL_HAGELIN_PALETTE.unengagedLug.fg).toBe("#38BDF8");

      expect(CANONICAL_HAGELIN_PALETTE.emptySlot.fg).toBe("#334155");

      expect(CANONICAL_HAGELIN_PALETTE.activePin.fg).toBe("#34D399");
      expect(CANONICAL_HAGELIN_PALETTE.inactivePin.fg).toBe("#64748B");

      expect(CANONICAL_HAGELIN_PALETTE.actuatedBar.fg).toBe("#F59E0B");
      expect(CANONICAL_HAGELIN_PALETTE.inactiveBar.fg).toBe("#475569");
    });

    it("Given: rendered table with ANSI enabled, When: rows evaluated, Then: contains TrueColor 24-bit escape sequences", () => {
      const rendered = renderHagelinPinDrum({
        enableAnsi: true,
      });

      // Contains 24-bit ANSI sequences: \x1b[38;2;R;G;Bm
      expect(rendered.raw).toContain("\x1b[38;2;");
      expect(rendered.raw).toContain("\x1b[48;2;");
      expect(rendered.raw).toContain("\x1b[0m");

      // Plaintext version must strip all ANSI sequences
      expect(rendered.plainText).not.toContain("\x1b[");
    });

    it("Given: rendered table with ANSI disabled, When: plain text checked, Then: contains zero escape characters", () => {
      const rendered = renderHagelinPinDrum({
        enableAnsi: false,
      });
      expect(rendered.plainText).not.toContain("\x1b");
      expect(rendered.raw).not.toContain("\x1b");
    });

    it("Given: custom palette overrides, When: rendered, Then: merges custom overrides cleanly", () => {
      const customPalette: Partial<HagelinPinDrumPalette> = {
        engagedLug: { bg: "#7C2D12", fg: "#F97316", bold: true, symbol: "★" },
      };
      const rendered = renderHagelinPinDrum({
        customPalette,
        enableAnsi: true,
      });
      expect(rendered.options.customPalette?.engagedLug?.fg).toBe("#F97316");
      // 249, 115, 22 for orange
      expect(rendered.raw).toContain("38;2;249;115;22");
    });
  });

  describe("3. Drum Lug Actuation & Keystream Displacement Mechanics", () => {
    it("Given: drum bars with lugs, When: active pins match lugs, Then: actuates bar exactly once even if multiple lugs match", () => {
      const wheels: readonly PinWheelDefinition[] = [
        { size: 3, activePins: [true, false, false], initialPosition: 0 },
        { size: 3, activePins: [true, false, false], initialPosition: 0 },
      ];
      // Bar 0 has lug on wheel 0 (active) -> actuated
      // Bar 1 has lug on wheel 1 (active) -> actuated
      // Bar 2 has lugs on both wheel 0 and wheel 1 (both active) -> actuated ONCE
      // Bar 3 has no lugs -> not actuated
      const bars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
        { lugs: [1] },
        { lugs: [0, 1] },
        { lugs: [] },
      ];

      const displacement = calculateHagelinDisplacement(wheels, bars, [0, 0]);
      expect(displacement).toBe(3); // 3 bars actuated out of 4
    });

    it("Given: drum bars with lugs, When: pins are inactive at current positions, Then: bar is NOT actuated", () => {
      const wheels: readonly PinWheelDefinition[] = [
        { size: 3, activePins: [true, false, false], initialPosition: 1 }, // pos 1 is false
        { size: 3, activePins: [true, false, false], initialPosition: 2 }, // pos 2 is false
      ];
      const bars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
        { lugs: [1] },
        { lugs: [0, 1] },
      ];

      const displacement = calculateHagelinDisplacement(wheels, bars, [1, 2]);
      expect(displacement).toBe(0); // 0 bars actuated
    });

    it("Given: stepping sequence, When: machine advances step by step, Then: displacement changes deterministically with wheel rotation", () => {
      const wheels: readonly PinWheelDefinition[] = [
        { size: 2, activePins: [true, false], initialPosition: 0 },
        { size: 3, activePins: [true, false, false], initialPosition: 0 },
      ];
      const bars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
        { lugs: [1] },
      ];

      const machine = createHagelinPinDrum({ wheels, bars, alphabetSize: 22 });

      // Step 0: pos = [0, 0], active = [true, true] -> both actuated -> s_0 = 2
      expect(machine.currentDisplacement).toBe(2);

      // Step 1: pos = [1, 1], active = [false, false] -> s_1 = 0
      const step1 = machine.step(1);
      expect(step1.positions).toEqual([1, 1]);
      expect(step1.currentDisplacement).toBe(0);

      // Step 2: pos = [0, 2], active = [true, false] -> s_2 = 1
      const step2 = step1.step(1);
      expect(step2.positions).toEqual([0, 2]);
      expect(step2.currentDisplacement).toBe(1);

      // Step 3: pos = [1, 0], active = [false, true] -> s_3 = 1
      const step3 = step2.step(1);
      expect(step3.positions).toEqual([1, 0]);
      expect(step3.currentDisplacement).toBe(1);

      // Step 4: pos = [0, 1], active = [true, false] -> s_4 = 1
      const step4 = step3.step(1);
      expect(step4.positions).toEqual([0, 1]);
      expect(step4.currentDisplacement).toBe(1);

      // Step 5: pos = [1, 2], active = [false, false] -> s_5 = 0
      const step5 = step4.step(1);
      expect(step5.positions).toEqual([1, 2]);
      expect(step5.currentDisplacement).toBe(0);

      // Step 6: pos = [0, 0] (cycle complete for lcm(2,3)=6) -> s_6 = 2
      const step6 = step5.step(1);
      expect(step6.positions).toEqual([0, 0]);
      expect(step6.currentDisplacement).toBe(2);
    });

    it("Given: stepBack function, When: stepping backward, Then: restores previous positions accurately", () => {
      const machine = createHagelinPinDrum({
        initialPositions: [0, 0, 0, 0, 0, 0],
      });
      const forward3 = machine.step(3);
      expect(forward3.positions).toEqual([3, 3, 3, 3, 3, 3]);

      const backToZero = forward3.stepBack(3);
      expect(backToZero.positions).toEqual([0, 0, 0, 0, 0, 0]);

      const back1 = backToZero.stepBack(1);
      // mod [26, 25, 23, 21, 19, 17]
      expect(back1.positions).toEqual([25, 24, 22, 20, 18, 16]);
    });
  });

  describe("4. Reciprocal Beaufort Stream Cipher Operations", () => {
    it("Given: plaintext and Hagelin cipher, When: encrypting, Then: applies Beaufort formula c_t = (s_t - p_t) mod 22", () => {
      const wheels: readonly PinWheelDefinition[] = [
        { size: 3, activePins: [true, false, true], initialPosition: 0 },
        { size: 4, activePins: [false, true, true, false], initialPosition: 1 },
      ];
      const bars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
        { lugs: [1] },
        { lugs: [0, 1] },
      ];

      const machine = createHagelinPinDrum({
        wheels,
        bars,
        alphabetSize: 22,
      });

      const plaintextIndices = [0, 1, 2, 3, 4];
      const result = machine.encryptIndices(plaintextIndices);

      expect(result.output).toHaveLength(5);
      expect(result.keystream).toHaveLength(5);

      for (let t = 0; t < 5; t++) {
        const expected = ((result.keystream[t]! - plaintextIndices[t]!) % 22 + 22) % 22;
        expect(result.output[t]).toBe(expected);
      }
    });

    it("Given: encrypted ciphertext, When: decrypted with identical initial state, Then: perfectly recovers plaintext (involution)", () => {
      const machine1 = createHagelinPinDrum({
        initialPositions: [5, 12, 3, 19, 7, 2],
      });
      const machine2 = createHagelinPinDrum({
        initialPositions: [5, 12, 3, 19, 7, 2],
      });

      const message = "בראשיתבראאלהימ";
      const encrypted = machine1.encryptText(message);

      expect(encrypted.ciphertext.length).toBe(message.length);
      expect(encrypted.ciphertext).not.toBe(message);

      const decrypted = machine2.decryptText(encrypted.ciphertext);
      expect(decrypted.plaintext).toBe(message);
    });

    it("Given: text with Sofit letters, When: encrypted, Then: normalizes Sofit characters to medial base consonants", () => {
      const machine = createHagelinPinDrum();
      const inputWithSofit = "מנצפך";
      const normalizedBase = "מנצפכ";

      const encrypted = machine.encryptText(inputWithSofit);
      expect(encrypted.normalizedInput).toBe(normalizedBase);

      const machineDec = createHagelinPinDrum();
      const decrypted = machineDec.decryptText(encrypted.ciphertext);
      expect(decrypted.plaintext).toBe(normalizedBase);
    });

    it("Given: empty text or empty indices, When: encrypted, Then: returns empty results safely", () => {
      const machine = createHagelinPinDrum();
      const resIndices = machine.encryptIndices([]);
      expect(resIndices.output).toEqual([]);
      expect(resIndices.keystream).toEqual([]);

      const resText = machine.encryptText("");
      expect(resText.ciphertext).toBe("");
      expect(resText.keystream).toEqual([]);
    });
  });

  describe("5. Engagement Table Matrix Grid Rendering", () => {
    it("Given: Hagelin machine state, When: table rendered, Then: generates 2D matrix of Bars x Wheels with visual symbols", () => {
      const rendered = renderHagelinPinDrum({
        initialPositions: [0, 1, 2, 3, 4, 5],
        enableAnsi: false,
      });

      expect(rendered.wheelCount).toBe(6);
      expect(rendered.barCount).toBe(CANONICAL_M209_BARS_COUNT);

      // Must contain header lines
      expect(rendered.plainText).toContain("Hagelin M-209");
      expect(rendered.plainText).toContain("WHEEL");
      expect(rendered.plainText).toContain("BAR");

      // Verify row count matches bars
      expect(rendered.bars.length).toBe(CANONICAL_M209_BARS_COUNT);

      // Verify each bar row has 6 wheel cells
      for (const barRow of rendered.bars) {
        expect(barRow.cells.length).toBe(6);
      }
    });

    it("Given: engaged lug cell, When: inspected, Then: has hasLug=true, isWheelPinActive=true, and isEngaged=true", () => {
      const customWheels: readonly PinWheelDefinition[] = [
        { size: 3, activePins: [true, false, false], initialPosition: 0 },
      ];
      const customBars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
      ];
      const rendered = renderHagelinPinDrum({
        wheels: customWheels,
        bars: customBars,
        enableAnsi: false,
      });

      const bar0 = rendered.bars[0]!;
      expect(bar0.isActuated).toBe(true);
      const cell0 = bar0.cells[0]!;
      expect(cell0.hasLug).toBe(true);
      expect(cell0.isWheelPinActive).toBe(true);
      expect(cell0.isEngaged).toBe(true);
    });

    it("Given: unengaged lug cell, When: wheel pin is inactive, Then: has hasLug=true, isWheelPinActive=false, and isEngaged=false", () => {
      const customWheels: readonly PinWheelDefinition[] = [
        { size: 3, activePins: [false, false, false], initialPosition: 0 },
      ];
      const customBars: readonly DrumBarDefinition[] = [
        { lugs: [0] },
      ];
      const rendered = renderHagelinPinDrum({
        wheels: customWheels,
        bars: customBars,
        enableAnsi: false,
      });

      const bar0 = rendered.bars[0]!;
      expect(bar0.isActuated).toBe(false);
      const cell0 = bar0.cells[0]!;
      expect(cell0.hasLug).toBe(true);
      expect(cell0.isWheelPinActive).toBe(false);
      expect(cell0.isEngaged).toBe(false);
    });

    it("Given: simulateHagelinSteps, When: simulating N steps, Then: returns an array of N deterministic step frames", () => {
      const frames = simulateHagelinSteps({
        enableAnsi: false,
      }, 5, "שלוםא");

      expect(frames).toHaveLength(5);
      for (let t = 0; t < 5; t++) {
        expect(frames[t]!.step).toBe(t);
        expect(frames[t]!.plainChar).toBeDefined();
        expect(frames[t]!.cipherChar).toBeDefined();
        expect(frames[t]!.actuatedBarsCount).toBeGreaterThanOrEqual(0);
        expect(frames[t]!.actuatedBarsCount).toBeLessThanOrEqual(CANONICAL_M209_BARS_COUNT);
      }
    });
  });

  describe("6. Effect Schema Validation (The I/O Propositions)", () => {
    it("Given: valid HagelinPinDrumOptions, When: decoded via schema, Then: validates successfully", () => {
      const validOptions: HagelinPinDrumOptions = {
        alphabetSize: 22,
        enableAnsi: true,
        maxVisibleBars: 10,
        showPinBank: true,
        showLugTable: true,
        showStepSummary: true,
        showBorders: true,
      };

      const decoded = Schema.decodeSync(HagelinPinDrumOptionsSchema)(validOptions);
      expect(decoded.alphabetSize).toBe(22);
      expect(decoded.maxVisibleBars).toBe(10);
    });

    it("Given: invalid wheel definition (non-positive size), When: validated, Then: throws schema parse error", () => {
      expect(() => {
        Schema.decodeSync(PinWheelDefinitionSchema)({
          size: 0,
          activePins: [],
        });
      }).toThrow();

      expect(() => {
        Schema.decodeSync(DrumBarDefinitionSchema)({
          lugs: [-1], // negative wheel index
        });
      }).toThrow();
    });

    it("Given: invalid palette with non-hex color, When: validated, Then: throws schema error", () => {
      expect(() => {
        Schema.decodeSync(HagelinPinDrumPaletteSchema)({
          engagedLug: { bg: "invalid-color", fg: "#10B981" },
        } as unknown as HagelinPinDrumPalette);
      }).toThrow();
    });
  });

  describe("7. DevEx Inspection & Diagnostic Methods", () => {
    it("Given: rendered table output, When: inspected, Then: toString, toJSON, and toDebugTable produce structured reports", () => {
      const rendered = renderHagelinPinDrum({
        enableAnsi: false,
      });

      const str = rendered.toString();
      expect(str).toContain("Hagelin M-209");
      expect(str).toContain("Pin-Wheel Bank");

      const json = rendered.toJSON();
      expect(json.wheelCount).toBe(6);
      expect(json.barCount).toBe(CANONICAL_M209_BARS_COUNT);
      expect(Array.isArray(json.bars)).toBe(true);

      const table = rendered.toDebugTable();
      expect(table).toContain("BAR");
      expect(table).toContain("ACT");
      expect(table).toContain("LUGS");
    });

    it("Given: inspectHagelinPinDrum, When: invoked, Then: produces high-level diagnostic report", () => {
      const report = inspectHagelinPinDrum({
        initialPositions: [0, 1, 2, 3, 4, 5],
      });

      expect(report.wheelCount).toBe(6);
      expect(report.barCount).toBe(CANONICAL_M209_BARS_COUNT);
      expect(report.currentDisplacement).toBeGreaterThanOrEqual(0);
      expect(report.positions).toEqual([0, 1, 2, 3, 4, 5]);

      const table = report.toDebugTable();
      expect(table).toContain("WHEEL");
      expect(table).toContain("SIZE");
      expect(table).toContain("POS");

      const json = report.toJSON();
      expect(json.wheelCount).toBe(6);
      expect(json.barCount).toBe(CANONICAL_M209_BARS_COUNT);
    });
  });
});
