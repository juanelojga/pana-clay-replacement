// Run after trick:build. See docs/clay-replacement/approval-export.md.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { id, preview, until } from './preview.mjs';

const shots = process.env.PREVIEW_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const failures = new Set();
let audits = 0;

await preview(
  async ({ page, root, event, query, check, notifications }) => {
    const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
    const text = (value) =>
      page
        .getByText(value, { exact: typeof value === 'string' })
        .first()
        .waitFor();
    const label = (name) => page.getByLabel(name, { exact: true });
    const heading = (name) => page.getByRole('heading', { name, exact: true }).waitFor();
    const dialog = page.getByRole('alertdialog');
    const press = (key) => page.keyboard.press(key);
    const focusIs = async (locator) =>
      assert.ok(await locator.evaluate((el) => document.activeElement === el), String(locator));
    const refresh = () =>
      page.evaluate(
        (trick_id) => window.postMessage({ type: 'mano-trick-data-changed', trick_id }, '*'),
        id,
      );
    let sample = 0;
    const goto = (params = {}, theme = 'light') =>
      page.goto(root + '?' + new URLSearchParams({ theme, ...params, sample: ++sample }));
    const row = async (id) => (await query('get_row', { id })).row;
    const restricted = async () =>
      (await query('list_do_not_contact', { search: '', before: '' })).items;
    const list = async () => (await query('list_tables')).items;
    const cancel = async (escape = false) => {
      await dialog.waitFor();
      await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
      if (escape) await press('Escape');
      else await dialog.getByRole('button', { name: 'Cancel' }).click();
      await dialog.waitFor({ state: 'hidden' });
    };
    async function audit(name, save = true, viewportOnly = false) {
      await page.evaluate(() => document.fonts.ready);
      await check();
      if (process.env.AXE_PATH) {
        if (!(await page.evaluate(() => !!window.axe)))
          await page.addScriptTag({ path: process.env.AXE_PATH });
        const issues = await page.evaluate(async () => {
          const report = await window.axe.run(document, {
            runOnly: {
              type: 'tag',
              values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
            },
          });
          return report.violations.flatMap((v) =>
            v.nodes.map((n) => [v.id, n.target.join(' '), n.failureSummary]),
          );
        });
        for (const [rule, target, why] of issues)
          failures.add(name + ' ' + rule + ' ' + target + ' ' + why);
        audits++;
      }
      if (shots && save)
        await page.screenshot({
          path: join(shots, name + '.png'),
          fullPage: !viewportOnly && !(await page.locator('dialog[open]').count()),
          animations: 'disabled',
        });
    }

    // Two controlled research paths. Only the local browser fixture opens pages.
    const people = ['Ari', 'Bea', 'Cam', 'Dev', 'Eli'].map((n) => ({
      name: n + ' Example',
      role: 'Director',
      profile_link: '',
    }));
    const origin = 'https://company.example/';
    await page.route(origin + '**', (route) =>
      route.fulfill(
        route.request().url().endsWith('/team')
          ? {
              status: 200,
              contentType: 'text/plain',
              body: 'Example Clinic\n' + people.map((p) => p.name + ' ' + p.role).join('\n'),
            }
          : { status: 404, body: 'Unavailable' },
      ),
    );
    async function evidence(urls, company = 'Example Clinic', suggestions = people) {
      for (const url of urls) {
        const response = await page.goto(url);
        if (!response.ok()) continue;
        const body = await page.locator('body').innerText();
        if (
          body.includes(company) &&
          suggestions.every((p) => body.includes(p.name + ' ' + p.role))
        ) {
          return { people: suggestions.map((p) => ({ ...p, source: response.url() })) };
        }
      }
      return { not_found: true };
    }
    const companies = (await event('table_created', { name: 'Clinics', kind: 'companies' })).id;
    for (const [name, domain] of [
      ['Example Clinic', 'company.example'],
      ['No evidence', 'other.example'],
    ])
      await event('row_added', {
        table_id: companies,
        values: JSON.stringify({ 1: name, 2: domain }),
      });
    async function column(table_id, name, type, settings = {}) {
      const { id } = await event('column_added', {
        table_id,
        name,
        type,
        settings: JSON.stringify(settings),
        only_run_if: '',
      });
      await event('column_saved', { id });
      return id;
    }
    async function run(column_id, answers) {
      const input = { column_id, scope: 'all', redo: false, row_ids: '{"ids":[]}' };
      const plan = await query('run_preview', input);
      const { run_id } = await event('run_started', {
        ...input,
        row_ids: plan.reviewed_rows,
        expected_rows: plan.rows,
        expected_cost: plan.max_cost,
      });
      const { items } = await event('work_claimed', { run_id, limit: 10 });
      assert.equal(items.length, answers.length);
      const result = await event('answers_saved', {
        run_id,
        answers: JSON.stringify(items.map(({ work_id }, i) => ({ work_id, ...answers[i] }))),
      });
      assert.deepEqual(result.rejected, []);
      return run_id;
    }
    const find = await column(companies, 'Directors', 'find_people', {
      titles: ['Director'],
      max_people: 5,
    });
    await run(find, [
      await evidence([origin + 'dead', origin + 'team']),
      await evidence([origin + 'dead']),
    ]);
    const team = (await query('get_table', { id: companies })).table.people_table_id;
    const [ari, bea, cam, dev, eli] = (await query('list_rows', { table_id: team })).items.map(
      (r) => r.id,
    );
    assert.equal((await row(2)).cells.find((c) => c.column_id === find).state, 'not_found');
    const source = (await row(ari)).cells[0].source;
    assert.equal(source, origin + 'team');
    assert.ok((await page.goto(source)).ok());
    console.log('Controlled 404 with supporting alternative and 404-only miss passed.');
    await event('treg_connected', { token: 'mock' });
    await event('treg_limits_set', {
      monthly_budget: 20,
      max_per_check: 0.005,
      max_per_run: 5,
      max_per_lookup: 0.03,
    });
    const email = await column(team, 'Work email', 'work_email');
    await run(
      email,
      ['valid@company.example', 'catchall@company.example', null, null, 'valid@group.example'].map(
        (address) =>
          address
            ? { candidates: [{ email: address, published: true, source: origin + 'team' }] }
            : { not_found: true },
      ),
    );
    await until(
      async () => (await query('list_runs', { table_id: team })).items[0].state === 'finished',
      'offline checks',
    );
    const edit = (row_id, value) => event('cell_edited', { row_id, column_id: email, value });
    await edit(cam, 'probable@company.example');
    const notes = await column(team, 'Notes', 'text');
    await event('cell_edited', { row_id: ari, column_id: notes, value: 'Río, "Office"\n二' });
    await event('cell_edited', { row_id: cam, column_id: notes, value: '=2+3' });
    await event('column_hidden', { id: notes, hidden: true });

    await goto();
    await button('Do not contact').click();
    await heading('Do not contact');
    await text(/Ask Pana/);
    await audit('empty');
    await button('Add entries').click();
    await focusIs(label('Emails or domains'));
    await label('Emails or domains').fill('sample.example\nbad');
    await label('Reason (optional)').fill('Requested');
    await page.locator('#entries-file').setInputFiles({
      name: 'example.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('sample.example\nother@site.example\n'),
    });
    await button('Add to list').click();
    await cancel(true);
    assert.equal((await restricted()).length, 0);
    assert.match(await label('Emails or domains').inputValue(), /sample.example/);
    await button('Add to list').click();
    await button('Add entries to list').click();
    await text(/2 added · 1 already listed · 1 invalid/);
    await page.goBack();
    await button('Do not contact').click();
    await button('Correct invalid entries').click();
    await focusIs(label('Emails or domains'));
    assert.equal(await label('Emails or domains').inputValue(), 'bad');
    assert.equal(await label('Reason (optional)').inputValue(), 'Requested');
    await button('Cancel').click();
    await label('Search entries').fill('no such match');
    await text('No matching entries');
    await audit('no-match');
    await button('Clear search').click();
    await button('Remove sample.example').click();
    await cancel();
    assert.equal((await restricted()).length, 2);
    await button('Remove sample.example').click();
    await button('Remove entry').click();
    await text(/Entry removed/);
    assert.equal((await restricted()).length, 1);
    console.log('Do not contact import, search and removal passed.');

    await goto({ row: ari });
    await heading('Ari Example');
    const menu = (name) => page.getByRole('menuitem', { name, exact: true });
    const review = page.getByRole('region', { name: /Review/ });
    const reviewed = (status) =>
      review.locator('.pana-badge').filter({ hasText: status }).waitFor();
    await reviewed('Pending');
    await button('Approve').focus();
    await press('Enter');
    await reviewed('Approved');
    await text(/Approved Ari Example/);
    assert.equal((await row(ari)).decisions.length, 1);
    await button('Undo').click();
    await reviewed('Pending');
    await button('Reject').click();
    await reviewed('Rejected');
    await button('Undo').click();
    await reviewed('Pending');
    await button('Approve').dblclick();
    await reviewed('Approved');
    assert.equal((await row(ari)).decisions.length, 5);
    await button('Next row').click();
    await heading('Bea Example');
    await button('Approve').focus();
    await press('Space');
    await dialog.getByText(/Risky email/).waitFor();
    await audit('risky-warning');
    await cancel(true);
    await focusIs(button('Approve'));
    assert.equal((await row(bea)).approval, 'pending');
    await button('Approve').click();
    await button('Approve anyway').click();
    await reviewed('Approved');
    await button('Next row').click();
    await heading('Cam Example');
    await button('Approve').click();
    await dialog.getByText(/Probable email/).waitFor();
    await audit('probable-warning');
    await cancel();
    await button('Approve').click();
    await edit(cam, 'updated@company.example');
    await button('Approve anyway').click();
    await text(/person changed/);
    assert.equal((await row(cam)).decisions.length, 0);
    await text('updated@company.example');
    await button('Approve').click();
    await button('Approve anyway').click();
    await reviewed('Approved');
    await button('Edit Work email').click();
    await label('Work email').fill('other@site.example');
    await button('Save value').click();
    await text('That address is on Do not contact.');
    assert.equal(await label('Work email').inputValue(), 'other@site.example');
    await label('Work email').fill('corrected@company.example');
    await button('Save value').click();
    await reviewed('Pending');
    assert.equal((await row(cam)).decisions[0].action, 'reset_by_edit');
    await button('Next row').click();
    await heading('Dev Example');
    await text('Find a work email first.');
    assert.ok(await button('Approve').isDisabled());
    await button('Delete person').click();
    await dialog.getByText(/later import/).waitFor();
    await cancel();
    assert.equal((await row(dev)).approval, 'pending');
    await goto({ row: ari });
    await reviewed('Approved');
    const add = async (entries) =>
      event('do_not_contact_added', {
        entries: JSON.stringify(entries),
        reason: 'No longer interested',
      });
    assert.equal((await add(['valid@company.example'])).unapproved, 1);
    await refresh();
    await reviewed('Pending');
    assert.ok(await button('Approve').isDisabled());
    assert.equal((await row(ari)).decisions[0].action, 'reset_by_do_not_contact');
    await audit('blocked-row');
    console.log(
      'Single decisions, both warnings, edited target, blocked draft and live refresh passed.',
    );

    await page.setViewportSize({ width: 1120, height: 860 });
    await goto({ table: team });
    await heading('Clinics people');
    await button('Filters and sort').click();
    await button('Add filter').click();
    await label('Column 1').selectOption('0');
    await label('Value 1').selectOption('pending');
    await button('Apply filters and sort').click();
    await text(/4 of 5 rows/);
    await button('Open Cam Example').click();
    await heading('Cam Example');
    await button('Reject').click();
    await reviewed('Rejected');
    await text(/Outside current filters/);
    await button('Next row').click();
    await heading('Dev Example');
    await button('Previous row').click();
    await heading('Ari Example');
    await page.goBack();
    await heading('Clinics people');
    await button('Clear filters').click();
    await label('Select all rows on this page').check();
    await button('Approve Verified').click();
    await dialog.getByText('Approve 1 Verified person?').waitFor();
    await audit('bulk-review');
    await cancel(true);
    assert.equal((await row(eli)).approval, 'pending');
    await button('Approve Verified').click();
    await button('Approve 1 person').click();
    await text(/Approved 1 person.*1 Do not contact.*1 Already approved.*2 Email is not Verified/);
    assert.equal((await row(eli)).approval, 'approved');
    assert.equal((await list()).find((t) => t.id === team).approved, 2);
    console.log('Queue traversal, Back and mixed selection passed.');

    async function choose(scope) {
      // Approval posts the result before its table refresh enables other actions.
      await page.locator('#export:enabled').waitFor();
      await button('Export').focus();
      await focusIs(button('Export'));
      await press('Enter');
      await menu(scope).click();
    }
    const link = page.getByRole('link', { name: 'Download CSV' });
    async function readCsv(trigger = link) {
      const [download] = await Promise.all([page.waitForEvent('download'), trigger.click()]);
      assert.equal(await download.failure(), null);
      const result = execFileSync(
        'python3',
        [
          '-c',
          [
            'import sys,csv,json',
            'with open(sys.argv[1],encoding="utf-8-sig",newline="") as f:',
            '    print(json.dumps(list(csv.reader(f,strict=True))))',
          ].join('\n'),
          await download.path(),
        ],
        { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 },
      );
      return JSON.parse(result);
    }
    const note = 'Río, "Office"\n二';
    await event('cell_edited', { row_id: bea, column_id: notes, value: note });
    for (const [scope, n] of [
      ['Approved people', 2],
      ['Full table', 4],
    ]) {
      await choose(scope);
      await text('Exported ' + n + ' people. 1 left out for Do not contact.');
      await audit(scope === 'Full table' ? 'full-export' : 'approved-export');
      const [headers, ...rows] = await readCsv();
      assert.deepEqual(headers.slice(-5), [
        'Notes',
        'Email status',
        'Approval',
        'Decided by',
        'Decided at',
      ]);
      assert.equal(rows.length, n);
      assert.ok(rows.every((r) => r.length === headers.length));
      assert.ok(rows.every((r) => r[0] !== 'Ari Example'));
      assert.equal(rows[0][headers.indexOf('Notes')], note);
      if (n === 2) {
        assert.ok(rows.every((r) => r[headers.indexOf('Approval')] === 'Approved'));
        assert.deepEqual(
          rows.map((r) => r[headers.indexOf('Email status')]),
          ['Risky', 'Verified'],
        );
      } else assert.equal(rows[1][headers.indexOf('Notes')], "'=2+3");
      assert.ok(!JSON.stringify(rows).includes('/team'));
      await button('Dismiss').click();
      await focusIs(button('Export'));
    }
    console.log('Read two complete desktop downloads through a CSV reader.');

    // A local container approximates the frame's reported file permissions.
    // It cannot establish what a deployed proxy or a native phone host will do.
    const host = root + 'test-frame';
    await page.route(
      host,
      (route) =>
        route.fulfill({
          contentType: 'text/html',
          body:
            '<iframe title="Leads" allow="web-share" width="1000" height="670" src="./?table=' +
            team +
            '"></iframe>',
        }),
      { times: 1 },
    );
    await page.goto(host);
    const frame = page.frameLocator('iframe');
    await frame.getByRole('button', { name: 'Export', exact: true }).click();
    await frame.getByRole('menuitem', { name: 'Approved people' }).click();
    const [, ...embedded] = await readCsv(frame.getByRole('link', { name: 'Download CSV' }));
    assert.deepEqual(
      embedded.map((r) => r[0]),
      ['Bea Example', 'Eli Example'],
    );
    console.log('Read an intact approved CSV from a local iframe.');

    // A local composer and a shrinking viewport model the space left by a
    // virtual keyboard. Actual installed devices are still a separate check.
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => {
      document.body.style.cssText =
        'margin:0;display:grid;grid-template-rows:minmax(0,1fr) 72px;height:100vh';
      const frame = document.querySelector('iframe');
      frame.style.cssText = 'border:0;width:100%;height:100%';
      frame.src = './?theme=dark';
      document.body.append(document.createElement('footer'));
    });
    const inside = (name) => frame.getByRole('button', { name, exact: true });
    await inside('Do not contact').click();
    await inside('Add entries').click();
    const lines = frame.getByLabel('Emails or domains');
    const reason = frame.getByLabel('Reason (optional)', { exact: true });
    await lines.fill('private.example');
    await reason.fill('Keep this draft');
    await page.setViewportSize({ width: 320, height: 372 });
    await focusIs(reason);
    const aboveComposer = async (control) => {
      await control.focus();
      await control.scrollIntoViewIfNeeded();
      const rect = await control.boundingBox();
      const composer = await page.locator('footer').boundingBox();
      assert.ok(
        rect.y >= 0 &&
          rect.y + rect.height <= composer.y &&
          rect.x >= 0 &&
          rect.x + rect.width <= 320,
      );
    };
    await aboveComposer(inside('Add to list'));
    await press('Enter');
    const frameDialog = frame.getByRole('alertdialog');
    await focusIs(frameDialog.getByRole('button', { name: 'Cancel' }));
    await press('Escape');
    await frameDialog.waitFor({ state: 'detached' });
    assert.equal(await lines.inputValue(), 'private.example');
    assert.equal(await reason.inputValue(), 'Keep this draft');
    await inside('Cancel').click();
    await aboveComposer(inside('Remove other@site.example'));
    console.log('Draft, confirmation and last action stayed reachable above a simulated composer.');

    for (const [width, height] of [
      [320, 710],
      [375, 812],
      [1120, 860],
    ]) {
      for (const theme of ['light', 'dark']) {
        if (process.env.QUICK && (width !== 320 || theme !== 'light')) continue;
        const layout = width + '-' + theme;
        await page.setViewportSize({ width, height });
        await goto({ row: bea }, theme);
        await heading('Bea Example');
        await reviewed('Approved');
        await page.getByText(/Decision history/).click();
        await audit('row-' + layout);
        await goto({ table: team }, theme);
        await heading('Clinics people');
        await button('Open Bea Example').waitFor();
        await audit('people-' + layout);
        await press('Tab');
        await button('Export').focus();
        await focusIs(button('Export'));
        const ring = await button('Export').evaluate((el) => {
          const style = getComputedStyle(el);
          return {
            color: style.boxShadow.match(/rgba?\([^)]+\)/)?.[0],
            background: getComputedStyle(document.documentElement).backgroundColor,
            shadow: style.boxShadow,
          };
        });
        assert.ok(
          ring.shadow.includes('3px') && ring.color && ring.color !== 'rgba(0, 0, 0, 0)',
          'Visible keyboard ring in ' + layout,
        );
        const luminance = (rgb) => {
          const [r, g, b] = rgb
            .match(/\d+/g)
            .map((value) => Number(value) / 255)
            .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const a = luminance(ring.color),
          b = luminance(ring.background);
        const contrast = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        assert.ok(contrast >= 3, 'Keyboard focus contrast in ' + layout);
        console.log('Export keyboard contrast', layout, contrast.toFixed(2));
        await goto({}, theme);
        await text(/2 approved/);
        await audit('tables-' + layout, width === 375);
        await button('Do not contact').click();
        await button('Remove valid@company.example').waitFor();
        await audit('contacts-' + layout);
        if (width === 320) {
          await button('Add entries').click();
          await focusIs(label('Emails or domains'));
          await audit('add-' + layout);
          await button('Cancel').click();
          await focusIs(button('Add entries'));
        }
        console.log('Checked ' + layout);
      }
    }
    // Reflow an unusually long address and reach the last control with little vertical space.
    const longEntry = 'e'.repeat(55) + '@company.example';
    await add([longEntry]);
    await page.setViewportSize({ width: 640, height: 600 });
    await goto({});
    await button('Do not contact').click();
    await button('Remove ' + longEntry).waitFor();
    await page.evaluate(() => {
      document.body.style.zoom = '200%';
    });
    await check();
    await page.evaluate(() => {
      document.body.style.zoom = '';
    });
    await page.setViewportSize({ width: 320, height: 300 });
    const last = button('Remove other@site.example');
    await last.focus();
    await last.scrollIntoViewIfNeeded();
    const bounds = await last.boundingBox();
    assert.ok(bounds.y >= 0 && bounds.y + bounds.height <= 300);
    await press('Enter');
    await cancel(true);
    await focusIs(last);
    await check();
    await event('do_not_contact_removed', {
      id: (await restricted()).find((item) => item.value === longEntry).id,
    });
    console.log('Long address at 200% CSS zoom and keyboard return in a short viewport passed.');

    // Emulate a capable host on a narrow viewport. This is not a physical-device check.
    await page.setViewportSize({ width: 375, height: 812 });
    await goto({ table: team }, 'dark');
    await heading('Clinics people');
    await page.evaluate(() => {
      window.shares = [];
      Object.defineProperties(navigator, {
        canShare: {
          configurable: true,
          value: ({ files }) => {
            window.prepared = files[0];
            return files[0] instanceof File;
          },
        },
        share: {
          configurable: true,
          value: async ({ files }) => {
            const file = files[0];
            window.shares.push({
              same: file === window.prepared,
              active: navigator.userActivation.isActive,
              type: file.type,
              text: await file.text(),
            });
          },
        },
      });
    });
    await choose('Approved people');
    await button('Share CSV').waitFor();
    assert.equal(await page.evaluate(() => window.shares.length), 0);
    await audit('share-ready');
    await button('Share CSV').click();
    await page.waitForFunction(() => window.shares.length === 1);
    const shared = await page.evaluate(() => window.shares[0]);
    assert.ok(shared.active && shared.same && shared.type === 'text/csv');
    assert.ok(shared.text.includes('Bea Example') && !shared.text.includes('Ari Example'));
    await link.focus();
    await refresh();
    await link.waitFor({ state: 'detached' });
    await focusIs(button('Export'));
    console.log('Share API emulation received the prepared File on an active tap.');

    await button('Open Cam Example').click();
    await heading('Cam Example');
    await button('Delete person').click();
    await dialog.getByText(/1 row will be deleted/).waitFor();
    const copy = (await event('table_duplicated', { id: team, name: 'Review copy' })).id;
    const manager = await column(copy, 'Manager email', 'email');
    const colleague = (await query('list_rows', { table_id: copy, search: 'Bea Example' })).items[0]
      .id;
    await event('cell_edited', {
      row_id: colleague,
      column_id: manager,
      value: 'corrected@company.example',
    });
    await button('Delete from every table').click();
    await text(/This person changed/);
    assert.equal((await row(cam)).approval, 'rejected');
    await button('Delete person').focus();
    await press('Enter');
    await dialog.waitFor();
    await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
    for (const key of ['Tab', 'Shift+Tab']) {
      await press(key);
      assert.ok(await dialog.evaluate((node) => node.contains(document.activeElement)));
    }
    await dialog.getByText(/2 rows will be deleted/).waitFor();
    await dialog.getByText(/Shared addresses will be cleared from 1 other row/).waitFor();
    await audit('delete');
    await page.setViewportSize({ width: 320, height: 300 });
    const details = dialog.getByRole('region', { name: 'Confirmation details' });
    await until(
      () => details.evaluate((el) => el.tabIndex === 0),
      'keyboard access to the full warning',
    );
    await check();
    await cancel(true);
    await page.setViewportSize({ width: 375, height: 812 });
    assert.equal(
      (await row(colleague)).cells.find((c) => c.column_id === manager).value,
      'corrected@company.example',
    );
    assert.equal((await row(cam)).approval, 'rejected');
    await button('Delete person').click();
    await button('Delete from every table').click();
    await heading('Clinics people');
    await text(/Deleted 2 rows/);
    const survivor = await row(colleague);
    assert.equal(survivor.cells.find((c) => c.column_id === manager).value, '');
    assert.equal(survivor.blocked, false);
    for (const table_id of [team, copy]) {
      const result = await query('list_rows', { table_id });
      assert.equal(result.items.length, 4);
      assert.ok(!JSON.stringify(result.items).includes('Cam Example'));
    }
    await button('Import').click();
    await label('Paste rows').check();
    await label('Rows with headings').fill(
      'Name,Email\nCam Example,CORRECTED@company.example\nVal Example,other@site.example\nNew Example,new@site.example',
    );
    await button('Preview rows').click();
    await heading('Preview · 3 rows');
    const sampleRows = page.getByRole('table', { name: 'First five rows' });
    assert.ok(!(await sampleRows.innerText()).includes('CORRECTED'));
    await button('Import 3 rows').click();
    await heading('Imported 2 rows');
    await text('Deleted person · 1');
    await audit('reimport');
    await button('View table').click();
    await heading('Clinics people');
    assert.equal(
      (await query('list_rows', { table_id: team, filters: '[{"op":"blocked_is","value":true}]' }))
        .matching,
      2,
    );
    assert.equal((await query('pending_work')).items.length, 0);
    assert.ok(
      (await restricted()).some(
        (entry) => entry.kind === 'hash' && entry.value === 'Deleted person',
      ),
    );
    await event('table_removed', { id: copy });
    console.log('Cross-table deletion and mixed reimport passed.');

    // Loading, recovery and a delayed search superseded by a second search.
    await goto({}, 'dark');
    await button('Do not contact').waitFor();
    const resource = '**/_api/queries/list_do_not_contact?*';
    let release;
    const held = new Promise((resolve) => {
      release = resolve;
    });
    await page.route(
      resource,
      async (route) => {
        await held;
        await route.fulfill({ status: 503, json: { error: 'Offline' } });
      },
      { times: 1 },
    );
    await button('Do not contact').click();
    await page.locator('.loading').waitFor();
    await check();
    release();
    await button('Try again').waitFor();
    await audit('load-failed');
    await button('Try again').click();
    await button('Remove valid@company.example').waitFor();
    await page.route(
      resource,
      (route) => route.fulfill({ status: 503, json: { error: 'Offline' } }),
      { times: 1 },
    );
    await refresh();
    await button('Try again').waitFor();
    await button('Remove valid@company.example').waitFor();
    await button('Try again').click();
    await button('Try again').waitFor({ state: 'hidden' });
    const waiting = Promise.withResolvers();
    let requested = false;
    const terms = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.pathname.endsWith('/queries/list_do_not_contact'))
        terms.push(url.searchParams.get('search'));
    });
    await page.route(
      resource,
      async (route) => {
        requested = true;
        await waiting.promise;
        await route.fallback();
      },
      { times: 1 },
    );
    await label('Search entries').fill('valid@');
    await until(() => requested, 'delayed search request');
    await label('Search entries').fill('other@');
    waiting.resolve();
    await button('Remove valid@company.example').waitFor({ state: 'detached' });
    await button('Remove other@site.example').waitFor();
    await focusIs(label('Search entries'));
    assert.ok(
      terms.length >= 2 && terms.every((term) => term === ''),
      'Private search terms in URLs',
    );
    await page.goBack();
    await button('Do not contact').click();
    await heading('Do not contact');
    assert.equal(await label('Search entries').inputValue(), 'other@');
    console.log('First-load failure, refresh failure, retry and newer search passed.');

    const large = (await event('table_created', { kind: 'people', name: 'Pagination' })).id;
    const { columns } = await query('get_table', { id: large });
    const { import_id } = await event('import_started', { table_id: large });
    const long = 'Río, "Office"\n' + 'Longer text '.repeat(360) + 'End';
    const data =
      'Name,Role\n' +
      Array.from(
        { length: 501 },
        (_, i) => 'Person ' + i + ',"' + long.replaceAll('"', '""') + '"\n',
      ).join('');
    for (let pos = 0; pos < data.length; pos += 20000) {
      await event('import_chunk_added', {
        import_id,
        position: pos / 20000,
        text: data.slice(pos, pos + 20000),
      });
    }
    const mapping = columns.slice(0, 2).map((c) => ({ column_id: c.id }));
    assert.equal(
      (
        await event('import_finished', {
          import_id,
          mapping: JSON.stringify(mapping),
          dedupe_by: '',
        })
      ).imported,
      501,
    );
    await page.setViewportSize({ width: 1120, height: 860 });
    await goto({ table: large });
    await heading('Pagination');
    const longRow = page.getByRole('row').filter({ has: button('Open Person 99') });
    await longRow.waitFor();
    assert.ok(
      (await longRow.boundingBox()).height < 300,
      'One long value should not consume the entire queue viewport',
    );
    await button('Open Person 99').click();
    await heading('Person 99');
    assert.ok((await page.getByRole('list', { name: 'Values' }).textContent()).includes(long));
    await button('Next row').click();
    await heading('Person 100');
    await button('Previous row').click();
    await heading('Person 99');
    await page.goBack();
    await heading('Pagination');
    const offsets = [];
    const delay = Promise.withResolvers();
    let downloadCount = 0;
    page.on('download', () => downloadCount++);
    await page.route('**/_api/queries/export_table?*', async (route) => {
      const offset = new URL(route.request().url()).searchParams.get('offset');
      offsets.push(offset);
      if (offset === '500' && offsets.length === 2) {
        await delay.promise;
        return route.fulfill({ status: 503, json: { error: 'Offline' } });
      }
      return route.fallback();
    });
    await choose('Full table');
    await page.getByRole('progressbar', { name: 'Preparing CSV' }).waitFor();
    assert.ok(await button('Exporting…').isDisabled());
    assert.equal(await link.count(), 0);
    await audit('export-progress', true, true);
    delay.resolve();
    await text(/No file was created/);
    assert.equal(await link.count(), 0);
    assert.equal(downloadCount, 0);
    await audit('export-failure', true, true);
    const response = page.waitForResponse(
      (r) =>
        r.url().includes('/_api/queries/export_table?') &&
        new URL(r.url()).searchParams.get('offset') === '0',
    );
    await button('Retry export').click();
    const first = await response;
    const raw = await first.body();
    assert.equal(JSON.parse(raw).rows.length, 500);
    const timing = first.request().timing();
    console.log(
      'Local first page:',
      raw.length,
      'bytes,',
      timing.responseEnd < 0
        ? 'browser timing unavailable.'
        : Math.round(timing.responseEnd) + ' ms in the browser.',
    );
    await text('Exported 501 people. 0 left out for Do not contact.');
    const [header, ...rows] = await readCsv();
    assert.equal(rows.length, 501);
    assert.ok(
      rows.every((r, i) => r.length === header.length && r[0] === 'Person ' + i && r[1] === long),
    );
    assert.deepEqual(offsets, ['0', '500', '0', '500']);
    assert.equal(downloadCount, 1);
    const all = label('Select all rows on this page');
    for (let i = 0; i < 500; i += 100) {
      await label('Select Person ' + i).waitFor();
      await all.check();
      await text(i + 100 + ' selected across pages');
      await button('Next page').click();
    }
    const lastPerson = label('Select Person 500');
    await lastPerson.waitFor();
    for (const control of [lastPerson, all]) {
      await control.click();
      await text('Select up to 500 people at a time.');
      await text('500 selected across pages');
      assert.equal(await lastPerson.isChecked(), false);
      assert.equal(await all.isChecked(), false);
      assert.equal(await page.locator('tbody tr').first().getAttribute('aria-selected'), 'false');
    }
    await button('Clear selection').click();
    console.log('Row and page checkboxes stayed in sync at the 500-person limit.');
    await event('table_removed', { id: large });
    assert.ok(notifications.every((n) => !JSON.stringify(n).includes('@')));
    console.log(
      'Cross-page navigation and retry from zero passed. All 501 long rows read back intact.',
    );
    await event('table_removed', { id: team });
    await event('table_removed', { id: companies });
    for (const { id } of await restricted()) await event('do_not_contact_removed', { id });
    assert.equal((await restricted()).length, 0);
    // Exercise the same evidence check after the simulator returns a directory
    // suggestion. Neither the worker nor the backend opens third-party pages.
    const directory = (await event('table_created', { kind: 'companies', name: 'Source checks' }))
      .id;
    const [name, domain] = (await query('get_table', { id: directory })).columns;
    for (const [title, host] of [
      ['Clinic One', 'one.example'],
      ['Clinic Two', 'two.example'],
    ]) {
      await event('row_added', {
        table_id: directory,
        values: JSON.stringify({ [name.id]: title, [domain.id]: host }),
      });
    }
    const sourceColumn = await column(directory, 'Directors', 'find_people', {
      titles: ['Director'],
      max_people: 1,
      try_treg: true,
    });
    const run_id = await run(sourceColumn, [{ not_found: true }, { not_found: true }]);
    const history = async () => (await query('list_runs', { table_id: directory })).items[0];
    await until(async () => (await history()).lookups === 2, 'directory suggestions');
    const found = (await query('get_table', { id: directory })).table.people_table_id;
    assert.equal((await query('list_rows', { table_id: found })).total, 0);
    const dead = 'https://example.org/team';
    const alternative = origin + 'directory';
    await page.route(dead, (route) => route.fulfill({ status: 404, body: 'Unavailable' }));
    await page.route(alternative, (route) =>
      route.fulfill({ contentType: 'text/plain', body: 'Clinic One\nSam Example Director' }),
    );
    const reviews = (await event('work_claimed', { run_id, limit: 10 })).items;
    assert.equal(reviews.length, 2);
    const answers = [];
    for (const item of reviews) {
      const [person] = item.review_people;
      assert.equal(person.source, dead);
      const pages = item.domain === 'one.example' ? [dead, alternative] : [dead];
      answers.push({
        work_id: item.work_id,
        ...(await evidence(pages, item.name, item.review_people)),
      });
    }
    const checked = await event('answers_saved', { run_id, answers: JSON.stringify(answers) });
    assert.ok(checked.finished && !checked.rejected.length);
    assert.equal((await history()).lookups, 2);
    assert.equal((await history()).real_cost, 0.006);
    const saved = (await query('list_rows', { table_id: found })).items;
    assert.equal(saved.length, 1);
    const working = (await row(saved[0].id)).cells[0].source;
    assert.equal(working, alternative);
    assert.ok((await page.goto(working)).ok());
    assert.match(await page.locator('body').innerText(), /Clinic One\nSam Example Director/);
    const absent = reviews.find((item) => item.domain === 'two.example');
    assert.equal(
      (await row(absent.row_id)).cells.find((c) => c.column_id === sourceColumn).state,
      'not_found',
    );
    assert.ok(notifications.every((n) => !JSON.stringify(n).includes('Sam Example')));
    await event('table_removed', { id: found });
    await event('table_removed', { id: directory });
    console.log(
      'Directory suggestions required source review. Working replacement and Not found passed.',
    );
    await event('treg_disconnected');
    console.log(audits + ' accessibility scans.');
    assert.deepEqual([...failures], []);
  },
  { minConnections: 0 },
);
