"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/recipes/index.ts
var recipes_exports = {};
__export(recipes_exports, {
  DecipheringRecipeSchema: () => DecipheringRecipeSchema,
  RecipeAssertionError: () => RecipeAssertionError,
  RecipeAssertionSchema: () => RecipeAssertionSchema,
  RecipeExecutionError: () => RecipeExecutionError,
  RecipeExecutor: () => RecipeExecutor,
  RecipeIntegrityError: () => RecipeIntegrityError,
  RecipeSchemaParseError: () => RecipeSchemaParseError,
  RecipeStepSchema: () => RecipeStepSchema,
  canonicalJsonStringify: () => canonicalJsonStringify,
  computeDeterminant: () => computeDeterminant,
  computeFrobeniusDifference: () => computeFrobeniusDifference,
  computeGrandTotal: () => computeGrandTotal,
  computeRecipeHash: () => computeRecipeHash,
  computeTrace: () => computeTrace,
  deepFreeze: () => deepFreeze,
  executeRecipe: () => executeRecipe,
  executeRecipeWorkflow: () => executeRecipeWorkflow,
  exportRecipeToEnvelope: () => exportRecipeToEnvelope,
  exportRecipeToFile: () => exportRecipeToFile,
  importRecipeFromEnvelope: () => importRecipeFromEnvelope,
  importRecipeFromFile: () => importRecipeFromFile,
  mod22: () => mod22,
  parseDecipheringRecipe: () => parseDecipheringRecipe,
  recipesFacade: () => recipesFacade,
  rotateMatrix: () => rotateMatrix,
  safeMod: () => safeMod,
  transposeMatrix: () => transposeMatrix,
  validateDecipheringRecipe: () => validateDecipheringRecipe
});
module.exports = __toCommonJS(recipes_exports);

// src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts
var import_effect = require("effect");
var RecipeSchemaParseError = class extends import_effect.Schema.TaggedError()(
  "RecipeSchemaParseError",
  {
    recipeId: import_effect.Schema.optional(import_effect.Schema.String),
    validationErrors: import_effect.Schema.Array(import_effect.Schema.String),
    message: import_effect.Schema.String
  }
) {
};
var RecipeStepSchema = import_effect.Schema.Struct({
  /** 1-based sequential step index. */
  stepNumber: import_effect.Schema.Number,
  /** Canonical descriptive operational name of the cipher transform. */
  operation: import_effect.Schema.String,
  /** Parameter key-value record passed to the transform. */
  parameters: import_effect.Schema.Record({ key: import_effect.Schema.String, value: import_effect.Schema.Unknown }),
  /** Target alphabet for the operation. */
  targetAlphabet: import_effect.Schema.optional(import_effect.Schema.Literal("hebrew", "greek", "latin")),
  /** Modulus ring base (default 22 for Hebrew). */
  modulus: import_effect.Schema.optional(import_effect.Schema.Number),
  /** Human-readable explanation of this step. */
  description: import_effect.Schema.optional(import_effect.Schema.String)
});
var RecipeAssertionSchema = import_effect.Schema.Struct({
  /** Type of mathematical invariant to assert. */
  type: import_effect.Schema.Literal("grandTotal", "determinant", "frobeniusVelocityMax", "exactSubstring", "trace"),
  /** Expected value (numeric sum or string substring). */
  expectedValue: import_effect.Schema.Union(import_effect.Schema.Number, import_effect.Schema.String),
  /** Numerical tolerance for floating-point metrics (default 1e-6). */
  tolerance: import_effect.Schema.optional(import_effect.Schema.Number)
});
var DecipheringRecipeSchema = import_effect.Schema.Struct({
  /** Semantic version of recipe schema (strictly "1.0.0"). */
  schemaVersion: import_effect.Schema.Literal("1.0.0"),
  /** Unique UUID or slug of the recipe. */
  id: import_effect.Schema.String,
  /** Descriptive name of the recipe. */
  name: import_effect.Schema.String,
  /** Author or discoverer of the recipe. */
  author: import_effect.Schema.optional(import_effect.Schema.String),
  /** High-level description of the workflow. */
  description: import_effect.Schema.optional(import_effect.Schema.String),
  /** Historical cipher classification. */
  targetCipherType: import_effect.Schema.optional(import_effect.Schema.String),
  /** Ordered, non-empty list of transformation steps. */
  steps: import_effect.Schema.NonEmptyArray(RecipeStepSchema),
  /** Optional invariant assertions evaluated during or after execution. */
  assertions: import_effect.Schema.optional(import_effect.Schema.Array(RecipeAssertionSchema)),
  /** ISO timestamp when recipe was authored. */
  createdAt: import_effect.Schema.optional(import_effect.Schema.String)
});

