import type { ToolManifest } from './toolchain.mjs';
export const GRAPHIFY_VERSION: string;
export const GRAPHIFY_UV: Readonly<ToolManifest>;
export function ensureGraphifyRuntime(root: string, log?: (message: string) => void): Promise<string>;
export const GRAPHIFY_MEMORIA_PACKAGES: ReadonlyArray<readonly [name: string, version: string, sha256: string]>;
export function ensureGraphifyMemoriaRuntime(toolsRoot: string, log?: (message: string) => void): Promise<string>;
