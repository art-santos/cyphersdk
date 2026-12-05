import { describe, expect, it } from "bun:test";
import { buildTesseract4D } from "./build-tesseract-4d.ts";
import { GRAND_INVARIANT_SUM } from "./build-tesseract-4d.types.ts";
import {
  TESSERACT_VERTEX_COUNT,
  TESSERACT_EDGE_COUNT,
  TESSERACT_EULER_POINCARE,
} from "../get-tesseract-vertices/index.ts";

describe("buildTesseract4D", () => {
  it("should build complete 4D Tesseract model with canonical default texts", () => {
    const model = buildTesseract4D();

    expect(model).toBeDefined();
    expect(model.vertices).toBeDefined();
    expect(model.vertices.length).toBe(TESSERACT_VERTEX_COUNT);
    expect(model.edges).toBeDefined();
    expect(model.edges.length).toBe(TESSERACT_EDGE_COUNT);
    expect(model.keystoneHyperCross).toBeDefined();
    expect(model.templePartition).toBeDefined();
    expect(model.grayCodeRibbon).toBeDefined();
    expect(model.dualCoupling).toBeDefined();
  });

  it("should verify all unified mathematical invariants within the assembled model", () => {
    const model = buildTesseract4D();

    expect(model.grandInvariantSum).toBe(GRAND_INVARIANT_SUM);
    expect(model.eulerPoincare).toBe(TESSERACT_EULER_POINCARE);
    expect(model.keystoneHyperCross.totalHyperCrossSum).toBe(1331);
    expect(model.keystoneHyperCross.isCubeOfEleven).toBe(true);
    expect(model.dualCoupling.combinedCouplingInvariant).toBe(6717);
    expect(model.dualCoupling.isCouplingConserved).toBe(true);
    expect(model.templePartition.isConserved).toBe(true);
    expect(model.templePartition.grandTotalSum).toBe(GRAND_INVARIANT_SUM);
    expect(model.grayCodeRibbon.totalGematriaSum).toBe(GRAND_INVARIANT_SUM);
    expect(model.grayCodeRibbon.isHamiltonianCycle).toBe(true);
  });

  it("should accept custom matrix text and colophon text arguments", () => {
    const customModel = buildTesseract4D("ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.", "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.");

    expect(customModel).toBeDefined();
    expect(customModel.vertices.length).toBe(16);
    expect(customModel.edges.length).toBe(32);
    expect(customModel.dualCoupling.combinedCouplingInvariant).toBe(6717);
  });

  it("should support parameter object invocation signature", () => {
    const paramModel = buildTesseract4D({
      matrixText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.",
      colophonText: "ΜΕΤΑ ΤΩΝ ΑΓΙΩΝ. ΑΜΗΝ.",
    });

    expect(paramModel).toBeDefined();
    expect(paramModel.vertices.length).toBe(16);
    expect(paramModel.edges.length).toBe(32);
    expect(paramModel.grandInvariantSum).toBe(3916);
  });
});
