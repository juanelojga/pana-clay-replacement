// A throwaway install for the development SDK and Vitest. The server only accepts
// declared inputs and never inherits a host, credentials or a real data directory.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const manifest = JSON.parse(readFileSync(join(import.meta.dirname, '../manifest.json'), 'utf8'));
const runner = join(import.meta.dirname, '../scripts/run.sh');

export function mockHost() {
  const folder = mkdtempSync(join(tmpdir(), 'leads-mock-'));
  const asGuest =
    (email, permission = 'write') =>
    (name, input) =>
      invoke(name, input, { email, permission });
  const invoke = async (name, input = {}, guest) => {
    const event = Object.hasOwn(manifest.events, name);
    if (!event && !Object.hasOwn(manifest.queries, name)) throw new Error('Unknown handler');
    const spec = event ? manifest.events[name].schema : manifest.queries[name].params;
    const env = {
      PATH: process.env.PATH,
      TRICK_APP_SUPPORT: folder,
      TRICK_CALLER_ROLE: guest ? 'guest' : 'owner',
      ...(guest
        ? { TRICK_CALLER_EMAIL: guest.email, TRICK_CALLER_PERMISSION: guest.permission }
        : {}),
      [event ? 'TRICK_EVENT' : 'TRICK_QUERY']: name,
    };
    for (const key of Object.keys(spec)) {
      if (!Object.hasOwn(input, key)) continue;
      env[(event ? 'TRICK_PAYLOAD_' : 'TRICK_PARAM_') + key.toUpperCase()] = event
        ? JSON.stringify(input[key])
        : String(input[key]);
    }
    const { stdout } = await execute('bash', [runner], {
      env,
      timeout: 30000,
      maxBuffer: 160 * 1024 * 1024,
    });
    return JSON.parse(stdout);
  };
  return { invoke, asGuest, close: () => rmSync(folder, { recursive: true, force: true }) };
}

export function mockPlugin() {
  return {
    name: 'leads-mock',
    apply: 'serve',
    configureServer(server) {
      if (!server.httpServer) return;
      let host = mockHost();
      let initialized = false;
      server.httpServer.once('close', () => host.close());
      server.middlewares.use('/__leads_mock', async (req, res) => {
        if (
          req.method !== 'POST' ||
          req.headers['content-type'] !== 'application/json' ||
          req.headers['sec-fetch-site'] !== 'same-origin'
        )
          return res.writeHead(403).end();
        try {
          const chunks = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 2 * 1024 * 1024) return res.writeHead(413).end();
            chunks.push(chunk);
          }
          const { name, input, guest } = JSON.parse(Buffer.concat(chunks).toString());
          if (name === 'initialize') {
            const seed = !initialized;
            initialized = true;
            return res.end(JSON.stringify({ ok: true, seed }));
          }
          if (name === 'reset') {
            host.close();
            host = mockHost();
            initialized = false;
            return res.end('{"ok":true}');
          }
          const result = await host.invoke(name, input, guest);
          res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(result));
        } catch {
          res.writeHead(500).end();
        }
      });
    },
  };
}
