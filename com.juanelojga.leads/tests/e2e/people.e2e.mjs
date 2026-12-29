// After trick:build, run node com.juanelojga.leads/tests/e2e/people.e2e.mjs
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { id, preview, until } from './preview.mjs';

const fixtures = [
  ['Atlas Health', 'atlas.example', 'Sam Example', 'CTO', 'valid'],
  ['Birch Medical', 'birch.example', 'Jo Example', 'Head of IT', 'risky'],
  ['Cedar Clinic', 'cedar.example', 'Alex Example', 'CTO', 'invalid'],
];
const shots = process.env.PREVIEW_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const failures = new Set();
let audits = 0;

await preview(async ({ page, root, query, event, notifications, check, nextStatus }) => {
  const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
  const label = (name) => page.getByLabel(name, { exact: true });
  const text = (value) => page.getByText(value, { exact: true }).first().waitFor();
  const refresh = () =>
    page.evaluate(
      (trick_id) => window.postMessage({ type: 'mano-trick-data-changed', trick_id }, '*'),
      id,
    );
  const press = (key) => page.keyboard.press(key);
  async function tabTo(locator) {
    await locator.waitFor();
    for (let i = 0; i < 80; i++) {
      if (await locator.evaluate((el) => el === document.activeElement)) return;
      await press('Tab');
    }
    throw new Error('Unreachable by keyboard: ' + locator);
  }
  async function enter(name) {
    await tabTo(button(name));
    await press('Enter');
  }
  async function type(name, value) {
    await tabTo(label(name));
    await press('Control+a');
    await page.keyboard.type(value);
  }
  async function screen(name, save = false) {
    await page.evaluate(() => document.fonts.ready);
    // Measure a visible toast at its settled color, outside the short entry/exit fade.
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.pana-toast')].every(
        (node) =>
          !node.classList.contains('pana-toast--leaving') && getComputedStyle(node).opacity === '1',
      ),
    );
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
      for (const [rule, target, issue] of issues)
        failures.add(name + ' ' + rule + ' ' + target + ' ' + issue);
      audits++;
    }
    if (shots && save)
      await page.screenshot({
        path: join(shots, name + '.png'),
        fullPage: !(await page.locator('dialog[open]').count()),
        animations: 'disabled',
      });
  }
  let caseId = 0;
  const goto = async (params, theme = 'light') =>
    page.goto(root + '?' + new URLSearchParams({ theme, ...params, sample: ++caseId }));
  const layouts = [
    [320, 710],
    [375, 812],
    [1120, 860],
  ];
  const palette = ['light', 'dark'];
  if (!process.env.QUICK) {
    for (const [width, height] of layouts)
      for (const theme of palette) {
        await page.setViewportSize({ width, height });
        nextStatus({ mock: false });
        await goto({ treg: 1 }, theme);
        await type('Token', 'mock-slow');
        await enter('Connect');
        const consent = page.getByRole('alertdialog');
        await consent.getByText(/treg.to.*balance.*Backstage/).waitFor();
        await screen('connect-review-' + width + '-' + theme, width === 320 && theme === 'light');
        await press('Escape');
        await consent.waitFor({ state: 'hidden' });
        assert.equal(await label('Token').inputValue(), 'mock-slow');
        assert.equal((await query('treg_status')).connected, false);
        await goto({ treg: 1 }, theme);
        await label('Token').waitFor();
        await screen('disconnected-' + width + '-' + theme);
        await type('Token', 'refused-demo-key');
        await enter('Connect');
        await text('treg did not accept that token. Check it in treg and paste it again.');
        assert.equal(await label('Token').inputValue(), '');
        await screen('wrong-token-' + width + '-' + theme);
        await type('Token', 'mock-slow');
        await enter('Connect');
        await text('Connected');
        await text('Paid runs cannot start until you set all four limits.');
        await screen('connected-toast-' + width + '-' + theme);
        await tabTo(label('Monthly budget'));
        await page.locator('.pana-toast').waitFor({ state: 'detached', timeout: 1500 });
        await screen('limits-missing-' + width + '-' + theme, width === 320 && theme === 'light');
        await enter('Disconnect');
        const dialog = page.getByRole('alertdialog');
        await dialog.waitFor();
        assert.equal(
          await page.evaluate(() => document.activeElement?.textContent?.trim()),
          'Cancel',
        );
        for (const key of ['Tab', 'Tab', 'Shift+Tab', 'Shift+Tab']) {
          await press(key);
          assert.equal(
            await dialog.evaluate((d) => d.contains(document.activeElement)),
            true,
            'Focus escaped the disconnect dialog',
          );
        }
        await tabTo(dialog.getByRole('button', { name: 'Disconnect' }));
        await press('Enter');
        await label('Token').waitFor();
        await button('Connect').waitFor();
        assert.equal((await query('treg_status')).connected, false);
      }
    console.log('All connection form states across six layouts. Focus contained.');
    await page.setViewportSize({ width: 375, height: 812 });
  }
  await page.goto(root + '?theme=light');
  await text('No tables yet');
  await screen('empty', true);
  const { id: companies } = await event('table_created', {
    name: 'E2E ' + new Date().toISOString().slice(11, 16) + ' UTC',
    kind: 'companies',
  });
  for (const [name, domain] of fixtures)
    await event('row_added', {
      table_id: companies,
      values: JSON.stringify({ 1: name, 2: domain }),
    });
  await refresh();
  await enter(/^E2E /);
  await enter('Add column');
  await type('Column name', 'Technology leaders');
  await tabTo(label('Column type'));
  await press('f');
  await press('i');
  await press('n');
  await press('d');
  await type('Job titles', 'CTO');
  await press('Enter');
  await type('Job titles', 'Head of IT');
  await press('Enter');
  await text('Connect treg to use this');
  await screen('people-column', true);
  await enter('Test on 5 rows');
  await enter('Run 3 companies');
  await text('Test answers');
  const claim = async (table_id) => {
    const run = (await query('list_runs', { table_id })).items[0];
    const { items } = await event('work_claimed', { run_id: run.id, limit: 5 });
    assert.equal(items.length, 3);
    return async (values, visible = true) => {
      const answers = items.map(({ work_id }, i) => ({ work_id, ...values(fixtures[i]) }));
      const result = await event('answers_saved', {
        run_id: run.id,
        answers: JSON.stringify(answers),
      });
      assert.deepEqual(result.rejected, []);
      if (visible) await refresh();
    };
  };
  const addPeople = await claim(companies);
  await addPeople(([, domain, name, role]) => ({
    people: [
      {
        name,
        role,
        profile_link: 'https://' + domain + '/team',
        source: 'https://' + domain + '/about',
      },
    ],
  }));
  await page.getByText(/Finished .*3 of 3 done/).waitFor();
  await enter('Save');
  await enter('View people');
  const people = (await query('get_table', { id: companies })).table.people_table_id;
  assert.ok(people);
  console.log('Three linked people from keyboard-only draft test.');
  await enter('Add column');
  await type('Column name', 'Work email');
  await tabTo(label('Column type'));
  await press('w');
  await text('Connect treg to use this');
  await screen('email-column', true);
  await enter('Test on 5 rows');
  await page
    .getByText(/treg is not connected, so emails will stay Probable/)
    .last()
    .waitFor();
  await enter('Run 3 people');
  await text('Test answers');
  const addresses = ([, domain, , , name]) => ({
    candidates: [
      { email: name + '@' + domain, source: 'https://' + domain + '/directory', published: true },
    ],
  });
  const addEmails = await claim(people);
  await addEmails(addresses);
  await page.getByText('Probable', { exact: true }).nth(2).waitFor();
  await enter('Save');
  await button('Run').waitFor();
  assert.equal((await query('treg_status')).spent, 0);
  await screen('free-results', true);
  // The preview SDK has no host chrome. Exercise the host's Back contract
  // via browser history for the two linked table entries.
  await page.goBack();
  await button('View people').waitFor();
  await page.goBack();
  await enter('Treg');
  await type('Token', 'refused-demo-key');
  await enter('Connect');
  await text('treg did not accept that token. Check it in treg and paste it again.');
  assert.equal(await label('Token').inputValue(), '');
  await screen('refused', true);
  await type('Token', 'mock-slow');
  await enter('Connect');
  await text('Connected');
  await text('Paid runs cannot start until you set all four limits.');
  await screen('limits-missing');
  await type('Monthly budget', '0.10');
  await type('Maximum per run', '0.05');
  await type('Maximum per email check', '0.005');
  await type('Maximum per lookup', '0.03');
  await enter('Save limits');
  await text('$0.10');
  await check();
  await page.goBack();
  await enter(/^E2E .* people/);
  await enter('Run');
  await enter('Review run');
  await page.getByText(/No new Pana research/).waitFor();
  await screen('paid-confirmation', true);
  await press('Escape');
  await enter('Review run');
  await enter('Run for up to $0.015');
  await text('Checking');
  await screen('checking', true);
  const latest = async () => (await query('list_runs', { table_id: people })).items[0];
  const finished = await until(async () => {
    const run = await latest();
    return run.state === 'finished' && run;
  }, 'email checks');
  assert.equal(finished.max_cost, 0.015);
  assert.equal(finished.real_cost, 0.003);
  assert.equal(finished.checks, 3);
  assert.equal(finished.lookups, 0);
  await refresh();
  for (const status of ['Verified', 'Risky', 'Not found']) await text(status);
  const description = await button('Open Sam Example').evaluate((target) =>
    target.ariaDescribedByElements.map((node) => node.textContent).join(' '),
  );
  assert.match(description, /Atlas Health/);
  assert.match(description, /Verified/);
  const summaries = notifications.filter((n) => n.msg.startsWith('Pana Leads finished'));
  assert.deepEqual(summaries, [
    {
      msg: 'Pana Leads finished "Work email" on 3 people: 1 Verified, 1 Risky, 1 Not found. It cost $0.003.',
      spawn_session: true,
    },
  ]);
  const { balance, spent, reserved, left } = await query('treg_status');
  assert.deepEqual([balance, spent, reserved, left], [24.997, 0.003, 0, 0.097]);
  console.log(
    'Keyboard flow passed. Three Probable → Verified, Risky, Not found. Simulated $0.003 of $0.015. One summary.',
  );
  const peopleRows = await query('list_rows', { table_id: people });
  const first = peopleRows.items[0].id;
  const auditViews = async () => {
    for (const [width, height] of layouts)
      for (const theme of palette) {
        const state = (name, save = true) => screen(name + '-' + width + '-' + theme, save);
        await page.setViewportSize({ width, height });
        await goto({}, theme);
        await button('Treg').waitFor();
        await state('tables');
        await enter('Treg');
        await text('$0.097');
        await state('treg');
        await enter('Disconnect');
        await page.getByRole('alertdialog').waitFor();
        assert.equal(
          await page.evaluate(() => document.activeElement.textContent.trim()),
          'Cancel',
        );
        await state('disconnect', false);
        await press('Escape');
        await goto({ table: companies }, theme);
        await button('View people').waitFor();
        await state('companies');
        await page.locator('#columns').click();
        await button('Edit Technology leaders').click();
        await label('Job titles').waitFor();
        await state('column');
        await goto({ table: people }, theme);
        await text('Verified');
        await state('people');
        await page.locator('#history').click();
        await page.getByRole('list', { name: 'Run history' }).waitFor();
        await state('history', width === 375);
        await button('Open Sam Example').click();
        await text('valid@atlas.example');
        await state('row');
        await goto({ table: people, email_status: 'missing' }, theme);
        await text('Not found');
        assert.equal(await button('Open Sam Example').count(), 0);
        await state('filter', false);
        await button('Clear filters').click();
        await text('Verified');
        await button('Filters and sort').click();
        await button('Add filter').click();
        await label('Column 1').selectOption({ label: 'Work email' });
        await label('Condition 1').selectOption('email_status_is');
        await label('Value 1').selectOption('probable');
        await state('filter-options', false);
        await button('Apply filters and sort').click();
        await text('No matching rows');
        await state('no-results', false);
        await goto({}, theme);
        await button('New table').click();
        await label('Find companies').check();
        await label('Companies to find').fill('Hospital software in Texas');
        const switchField = page.getByRole('switch');
        await page.getByText(/· Off/).first().waitFor();
        await switchField.check();
        await page.getByText(/· On/).first().waitFor();
        await state('search', width === 375);
        console.log('Layout checks', width, theme);
      }
  };
  if (!process.env.QUICK) {
    await auditViews();
    // Feed the same last-known balance back with a simulated network outage.
    // All pause causes below use real handler and worker state.
    nextStatus({ problem: 'unreachable' });
    await page.setViewportSize({ width: 320, height: 710 });
    await goto({ treg: 1 }, 'dark');
    await button('Try again').waitFor();
    await screen('unreachable-320-dark', true);
    await enter('Try again');
    await button('Try again').waitFor({ state: 'hidden' });
    await page.waitForLoadState('networkidle');
    const column_id = (await query('get_table', { id: people })).columns.find(
      (c) => c.type === 'work_email',
    ).id;
    const standard = {
      monthly_budget: 0.1,
      max_per_run: 0.05,
      max_per_check: 0.005,
      max_per_lookup: 0.03,
    };
    for (const [token, reason] of [
      ['mock-token', 'token'],
      ['mock-balance', 'balance'],
      ['mock-error', 'treg'],
      ['mock', 'budget'],
    ]) {
      await event('treg_connected', { token });
      await event('treg_limits_set', standard);
      const { run_id } = await event('run_started', {
        column_id,
        scope: 'all',
        row_ids: (
          await query('run_preview', { column_id, scope: 'all', row_ids: '[]', redo: true })
        ).reviewed_rows,
        redo: true,
        expected_rows: 3,
        expected_cost: 0.045,
      });
      if (reason === 'budget')
        await event('treg_limits_set', { ...standard, monthly_budget: 0.04, max_per_run: 0.04 });
      const queue = await claim(people);
      await queue(addresses, false);
      await until(async () => (await latest()).paused_reason === reason, 'pause for ' + reason);
      for (const [width, height] of layouts)
        for (const theme of palette) {
          await page.setViewportSize({ width, height });
          await goto({ table: people }, theme);
          await button('Resume').waitFor();
          await button('Stop').waitFor();
          await screen(
            'pause-' + reason + '-' + width + '-' + theme,
            width === 320 && theme === 'dark',
          );
          if (reason === 'treg') {
            await enter('Resume');
            const review = page.getByRole('alertdialog');
            const detail = await review.innerText();
            assert.match(detail, /No new Pana research/);
            assert.match(detail, /budget is left/);
            assert.match(detail, /only candidate emails/);
            await screen('resume-review-' + width + '-' + theme, width === 320 && theme === 'dark');
            await press('Escape');
            await review.waitFor({ state: 'hidden' });
            const opener = button('Resume');
            assert.equal(
              await opener.evaluate((el) => el === document.activeElement),
              true,
              'Escape should restore Resume focus',
            );
            await press('Enter');
            await review.waitFor();
            await enter('Cancel');
            await review.waitFor({ state: 'hidden' });
            assert.equal(
              await opener.evaluate((el) => el === document.activeElement),
              true,
              'Cancel should restore Resume focus',
            );
            assert.equal((await latest()).state, 'paused');
          }
        }
      await event('run_stopped', { id: run_id });
    }
    console.log('All four pauses across six layouts. No extra completion message.');
    assert.equal(notifications.filter((n) => n.msg.startsWith('Pana Leads finished')).length, 1);
  }
  assert.equal((await query('get_row', { id: first })).row.company.name, 'Atlas Health');
  await event('treg_disconnected');
  await page.setViewportSize({ width: 320, height: 710 });
  await goto({ treg: 1 });
  await label('Token').waitFor();
  await screen('disconnected-320-light', true);
  await event('table_removed', { id: people });
  await event('table_removed', { id: companies });
  if (audits) console.log(audits + ' accessibility scans');
  assert.deepEqual([...failures], []);
});
