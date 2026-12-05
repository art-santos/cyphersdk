/**
 * @file temporal.schema.ts
 * @description Effect validation schemas and error definitions for Temporal Branching.
 *
 * Implements strict runtime validation schemas and tagged domain errors for the DAG.
 * Zero business logic.
 */

import { Schema } from "effect";

/**
 * Thrown when querying or switching to a non-existent branch.
 */
export class BranchNotFoundError extends Schema.TaggedError<BranchNotFoundError>()(
  "BranchNotFoundError",
  {
    branchName: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Thrown when attempting to create a branch that already exists.
 */
export class BranchAlreadyExistsError extends Schema.TaggedError<BranchAlreadyExistsError>()(
  "BranchAlreadyExistsError",
  {
    branchName: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Thrown when provisioning a LibSQL database session fails.
 */
export class SessionProvisionError extends Schema.TaggedError<SessionProvisionError>()(
  "SessionProvisionError",
  {
    cipherId: Schema.String,
    message: Schema.String,
  }
) {}

/**
 * Effect Schema for a TransformationEventRecord.
 */
export const TransformationEventSchema = Schema.Struct({
  id: Schema.String,
  cipherId: Schema.String,
  branchName: Schema.String,
  parentEventId: Schema.NullOr(Schema.String),
  stateId: Schema.String,
  sequenceNumber: Schema.Number,
  scopeType: Schema.Literal("matrix", "phrase", "word"),
  transformationName: Schema.String,
  matrixPayload: Schema.Array(Schema.Array(Schema.Number)),
  metadata: Schema.Record({ key: Schema.String, value: Schema.Unknown }),
  createdAt: Schema.Date,
});

/**
 * Effect Schema for a BranchRecord.
 */
export const BranchRecordSchema = Schema.Struct({
  id: Schema.String,
  cipherId: Schema.String,
  name: Schema.String,
  headEventId: Schema.NullOr(Schema.String),
  createdAt: Schema.Date,
});
