// src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.types.ts
import { Schema } from "effect";
var RecipeSchemaParseError = class extends Schema.TaggedError()(
  "RecipeSchemaParseError",
  {
    recipeId: Schema.optional(Schema.String),
    validationErrors: Schema.Array(Schema.String),
    message: Schema.String
  }
) {
};
var RecipeStepSchema = Schema.Struct({
  /** 1-based sequential step index. */
  stepNumber: Schema.Number,
  /** Canonical descriptive operational name of the cipher transform. */
  operation: Schema.String,
  /** Parameter key-value record passed to the transform. */
  parameters: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  /** Target alphabet for the operation. */
  targetAlphabet: Schema.optional(Schema.Literal("hebrew", "greek", "latin")),
  /** Modulus ring base (default 22 for Hebrew). */
  modulus: Schema.optional(Schema.Number),
  /** Human-readable explanation of this step. */
  description: Schema.optional(Schema.String)
});
var RecipeAssertionSchema = Schema.Struct({
  /** Type of mathematical invariant to assert. */
  type: Schema.Literal("grandTotal", "determinant", "frobeniusVelocityMax", "exactSubstring", "trace"),
  /** Expected value (numeric sum or string substring). */
  expectedValue: Schema.Union(Schema.Number, Schema.String),
  /** Numerical tolerance for floating-point metrics (default 1e-6). */
  tolerance: Schema.optional(Schema.Number)
});
var DecipheringRecipeSchema = Schema.Struct({
  /** Semantic version of recipe schema (strictly "1.0.0"). */
  schemaVersion: Schema.Literal("1.0.0"),
  /** Unique UUID or slug of the recipe. */
  id: Schema.String,
  /** Descriptive name of the recipe. */
  name: Schema.String,
  /** Author or discoverer of the recipe. */
  author: Schema.optional(Schema.String),
  /** High-level description of the workflow. */
  description: Schema.optional(Schema.String),
  /** Historical cipher classification. */
  targetCipherType: Schema.optional(Schema.String),
  /** Ordered, non-empty list of transformation steps. */
  steps: Schema.NonEmptyArray(RecipeStepSchema),
  /** Optional invariant assertions evaluated during or after execution. */
  assertions: Schema.optional(Schema.Array(RecipeAssertionSchema)),
  /** ISO timestamp when recipe was authored. */
  createdAt: Schema.optional(Schema.String)
});

// src/recipes/deciphering-recipe-schema/deciphering-recipe-schema.ts
import { Either, ParseResult, Schema as Schema2 } from "effect";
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
  const issues = ParseResult.ArrayFormatter.formatErrorSync(parseError);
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
  const result = Schema2.decodeUnknownEither(DecipheringRecipeSchema)(input);
  if (Either.isLeft(result)) {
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
  const result = Schema2.decodeUnknownEither(DecipheringRecipeSchema)(input);
  if (Either.isLeft(result)) {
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
import { Schema as Schema3 } from "effect";
var RecipeExecutionError = class extends Schema3.TaggedError()(
  "RecipeExecutionError",
  {
    recipeId: Schema3.String,
    stepNumber: Schema3.Number,
    operation: Schema3.String,
    message: Schema3.String,
    cause: Schema3.optional(Schema3.Unknown)
  }
) {
};
var RecipeAssertionError = class extends Schema3.TaggedError()(
  "RecipeAssertionError",
  {
    recipeId: Schema3.String,
    stepNumber: Schema3.Number,
    assertionType: Schema3.String,
    expected: Schema3.Union(Schema3.Number, Schema3.String),
    actual: Schema3.Union(Schema3.Number, Schema3.String),
    message: Schema3.String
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
import { Schema as Schema4 } from "effect";
var RecipeIntegrityError = class extends Schema4.TaggedError()(
  "RecipeIntegrityError",
  {
    /** Unique identifier of the recipe that failed integrity verification. */
    recipeId: Schema4.String,
    /** Expected SHA-256 hex digest recorded in the envelope. */
    expectedHash: Schema4.String,
    /** Actual SHA-256 hex digest computed over the candidate payload. */
    actualHash: Schema4.String,
    /** Human-readable diagnostic description of the verification failure. */
    message: Schema4.String
  }
) {
};

// src/recipes/recipe-export-import/recipe-export-import.ts
import { createHash } from "crypto";
import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname } from "path";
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
  return createHash("sha256").update(canonicalString, "utf8").digest("hex");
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
  const actualHash = createHash("sha256").update(candidateCanonical, "utf8").digest("hex");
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
  const targetDir = dirname(filePath);
  if (targetDir.length > 0 && targetDir !== "." && targetDir !== "") {
    await mkdir(targetDir, { recursive: true });
  }
  const serializedContent = JSON.stringify(envelope, null, 2);
  await writeFile(filePath, serializedContent, "utf8");
  return envelope;
}
async function importRecipeFromFile(filePath) {
  const fileContent = await readFile(filePath, "utf8");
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
export {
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
};
//# sourceMappingURL=recipes.js.map