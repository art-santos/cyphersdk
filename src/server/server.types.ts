/**
 * Universal Linguistic Matrix Model (ULMM) - Visualizer HTTP Server Types
 *
 * Types for the zero-dependency local HTTP server powering the 2D, 3D, and 4D
 * geometric visualization interfaces for the Geometric Matrix Cipher.
 */

/**
 * Configuration options for starting the local visualizer HTTP server.
 */
export interface ServerOptions {
  readonly port?: number;
  readonly hostname?: string;
  readonly staticDir?: string;
}

/**
 * Active running instance of the local visualizer HTTP server.
 */
export interface ServerInstance {
  readonly port: number;
  readonly hostname: string;
  readonly url: string;
  readonly stop: () => Promise<void> | void;
}

/**
 * Health check JSON response payload.
 */
export interface HealthResponse {
  readonly status: "ok";
  readonly port: number;
  readonly uptime: number;
}

/**
 * Default port for the local visualizer server.
 */
export const DEFAULT_SERVER_PORT = 3000;

/**
 * Default hostname for the local visualizer server.
 */
export const DEFAULT_SERVER_HOSTNAME = "127.0.0.1";
