import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preview } from './preview.mjs';

// Simulated caller identities exercise the UI and real handlers. Only explicit
// owner notifications reach the preview listener. Guest delivery needs #131.
await preview(
  async ({ page, root, event, query, check, notifications, asGuest, useCaller }) => {
    const title = 'E2E New Ward';
    const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
    const input = (name) => page.getByLabel(name, { exact: true });
    const heading = (name) => page.getByRole('heading', { name, exact: true }).waitFor();
    const text = (value) => page.getByText(value, { exact: true }).first().waitFor();
    const guest = asGuest('guest@team.example');
    const second = asGuest('teammate@team.example');
    const read = asGuest('guest@team.example', 'read');
    const { events } = JSON.parse(await readFile(new URL('../../manifest.json', import.meta.url)));
    const sent = [];
    page.on('request', (request) => {
      if (request.url().startsWith(root + '_api/events/')) {
        sent.push(request.url().split('/').at(-1));
      }
    });

    await page.setViewportSize({ width: 320, height: 600 });
    useCaller(guest);
    await page.goto(root + '?theme=dark');
    await button('New table').click();
    await input('Table name').fill(title);
    await input('Find companies').check();
    await input('Companies to find').fill('Demo clinics');
    await input('Maximum companies').fill('3');
    await button('Find companies').click();
    await button('Cancel').click();
    assert.equal((await query('list_tables')).items.length, 0);
    await button('Find companies').click();
    await button('Find 3 companies').click();
    await heading(title);
    await check();
    assert.deepEqual(sent, ['table_created', 'guest_company_search_started']);
    assert.equal(events[sent.at(-1)].notify, 'self');
    const table_id = (await query('list_tables')).items[0].id;
    assert.equal((await query('list_access')).tables[0].created_by, 'guest@team.example');
    assert.equal((await second('list_tables', {}, true)).items.length, 0);
    assert.equal((await guest('pending_work', {}, true)).items.length, 1);
    assert.equal((await query('pending_work')).items.length, 0);
    assert.equal(notifications.length, 0);
    await button('Stop').click();
    await button('Resume').waitFor();
    console.log('Guest created and stopped a search. Only the creator had pending work.');
    await event('access_granted', { table_id, email: 'teammate@team.example', role: 'editor' });
    useCaller(second);
    await page.goto(root + '?table=' + table_id + '&theme=dark');
    await button('Resume').click();
    await button('Cancel').click();
    assert.equal((await second('pending_work', {}, true)).items.length, 0);
    await button('Resume').click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: /Resume/ })
      .click();
    await button('Stop').waitFor();
    assert.equal((await guest('pending_work', {}, true)).items.length, 0);
    assert.equal((await second('pending_work', {}, true)).items.length, 1);
    await page.locator('#history').click();
    await text('Worker · teammate@team.example');
    await check();
    assert.deepEqual(sent.slice(2), ['run_stopped', 'guest_run_resumed']);
    assert.equal(events[sent.at(-1)].notify, 'self');
    assert.equal(notifications.length, 0);
    console.log('Handoff changed pending work and UI worker');
    const removed = await event('access_removed', { table_id, email: 'teammate@team.example' });
    assert.equal(removed.stopped, 1);
    await button('Add row').click();
    await heading('Tables');
    await text("You don't have access to that table.");
    assert.equal((await second('pending_work', {}, true)).items.length, 0);
    useCaller(read);
    await page.goto(root + '?theme=light');
    await heading('Tables');
    await text('Viewer');
    assert.equal(await button('New table').count(), 0);
    assert.equal((await read('table_created', { name: 'No', kind: 'companies' })).ok, false);
    console.log('Revocation stopped work and blocked edits. A read share prevented creation.');
    await check();

    // Record the two notification paths independently. The local host does
    // not implement manifest delivery, so the POST count is only one path.
    useCaller();
    const before = sent.length;
    await page.goto(root + '?table=' + table_id);
    await heading(title);
    await button('Resume').click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: /Resume/ })
      .click();
    await button('Stop').waitFor();
    assert.equal((await query('pending_work')).items.length, 1);
    assert.equal(notifications.length, 1);
    assert.deepEqual(sent.slice(before), ['run_resumed']);
    assert.equal(events[sent.at(-1)].notify, 'none');
    console.log('Owner Resume made one explicit POST with no manifest wake.');
    await button('Stop').click();
    await button('Resume').waitFor();
    await event('table_removed', { id: table_id });
  },
  { minConnections: 0 },
);