// src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts
var import_effect2 = require("effect");
function mod22(n) {
  return (n % 22 + 22) % 22;
}
function deepFreeze(obj) {
  if (obj === null || typeof obj !== "object") {
    return obj;
  }
  Object.freeze(obj);
  for (const key of Reflect.ownKeys(obj)) {
    const val = obj[key];
    if (val !== null && typeof val === "object" && !Object.isFrozen(val)) {
      deepFreeze(val);
    }
  }
  return obj;
}
function formatParseIssues(parseError) {
  const issues = import_effect2.ParseResult.ArrayFormatter.formatErrorSync(parseError);
  return Object.freeze(
    issues.map((issue) => {
      const path = issue.path.join(".");
      return path.length > 0 ? `[${path}] ${issue.message}` : issue.message;
    })
  );
}
function extractRecipeId(input) {
  if (typeof input === "object" && input !== null && "id" in input && typeof input.id === "string") {
    return input.id;
  }
  return void 0;
}
function parseDecipheringRecipe(input) {
  const result = import_effect2.Schema.decodeUnknownEither(DecipheringRecipeSchema)(input);
  if (import_effect2.Either.isLeft(result)) {
    const validationErrors = formatParseIssues(result.left);
    const recipeId = extractRecipeId(input);
    const message = `DecipheringRecipe validation failed: ${validationErrors.join("; ")}`;
    throw new RecipeSchemaParseError({
      recipeId,
      validationErrors,
      message
    });
  }
  return deepFreeze(result.right);
}
function validateDecipheringRecipe(input) {
  const result = import_effect2.Schema.decodeUnknownEither(DecipheringRecipeSchema)(input);
  if (import_effect2.Either.isLeft(result)) {
    return {
      isValid: false,
      errors: formatParseIssues(result.left)
    };
  }
  return {
    isValid: true,
    errors: Object.freeze([])
  };
}

// src/recipes/recipe-executor/recipe-executor.types.ts
var import_effect3 = require("effect");
var RecipeExecutionError = class extends import_effect3.Schema.TaggedError()(
  "RecipeExecutionError",
  {
    recipeId: import_effect3.Schema.String,
    stepNumber: import_effect3.Schema.Number,
    operation: import_effect3.Schema.String,
    message: import_effect3.Schema.String,
    cause: import_effect3.Schema.optional(import_effect3.Schema.Unknown)
  }
) {
};
var RecipeAssertionError = class extends import_effect3.Schema.TaggedError()(
  "RecipeAssertionError",
  {
    recipeId: import_effect3.Schema.String,
    stepNumber: import_effect3.Schema.Number,
    assertionType: import_effect3.Schema.String,
    expected: import_effect3.Schema.Union(import_effect3.Schema.Number, import_effect3.Schema.String),
    actual: import_effect3.Schema.Union(import_effect3.Schema.Number, import_effect3.Schema.String),
    message: import_effect3.Schema.String
  }
) {
};

