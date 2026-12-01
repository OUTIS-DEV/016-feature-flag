import { spawn } from 'node:child_process';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { loadConfig, type Env } from '../src/config.js';

export type RunningApi = { baseUrl: string; close: () => Promise<void> };

/** Starts the app in this process with a config built from `env`. */
export async function startApi(env: Env = {}): Promise<RunningApi> {
  const app = createApp(loadConfig(env));
  const server: Server = await new Promise((resolve) => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}/api`,
    close: () => new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve()))),
  };
}

export type Boot =
  | { started: true; baseUrl: string; stdout: string; stderr: string; stop: () => Promise<void> }
  | { started: false; exitCode: number | null; stdout: string; stderr: string };

const projectRoot = fileURLToPath(new URL('../', import.meta.url));

/**
 * Starts the real server (`src/server.ts`) as a separate process, exactly as
 * `npm run api` does, with only the variables given here (no .env file) and
 * a free port. Resolves once it is listening, or once it has exited.
 */
export function bootServer(variables: Env, timeoutMs = 20000): Promise<Boot> {
  const env: Record<string, string> = { PATH: process.env.PATH ?? '', ENV_FILE: 'tests/no-such.env', PORT: '0' };
  if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;
  for (const [name, value] of Object.entries(variables)) {
    if (value !== undefined) env[name] = value;
  }

  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', 'src/server.ts'], { cwd: projectRoot, env });
    let stdout = '';
    let stderr = '';
    let settled = false;
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Server neither started nor exited within ${timeoutMs} ms.\nstdout:\n${stdout}\nstderr:\n${stderr}`));
    }, timeoutMs);

    const stop = () => new Promise<void>((done) => {
      if (child.exitCode !== null || child.signalCode !== null) return done();
      child.once('exit', () => done());
      child.kill();
    });

    child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
      stdout += chunk;
      const match = /shop API listening\s+url: "(http:\/\/127\.0\.0\.1:\d+)"/.exec(stdout);
      if (match && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ started: true, baseUrl: `${match[1]}/api`, stdout, stderr, stop });
      }
    });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
      stderr += chunk;
    });
    child.on('error', (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on('exit', (exitCode) => {
      clearTimeout(timer);
      if (!settled) {
        settled = true;
        resolve({ started: false, exitCode, stdout, stderr });
      }
    });
  });
}

export async function getJson<T = any>(url: string): Promise<{ status: number; body: T }> {
  const response = await fetch(url);
  return { status: response.status, body: (await response.json()) as T };
}

export async function postJson<T = any>(url: string, payload: unknown): Promise<{ status: number; body: T }> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: response.status, body: (await response.json()) as T };
}

/** A £24.49 basket: under the free-delivery threshold, so classic checkout charges £3.95. */
export const SMALL_BASKET = {
  items: [
    { sku: 'LL-1001', quantity: 1 },
    { sku: 'LL-1006', quantity: 1 },
    { sku: 'LL-1007', quantity: 1 },
  ],
  deliveryPostcode: 'YO1 7HH',
};
