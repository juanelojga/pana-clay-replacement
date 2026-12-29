// Run the built GUI and real handlers in a private install. Only local fakes
// receive notifications. Never accept a target URL or a credential from the caller.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, firefox, webkit } from 'playwright';

export const id = 'com.juanelojga.leads';
const listen = async (server) => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
};
export async function until(check, description) {
  for (let i = 0; i < 65; i++) {
    const result = await check();
    if (result) return result;
    await delay(180);
  }
  throw new Error('Timed out waiting for ' + description);
}

export async function preview(test, { minConnections = 2 } = {}) {
  const home = await mkdtemp(join(tmpdir(), 'leads-preview-'));
  const notifications = [];
  const recorder = createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/tricks/' + id + '/_api/notify')
      return res.writeHead(404).end();
    let body = '';
    for await (const part of req) body += part;
    notifications.push(JSON.parse(body));
    res.writeHead(204).end();
  });
  const hook = await listen(recorder);
  const temporary = createServer();
  const port = await listen(temporary);
  await new Promise((resolve) => temporary.close(resolve));
  const root = 'http://127.0.0.1:' + port + '/tricks/' + id + '/';
  const child = spawn('npm', ['run', 'trick:preview', '--', id, '--port', String(port)], {
    cwd: join(import.meta.dirname, '../../..'),
    env: { PATH: process.env.PATH, HOME: home, TMPDIR: home, WEBHOOK_PORT: String(hook) },
    detached: true,
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  let ready = false;
  child.stdout.on('data', (data) => {
    if (data.toString().includes('Preview of the built')) ready = true;
  });
  const api = async (route, options) => {
    const reply = await fetch(root + '_api/' + route, options);
    const data = await reply.json();
    assert.equal(data.ok, true, data.error);
    return data;
  };
  const query = (name, args = {}) => api('queries/' + name + '?' + new URLSearchParams(args));
  const event = (name, args = {}) =>
    api('events/' + name, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
  function stopPreview() {
    if (child.exitCode === null && child.signalCode === null) {
      try {
        process.kill(-child.pid, 'SIGTERM');
      } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    }
  }
  let browser;
  let closing;
  const close = () =>
    (closing ??= (async () => {
      try {
        await browser?.close();
      } finally {
        // npm can still write its compile cache while the preview shuts down.
        const closed =
          child.exitCode === null && child.signalCode === null ? once(child, 'close') : undefined;
        stopPreview();
        recorder.close();
        await closed;
        await rm(home, { recursive: true, force: true, maxRetries: 4 });
      }
    })());
  const interrupt = () => void close().finally(() => process.exit(1));
  process.once('SIGINT', interrupt);
  process.once('SIGTERM', interrupt);
  try {
    await until(() => ready, 'preview');
    assert.equal((await query('treg_status')).mock, true, 'A preview must use the offline fixture');
    const engine = { chromium, firefox, webkit }[process.env.PREVIEW_BROWSER || 'chromium'];
    assert.ok(engine, 'Choose chromium, firefox or webkit');
    browser = await engine.launch();
    console.log('Browser', engine.name(), browser.version());
    const page = await browser.newPage({
      viewport: { width: 375, height: 812 },
      reducedMotion: 'reduce',
    });
    page.setDefaultTimeout(6500);
    const failures = [];
    let inspected = 0;
    const keys = ['mock-slow', 'refused-demo-key'];
    const safe = (text) => {
      if (keys.some((k) => text.includes(k)))
        failures.push('Test credential escaped the Connect event');
    };
    page.on('pageerror', (error) => failures.push(error.message));
    page.on('console', (entry) => safe(entry.text()));
    let connections = 0;
    // Exercise installed consent and balance-offline UI without changing
    // the local transport, server credentials or any server-side state.
    let statusOverride;
    const nextStatus = (fields) => {
      statusOverride = fields;
    };
    page.on('response', (response) => {
      if (response.status() >= 400 && response.request().resourceType() === 'stylesheet')
        failures.push('Missing stylesheet ' + response.url());
    });
    await page.route('**/*', async (route) => {
      const req = route.request();
      safe(req.url() + JSON.stringify(req.headers()));
      if (!req.url().startsWith(new URL(root).origin + '/')) {
        failures.push('External request in offline run');
        return route.abort();
      }
      if (req.url() === root + '_api/events/treg_connected' && req.method() === 'POST')
        connections++;
      else safe(req.postData() || '');
      if (req.url().includes('/_api/')) {
        // Inspect while the response is available even on a fast navigation.
        const response = await route.fetch();
        safe(await response.text());
        inspected++;
        if (statusOverride && req.url().startsWith(root + '_api/queries/treg_status')) {
          const fields = statusOverride;
          statusOverride = undefined;
          return route.fulfill({ response, json: { ...(await response.json()), ...fields } });
        }
        return route.fulfill({ response });
      }
      return route.continue();
    });
    await page.addInitScript(() => {
      window.maxModals = 0;
      new MutationObserver(() => {
        window.maxModals = Math.max(
          window.maxModals,
          document.querySelectorAll('dialog[open]').length,
        );
      }).observe(document, { attributes: true, childList: true, subtree: true });
    });
    const check = async () => {
      const state = await page.evaluate(() => ({
        url: location.href,
        state: history.state,
        body: document.body.innerHTML,
        session: JSON.stringify(sessionStorage),
        local: JSON.stringify(localStorage),
        styled: getComputedStyle(document.querySelector('.page')).display === 'grid',
        width: document.documentElement.scrollWidth,
        viewport: innerWidth,
        modals: window.maxModals,
      }));
      safe(JSON.stringify(state));
      assert.ok(state.styled, 'The built layout styles must be loaded');
      assert.ok(state.modals <= 1, 'Stacked dialogs');
      assert.ok(
        state.width <= state.viewport,
        'Horizontal page overflow at ' + state.viewport + 'px',
      );
      assert.deepEqual(failures, []);
    };
    await test({ page, root, event, query, notifications, check, nextStatus });

    assert.ok(connections >= minConnections);
    assert.deepEqual(failures, []);
    assert.equal((await query('list_tables')).items.length, 0);
    assert.equal((await query('treg_status')).connected, false);
    console.log(
      inspected +
        ' GUI API replies inspected. Credentials confined to Connect. Temporary tables removed.',
    );
  } finally {
    await close();
    process.off('SIGINT', interrupt);
    process.off('SIGTERM', interrupt);
  }
}