// src/recipes/recipe-executor/recipe-executor.ts
function safeMod(n, m = 22) {
  return (n % m + m) % m;
}
function computeGrandTotal(matrix) {
  let total = 0;
  for (const row of matrix) {
    for (const cell of row) {
      total += cell;
    }
  }
  return total;
}
function computeDeterminant(matrix) {
  const n = matrix.length;
  if (n === 0) return 0;
  if (matrix.some((row) => row.length !== n)) {
    throw new Error("Determinant can only be computed for square matrices");
  }
  const a = matrix.map((r) => [...r]);
  let det = 1;
  for (let i = 0; i < n; i++) {
    let pivot = i;
    while (pivot < n && Math.abs(a[pivot][i]) < 1e-12) {
      pivot++;
    }
    if (pivot === n) return 0;
    if (pivot !== i) {
      const tmp = a[i];
      a[i] = a[pivot];
      a[pivot] = tmp;
      det = -det;
    }
    const diag = a[i][i];
    det *= diag;
    for (let j = i + 1; j < n; j++) {
      const factor = a[j][i] / diag;
      for (let k = i; k < n; k++) {
        a[j][k] -= factor * a[i][k];
      }
    }
  }
  return Math.abs(det - Math.round(det)) < 1e-9 ? Math.round(det) : det;
}
function computeTrace(matrix) {
  const minDim = Math.min(matrix.length, matrix[0]?.length ?? 0);
  let tr = 0;
  for (let i = 0; i < minDim; i++) {
    tr += matrix[i][i];
  }
  return tr;
}
function computeFrobeniusDifference(a, b) {
  let sumSq = 0;
  const rows = Math.min(a.length, b.length);
  for (let r = 0; r < rows; r++) {
    const rowA = a[r];
    const rowB = b[r];
    const cols = Math.min(rowA.length, rowB.length);
    for (let c = 0; c < cols; c++) {
      const diff = rowA[c] - rowB[c];
      sumSq += diff * diff;
    }
  }
  return Math.sqrt(sumSq);
}
function transposeMatrix(matrix) {
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0].length;
  const result = Array.from(
    { length: cols },
    () => Array.from({ length: rows }, () => 0)
  );
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      result[c][r] = matrix[r][c];
    }
  }
  return result;
}
function rotateMatrix(matrix, angle) {
  const normAngle = (angle % 360 + 360) % 360;
  if (normAngle === 0) {
    return matrix.map((row) => [...row]);
  }
  const rows = matrix.length;
  if (rows === 0) return [];
  const cols = matrix[0].length;
  if (normAngle === 90) {
    const result = Array.from(
      { length: cols },
      () => Array.from({ length: rows }, () => 0)
    );
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result[c][rows - 1 - r] = matrix[r][c];
      }
    }
    return result;
  }
  if (normAngle === 180) {
    return matrix.map((row) => [...row].reverse()).reverse();
  }
  if (normAngle === 270) {
    const result = Array.from(
      { length: cols },
      () => Array.from({ length: rows }, () => 0)
    );
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        result[cols - 1 - c][r] = matrix[r][c];
      }
    }
    return result;
  }
  throw new Error(`Unsupported rotation angle: ${angle}. Supported: 0, 90, 180, 270.`);
}
function deepFreezeMatrix(matrix) {
  for (const row of matrix) {
    Object.freeze(row);
  }
  return Object.freeze(matrix);
}
var BUILTIN_OPERATIONS = {
  // 1. Shift operations (Caesar, Additive, Modular)
  caesarshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  shift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  singlestepshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  additiveshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    if (params["raw"] === true || step.modulus === 0) {
      return matrix.map((row) => row.map((cell) => cell + shift));
    }
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  modularshift: (matrix, params, step) => {
    const shift = Number(
      params["shift"] ?? params["offset"] ?? params["step"] ?? params["value"] ?? 0
    );
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map((row) => row.map((cell) => safeMod(cell + shift, mod)));
  },
  // 1b. Identity transform
  identity: (matrix) => matrix.map((row) => [...row]),
  // 2. Transposition
  transpose: (matrix) => transposeMatrix(matrix),
  matrixtranspose: (matrix) => transposeMatrix(matrix),
  columnarmatrixtransposition: (matrix) => transposeMatrix(matrix),
  columnartransposition: (matrix) => transposeMatrix(matrix),
  // 3. Atbash Substitution (Ring Z/22Z involution: 21 - x mod 22)
  atbashsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map(
      (row) => row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbash: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map(
      (row) => row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbashreciprocalsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map(
      (row) => row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  atbashinvolution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    return matrix.map(
      (row) => row.map((cell) => safeMod(mod - 1 - safeMod(cell, mod), mod))
    );
  },
  // 4. Albam Substitution (Ring Z/22Z involution: x + 11 mod 22)
  albamsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },
  albam: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },
  albamreciprocalsubstitution: (matrix, params, step) => {
    const mod = step.modulus ?? (typeof params["modulus"] === "number" ? params["modulus"] : 22);
    const half = Math.floor(mod / 2);
    return matrix.map((row) => row.map((cell) => safeMod(cell + half, mod)));
  },
  // 5. Rotation (Turning Grille Mask)
  turninggrillemaskrotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  matrixrotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  rotatematrix: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  rotation: (matrix, params) => {
    const angle = Number(params["angle"] ?? 90);
    return rotateMatrix(matrix, angle);
  },
  // 6. Reflections
  horizontalreflection: (matrix) => matrix.map((row) => [...row].reverse()),
  mirrorhorizontal: (matrix) => matrix.map((row) => [...row].reverse()),
  verticalreflection: (matrix) => matrix.slice().reverse().map((row) => [...row]),
  mirrorvertical: (matrix) => matrix.slice().reverse().map((row) => [...row]),
  // 7. Boustrophedon Traversal
  boustrophedonmatrixtraversal: (matrix) => matrix.map((row, idx) => idx % 2 === 1 ? [...row].reverse() : [...row]),
  boustrophedon: (matrix) => matrix.map((row, idx) => idx % 2 === 1 ? [...row].reverse() : [...row]),
  // 8. Modular Key Subtraction
  involutorykeysubtraction: (matrix, params, step) => {
    const mod = step.modulus ?? 22;
    const keyVal = Number(params["key"] ?? params["offset"] ?? 0);
    return matrix.map((row) => row.map((cell) => safeMod(cell - keyVal, mod)));
  },
  modularsubtraction: (matrix, params, step) => {
    const mod = step.modulus ?? 22;
    const keyVal = Number(params["key"] ?? params["offset"] ?? 0);
    return matrix.map((row) => row.map((cell) => safeMod(cell - keyVal, mod)));
  }
};
var RecipeExecutor = class {
  constructor(options) {
    this.options = options;
  }
  options;
  customOperations = /* @__PURE__ */ new Map();
  /**
   * Registers a custom operation handler for this executor instance.
   *
   * @param name Operation name (e.g. "customAffineShift").
   * @param handler Transform function mapping matrix to transformed matrix.
   */
  registerOperation(name, handler) {
    const normalized = name.toLowerCase().replace(/[-_ ]/g, "");
    this.customOperations.set(name, handler);
    this.customOperations.set(normalized, handler);
  }
  /**
   * Resolves an operation handler for a given operational name.
   *
   * @param operation Name of the operation requested in a recipe step.
   * @returns Resolved operation handler function, or undefined if unknown.
   */
  resolveOperation(operation) {
    if (this.customOperations.has(operation)) {
      return this.customOperations.get(operation);
    }
    const normalized = operation.toLowerCase().replace(/[-_ ]/g, "");
    if (this.customOperations.has(normalized)) {
      return this.customOperations.get(normalized);
    }
    if (operation in BUILTIN_OPERATIONS) {
      return BUILTIN_OPERATIONS[operation];
    }
    if (normalized in BUILTIN_OPERATIONS) {
      return BUILTIN_OPERATIONS[normalized];
    }
    return void 0;
  }
  /**
   * Executes a deciphering recipe against an input matrix.
   *
   * @param recipe Declarative deciphering recipe definition.
   * @param inputMatrix Input numerical 2D matrix.
   * @param options Execution control options (e.g. stopOnAssertionFailure).
   * @returns Comprehensive execution result snapshot.
   */
  async execute(recipe, inputMatrix, options) {
    const stopOnAssertionFailure = options?.stopOnAssertionFailure ?? this.options?.stopOnAssertionFailure ?? true;
    const initialMatrixCopy = inputMatrix.map((row) => [...row]);
    let currentMatrix = initialMatrixCopy;
    const stepRecords = [];
    let totalDurationMs = 0;
    for (const step of recipe.steps) {
      const handler = this.resolveOperation(step.operation);
      if (!handler) {
        throw new RecipeExecutionError({
          recipeId: recipe.id,
          stepNumber: step.stepNumber,
          operation: step.operation,
          message: `Unknown or unregistered operation: '${step.operation}' at step ${step.stepNumber}`
        });
      }
      const stepInput = currentMatrix.map((row) => [...row]);
      const startTime = performance.now();
      let stepOutput;
      try {
        stepOutput = handler(stepInput, step.parameters, step);
      } catch (err) {
        if (err instanceof RecipeExecutionError || err instanceof RecipeAssertionError) {
          throw err;
        }
        throw new RecipeExecutionError({
          recipeId: recipe.id,
          stepNumber: step.stepNumber,
          operation: step.operation,
          message: `Operation '${step.operation}' failed at step ${step.stepNumber}: ${err instanceof Error ? err.message : String(err)}`,
          cause: err
        });
      }
      const endTime = performance.now();
      const stepDurationMs = endTime - startTime;
      totalDurationMs += stepDurationMs;
      const frozenInput = deepFreezeMatrix(stepInput);
      const frozenOutput = deepFreezeMatrix(stepOutput);
      stepRecords.push(
        Object.freeze({
          stepNumber: step.stepNumber,
          operation: step.operation,
          inputMatrix: frozenInput,
          outputMatrix: frozenOutput,
          durationMs: stepDurationMs
        })
      );
      currentMatrix = frozenOutput;
    }
    let assertionsPassed = true;
    const lastStepNumber = recipe.steps.length > 0 ? recipe.steps[recipe.steps.length - 1].stepNumber : 1;
    if (recipe.assertions && recipe.assertions.length > 0) {
      for (const assertion of recipe.assertions) {
        const tolerance = assertion.tolerance ?? 1e-6;
        let pass = false;
        let actualValue = 0;
        switch (assertion.type) {
          case "grandTotal": {
            const sum = computeGrandTotal(currentMatrix);
            actualValue = sum;
            pass = Math.abs(sum - Number(assertion.expectedValue)) <= tolerance;
            break;
          }
          case "determinant": {
            try {
              const det = computeDeterminant(currentMatrix);
              actualValue = det;
              pass = Math.abs(det - Number(assertion.expectedValue)) <= tolerance;
            } catch {
              pass = false;
              actualValue = "undefined";
            }
            break;
          }
          case "trace": {
            const tr = computeTrace(currentMatrix);
            actualValue = tr;
            pass = Math.abs(tr - Number(assertion.expectedValue)) <= tolerance;
            break;
          }
          case "frobeniusVelocityMax": {
            const frob = computeFrobeniusDifference(initialMatrixCopy, currentMatrix);
            actualValue = frob;
            pass = frob <= Number(assertion.expectedValue) + tolerance;
            break;
          }
          case "exactSubstring": {
            const expectedStr = String(assertion.expectedValue);
            const flatNum = currentMatrix.flat().join("");
            const rowStrings = currentMatrix.map((r) => r.join("")).join("");
            const charString = currentMatrix.flat().map((c) => String.fromCharCode(c)).join("");
            actualValue = flatNum;
            pass = flatNum.includes(expectedStr) || rowStrings.includes(expectedStr) || charString.includes(expectedStr);
            break;
          }
          default: {
            pass = false;
            actualValue = "unrecognized-assertion";
            break;
          }
        }
        if (!pass) {
          assertionsPassed = false;
          if (stopOnAssertionFailure) {
            throw new RecipeAssertionError({
              recipeId: recipe.id,
              stepNumber: lastStepNumber,
              assertionType: assertion.type,
              expected: assertion.expectedValue,
              actual: actualValue,
              message: `Assertion '${assertion.type}' failed: expected ${assertion.expectedValue}, actual ${actualValue}`
            });
          }
        }
      }
    }
    const finalFrozenMatrix = deepFreezeMatrix(currentMatrix.map((r) => [...r]));
    const frozenRecords = Object.freeze([...stepRecords]);
    const executionResult = {
      recipeId: recipe.id,
      recipeName: recipe.name,
      finalMatrix: finalFrozenMatrix,
      stepRecords: frozenRecords,
      totalDurationMs,
      assertionsPassed,
      toString() {
        return `RecipeExecutionResult(id: ${this.recipeId}, steps: ${this.stepRecords.length}, passed: ${this.assertionsPassed})`;
      },
      toJSON() {
        return {
          recipeId: this.recipeId,
          recipeName: this.recipeName,
          finalMatrix: this.finalMatrix,
          stepRecords: this.stepRecords,
          totalDurationMs: this.totalDurationMs,
          assertionsPassed: this.assertionsPassed
        };
      }
    };
    return Object.freeze(executionResult);
  }
};
var executeRecipe = async (recipe, inputMatrix, options) => {
  const executor = new RecipeExecutor();
  return executor.execute(recipe, inputMatrix, options);
};

