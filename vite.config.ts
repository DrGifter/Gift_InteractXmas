import { cpSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const wasmDir = here('./public/vision/wasm');
if (!existsSync(wasmDir)) cpSync(here('./node_modules/@mediapipe/tasks-vision/wasm'), wasmDir, { recursive: true });

export default defineConfig({ server: { port: 8138, strictPort: true } });
