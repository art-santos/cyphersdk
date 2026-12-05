export type Matrix2D<T = number> = readonly (readonly T[])[];

export interface MatrixMultiplyParams {
  readonly a: Matrix2D<number>;
  readonly b: Matrix2D<number>;
}