// src/recipes/recipe-export-import/recipe-export-import.types.ts
var import_effect4 = require("effect");
var RecipeIntegrityError = class extends import_effect4.Schema.TaggedError()(
  "RecipeIntegrityError",
  {
    /** Unique identifier of the recipe that failed integrity verification. */
    recipeId: import_effect4.Schema.String,
    /** Expected SHA-256 hex digest recorded in the envelope. */
    expectedHash: import_effect4.Schema.String,
    /** Actual SHA-256 hex digest computed over the candidate payload. */
    actualHash: import_effect4.Schema.String,
    /** Human-readable diagnostic description of the verification failure. */
    message: import_effect4.Schema.String
  }
) {
};

// src/recipes/recipe-export-import/recipe-export-import.ts
var import_node_crypto = require("crypto");
var import_promises = require("fs/promises");
var import_node_path = require("path");
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function extractRecipeId2(candidate) {
  if (isRecord(candidate) && typeof candidate["id"] === "string" && candidate["id"].length > 0) {
    return candidate["id"];
  }
  return "unknown";
}
function canonicalJsonStringify(value) {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    const elements = value.map((element) => canonicalJsonStringify(element));
    return `[${elements.join(",")}]`;
  }
  const record = value;
  const sortedKeys = Object.keys(record).sort();
  const entries = [];
  for (const key of sortedKeys) {
    const propertyValue = record[key];
    if (propertyValue !== void 0) {
      entries.push(`${JSON.stringify(key)}:${canonicalJsonStringify(propertyValue)}`);
    }
  }
  return `{${entries.join(",")}}`;
}
function computeRecipeHash(recipe) {
  const canonicalString = canonicalJsonStringify(recipe);
  return (0, import_node_crypto.createHash)("sha256").update(canonicalString, "utf8").digest("hex");
}
function exportRecipeToEnvelope(recipe) {
  const validatedRecipe = parseDecipheringRecipe(recipe);
  const sha256 = computeRecipeHash(validatedRecipe);
  const envelope = {
    format: "geometry-matrix-recipe-v1",
    sha256,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    recipe: validatedRecipe
  };
  return deepFreeze(envelope);
}
function importRecipeFromEnvelope(envelope) {
  if (!isRecord(envelope)) {
    throw new RecipeSchemaParseError({
      validationErrors: ["Envelope must be a non-null object"],
      message: "DecipheringRecipe envelope validation failed: envelope must be a non-null object"
    });
  }
  if (envelope["format"] !== "geometry-matrix-recipe-v1") {
    const rawFormat = String(envelope["format"]);
    const recipeIdCandidate = isRecord(envelope["recipe"]) ? extractRecipeId2(envelope["recipe"]) : void 0;
    throw new RecipeSchemaParseError({
      recipeId: recipeIdCandidate,
      validationErrors: [
        `Invalid or unsupported envelope format: '${rawFormat}'. Expected 'geometry-matrix-recipe-v1'`
      ],
      message: `DecipheringRecipe envelope validation failed: format must be 'geometry-matrix-recipe-v1', received '${rawFormat}'`
    });
  }
  if (typeof envelope["sha256"] !== "string" || envelope["sha256"].length === 0) {
    const recipeIdCandidate = isRecord(envelope["recipe"]) ? extractRecipeId2(envelope["recipe"]) : void 0;
    throw new RecipeSchemaParseError({
      recipeId: recipeIdCandidate,
      validationErrors: ["Envelope is missing required 'sha256' cryptographic digest"],
      message: "DecipheringRecipe envelope validation failed: missing sha256 checksum"
    });
  }
  if (!("recipe" in envelope) || !isRecord(envelope["recipe"])) {
    throw new RecipeSchemaParseError({
      validationErrors: ["Envelope is missing required 'recipe' payload object"],
      message: "DecipheringRecipe envelope validation failed: missing recipe payload"
    });
  }
  const recipePayload = envelope["recipe"];
  const expectedHash = envelope["sha256"];
  const recipeId = extractRecipeId2(recipePayload);
  const candidateCanonical = canonicalJsonStringify(recipePayload);
  const actualHash = (0, import_node_crypto.createHash)("sha256").update(candidateCanonical, "utf8").digest("hex");
  if (actualHash !== expectedHash) {
    throw new RecipeIntegrityError({
      recipeId,
      expectedHash,
      actualHash,
      message: `Recipe integrity verification failed for recipe '${recipeId}'. Expected SHA-256 digest '${expectedHash}', but computed '${actualHash}'. The recipe payload may have been tampered with or corrupted.`
    });
  }
  return parseDecipheringRecipe(recipePayload);
}
async function exportRecipeToFile(recipe, filePath) {
  const envelope = exportRecipeToEnvelope(recipe);
  const targetDir = (0, import_node_path.dirname)(filePath);
  if (targetDir.length > 0 && targetDir !== "." && targetDir !== "") {
    await (0, import_promises.mkdir)(targetDir, { recursive: true });
  }
  const serializedContent = JSON.stringify(envelope, null, 2);
  await (0, import_promises.writeFile)(filePath, serializedContent, "utf8");
  return envelope;
}
async function importRecipeFromFile(filePath) {
  const fileContent = await (0, import_promises.readFile)(filePath, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(fileContent);
  } catch (parseError) {
    const reason = parseError instanceof Error ? parseError.message : String(parseError);
    throw new RecipeSchemaParseError({
      validationErrors: [`Failed to parse JSON file at '${filePath}': ${reason}`],
      message: `Invalid JSON syntax in recipe file '${filePath}': ${reason}`
    });
  }
  return importRecipeFromEnvelope(parsed);
}

// src/recipes/recipes-facade.ts
var executeRecipeWorkflow = async (recipeInput, initialMatrix, options) => {
  const recipe = parseDecipheringRecipe(recipeInput);
  const envelope = exportRecipeToEnvelope(recipe);
  const execution = await executeRecipe(recipe, initialMatrix, options);
  const result = Object.freeze({
    recipe,
    envelope,
    execution
  });
  return result;
};
var recipesFacade = Object.freeze({
  parseDecipheringRecipe,
  validateDecipheringRecipe,
  executeRecipe,
  computeRecipeHash,
  exportRecipeToEnvelope,
  importRecipeFromEnvelope,
  exportRecipeToFile,
  importRecipeFromFile
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  DecipheringRecipeSchema,
  RecipeAssertionError,
  RecipeAssertionSchema,
  RecipeExecutionError,
  RecipeExecutor,
  RecipeIntegrityError,
  RecipeSchemaParseError,
  RecipeStepSchema,
  canonicalJsonStringify,
  computeDeterminant,
  computeFrobeniusDifference,
  computeGrandTotal,
  computeRecipeHash,
  computeTrace,
  deepFreeze,
  executeRecipe,
  executeRecipeWorkflow,
  exportRecipeToEnvelope,
  exportRecipeToFile,
  importRecipeFromEnvelope,
  importRecipeFromFile,
  mod22,
  parseDecipheringRecipe,
  recipesFacade,
  rotateMatrix,
  safeMod,
  transposeMatrix,
  validateDecipheringRecipe
});
//# sourceMappingURL=recipes.cjs.map