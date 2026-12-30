// The built app, two synthetic callers and one disposable database. Never uses a live host.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { id, preview, readDownload } from './preview.mjs';

const shots = process.env.PREVIEW_SHOTS;
if (shots) await mkdir(shots, { recursive: true });
const quick = !!process.env.QUICK;
const editor = 'editor@team.example';
const invited = 'alexandria.walker@regional-health-partners.example';
const failures = new Set();
let scans = 0;

await preview(
  async ({ page, root, event, query, asGuest, useCaller, notifications, check }) => {
    const guest = asGuest(editor);
    const button = (name) => page.getByRole('button', { name, exact: typeof name === 'string' });
    const label = (name) => page.getByLabel(name, { exact: true });
    const text = (value) =>
      page
        .getByText(value, { exact: typeof value === 'string' })
        .first()
        .waitFor();
    const heading = (name) => page.getByRole('heading', { name, exact: true }).waitFor();
    const dialog = page.getByRole('alertdialog');
    let sample = 0;
    let theme = 'light';
    let width = 375;
    const goto = (params = {}) =>
      page.goto(root + '?' + new URLSearchParams({ theme, sample: ++sample, ...params }));
    const refresh = () =>
      page.evaluate(
        (trick_id) => window.postMessage({ type: 'mano-trick-data-changed', trick_id }, '*'),
        id,
      );
    const focusIs = async (target) =>
      assert.ok(await target.evaluate((n) => n === document.activeElement), 'Focus on ' + target);
    const audit = async (name, save = true) => {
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
          failures.add(name + ' ' + theme + ' ' + rule + ' ' + target + ' ' + why);
        scans++;
      }
      if (shots && save)
        await page.screenshot({
          path: join(shots, name + '-' + width + '-' + theme + '.png'),
          fullPage: !(await dialog.count()),
          animations: 'disabled',
        });
    };
    // Exercise first load and refresh independently. Force one local 503 at a
    // time and keep the browser on the same screen through recovery.
    const offline = (route) => route.fulfill({ status: 503, json: { error: 'Offline' } });
    async function retryScreen(name, query, open, ready) {
      const resource = '**/_api/queries/' + query + '*';
      const first = Promise.withResolvers();
      await page.route(
        resource,
        async (route) => {
          await first.promise;
          await offline(route);
        },
        { times: 1 },
      );
      try {
        await open();
        await page.getByRole('region', { name: /^Loading / }).waitFor();
        await audit(name + '-loading', name === 'access');
      } finally {
        first.resolve();
      }
      await button('Try again').waitFor();
      await audit(name + '-failure', name === 'access');
      await button('Try again').click();
      await ready();
      await page.route(resource, offline, { times: 1 });
      await refresh();
      await text(/Couldn't refresh/);
      await ready();
      await audit(name + '-refresh', name === 'access');
      await button('Try again').click();
      await button('Try again').waitFor({ state: 'hidden' });
      await ready();
    }
    const row = async (id) => (await query('get_row', { id })).row;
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
    const grant = (table_id, role, email = editor) =>
      event('access_granted', { table_id, email, role });
    await goto();
    await button('Access').click();
    await heading('Access');
    await text('No tables yet');
    await audit('access-no-tables', false);
    await page.getByRole('radio', { name: 'Last visits' }).click();
    await text('No teammate visits yet');
    await audit('empty-visits', false);
    await button('New table').focus();
    await page.keyboard.press('Enter');
    await heading('New table');
    await page.goBack();
    await heading('Access');
    await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'New table');
    await focusIs(button('New table'));

    const table = 'E2E clinics';
    const people = 'E2E clinics people';
    const companies = (await event('table_created', { name: table, kind: 'companies' })).id;
    const find = await column(companies, 'Directors', 'find_people', {
      titles: ['Director'],
      max_people: 1,
    });
    const team = (await query('get_table', { id: companies })).table.people_table_id;
    const email = await column(team, 'Work email', 'work_email');
    const names = ['Ari Flores', 'Jo Lima', 'Sam García', 'Mina Nair', 'Alex Wolfe'];
    for (const [index] of names.entries())
      await event('row_added', {
        table_id: companies,
        values: JSON.stringify({ 1: 'Clinic ' + (index + 1), 2: 'clinic' + index + '.example' }),
      });
    const input = { column_id: find, scope: 'test', row_ids: '{"ids":[]}', redo: false };
    const plan = await query('run_preview', input);
    const { run_id } = await event('run_started', {
      ...input,
      row_ids: plan.reviewed_rows,
      expected_rows: 5,
      expected_cost: 0,
    });
    const { items } = await event('work_claimed', { run_id, limit: 5 });
    const answers = items.map(({ work_id }, i) => ({
      work_id,
      people: [
        {
          name: names[i],
          role: 'Director',
          profile_link: 'https://clinic' + i + '.example/people',
          source: 'https://clinic' + i + '.example/team',
        },
      ],
    }));
    assert.equal(
      (await event('answers_saved', { run_id, answers: JSON.stringify(answers) })).saved,
      5,
    );
    const ids = (await query('list_rows', { table_id: team })).items.map((r) => r.id);
    for (const [i, row_id] of ids.entries()) {
      await event('cell_edited', {
        row_id,
        column_id: email,
        value: 'director@clinic' + i + '.example',
      });
      await event('person_approved', {
        row_id,
        revision: (await row(row_id)).revision,
        accept_risk: true,
      });
    }
    const priorWakes = notifications.length;
    const startColumn = async (name, type) => {
      await button('Add column').click();
      await label('Column name').fill(name);
      await label('Column type').selectOption(type);
    };
    const g = async (name, input, query = false) => {
      const reply = await guest(name, input, query);
      assert.equal(reply.ok, true, reply.error);
      return reply;
    };
    try {
      await goto();
      await button('Access').click();
      await text('No teammates yet');
      await audit('empty-access');
      await label('Table').selectOption(String(team));
      await label('Teammate email').fill('bad');
      await button('Give access').click();
      await text('Enter an email like name@example.com.');
      await focusIs(label('Teammate email'));
      await label('Teammate email').fill(editor);
      await button('Give access').click();
      await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
      await audit('confirm-grant');
      if (!process.env.PREVIEW_BROWSER) {
        await page.keyboard.press('Shift+Tab');
        await focusIs(button('Grant Viewer access'));
        await page.keyboard.press('Tab');
        await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
      }
      await button('Grant Viewer access').click();
      await text("Hasn't opened Pana Leads yet");
      const roleField = label('Role for ' + editor + ' on ' + people);
      await roleField.selectOption('editor');
      await text(/using the owner’s budget/);
      await page.keyboard.press('Escape');
      await dialog.waitFor({ state: 'hidden' });
      assert.equal(await roleField.inputValue(), 'viewer');
      await roleField.selectOption('editor');
      await button('Change to Editor').click();
      await text(/is now an Editor/);
      await page.waitForFunction(() => document.activeElement?.tagName === 'SELECT');
      await focusIs(roleField);
      await roleField.selectOption('viewer');
      await text(/Find people runs/);
      await audit('confirm-downgrade');
      await button('Change to Viewer').click();
      await text(/is now a Viewer/);
      await grant(team, 'viewer', invited);
      await refresh();
      await text(invited);
      await button('Remove ' + editor + ' from ' + people).click();
      await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
      await audit('cancel-removal');
      await page.keyboard.press('Escape');
      assert.equal((await query('list_access')).tables[0].people.length, 2);

      useCaller(guest);
      await goto();
      await text('Viewer');
      assert.equal(await button('Treg').count(), 0);
      assert.equal(await button('Access').count(), 0);
      await goto({ table: companies });
      await text("You don't have access to that table.");
      await heading('Tables');
      assert.equal(await page.getByText(table, { exact: true }).count(), 0);
      await goto({ table: team });
      await heading(people);
      assert.ok(await button('Add row').isDisabled());
      await button('Export').click();
      await page.getByRole('menuitem', { name: 'Approved people' }).click();
      const download = page.getByRole('link', { name: 'Download CSV' });
      await download.waitFor();
      const [viewerHeader, ...viewerCsv] = await readDownload(page, download);
      assert.equal(viewerCsv.length, 5);
      assert.equal(viewerCsv[0][viewerHeader.indexOf('Name')], names[0]);
      assert.equal(
        (await guest('table_renamed', { id: team, name: 'Blocked' })).error,
        'You can view this table but not change it. Ask the owner for Editor access.',
      );
      await grant(team, 'editor');
      await refresh();
      await text('Editor');
      assert.equal(await download.count(), 0);
      await startColumn('Email domain', 'formula');
      await label('Formula').fill('DOMAIN({Work email})');
      await text('clinic0.example');
      await button('Save column').click();
      await heading(people);
      await startColumn('First message', 'message_draft');
      await label('Instructions').fill(
        'Greet the director by name in Spanish. Ask for a short meeting.',
      );
      await label('Maximum words').fill('60');
      await label('Only run if').selectOption('approved');
      await button('Test on 5 rows').click();
      await focusIs(dialog.getByRole('button', { name: 'Cancel' }));
      await audit('free-test');
      await button('Run 5 people').click();
      await heading('Test answers');
      assert.equal((await query('pending_work')).items.length, 0);
      const pending = (await g('pending_work', {}, true)).items;
      assert.equal(pending.length, 1);
      const draftRun = pending[0].run_id;
      const jobs = (await g('work_claimed', { run_id: draftRun, limit: 5 })).items;
      assert.equal(jobs.length, 5);
      const greetings = jobs.map(({ work_id, facts }) => {
        assert.ok(facts.every((f) => f.column !== 'Email domain' && !f.source.includes('private')));
        const person = facts.find((f) => f.column === 'Name');
        return {
          work_id,
          value: 'Hola, ' + person.value + '. ¿Podemos hablar esta semana?',
          facts_used: [person.id],
        };
      });
      assert.equal(
        (await g('answers_saved', { run_id: draftRun, answers: JSON.stringify(greetings) })).saved,
        5,
      );
      assert.equal(notifications.length, priorWakes);
      await refresh();
      await text(greetings[0].value);
      const samples = page.getByRole('list', { name: 'Test answers' });
      assert.equal(await samples.getByRole('list', { name: 'Facts used' }).count(), 5);
      assert.equal(await samples.getByRole('link').count(), 5);
      await audit('draft-results');
      await button('Save').click();
      await heading(people);
      const result = await g('export_table', { table_id: team, scope: 'all', offset: 0 }, true);
      assert.equal(result.rows.length, 5);
      assert.equal(result.rows[0][result.columns.indexOf('Email domain')], 'clinic0.example');
      assert.equal(result.rows[0][result.columns.indexOf('First message')], greetings[0].value);
      assert.equal((await row(ids[0])).approval, 'pending');
      console.log(
        'Viewer export, private links, live role change, formula, five grounded drafts and CSV passed.',
      );
      for (width of quick ? [375] : [320, 375, 1120]) {
        for (theme of quick ? ['light'] : ['light', 'dark']) {
          await page.setViewportSize({ width, height: width === 320 ? 690 : 850 });
          useCaller();
          await retryScreen(
            'home',
            'list_tables',
            () => goto(),
            () => heading('Tables'),
          );
          await audit('home');
          await retryScreen(
            'access',
            'list_access',
            () => button('Access').click(),
            () => text(invited),
          );
          await audit('access');
          await page.getByRole('radio', { name: 'Tables' }).focus();
          await page.keyboard.press('ArrowRight');
          await text('Can write');
          await audit('visits');
          await goto();
          await heading('Tables');
          await retryScreen(
            'settings',
            'treg_status',
            () => button('Treg').click(),
            () => heading('Treg'),
          );
          await audit('settings', false);
          await goto();
          await heading('Tables');
          await retryScreen(
            'contacts',
            'list_do_not_contact',
            () => button('Do not contact').click(),
            () => text('No entries yet'),
          );
          await audit('contacts', false);
          await goto();
          await heading('Tables');
          await retryScreen(
            'new',
            'list_tables',
            () => button('New table').click(),
            () => heading('New table'),
          );
          await audit('new', false);
          await label('Find companies').check();
          await label('Companies to find').fill('Private hospitals in Mexico');
          await audit('search', false);

          useCaller(asGuest('newcomer@team.example'));
          await goto();
          await text(
            'No tables are shared with you yet. Ask the owner to share one, or make your own.',
          );
          assert.ok(await button('New table').isEnabled());
          await audit('teammate-empty');
          useCaller(guest);
          await retryScreen(
            'editor',
            'get_table',
            () => goto({ table: team }),
            () => heading(people),
          );
          await audit('editor');
          await page.locator('#history').click();
          await text('Worker · ' + editor);
          await audit('worker');
          await page.locator('#history').click();
          await retryScreen(
            'add',
            'get_table',
            () => button('Add row').click(),
            () => heading('Add row'),
          );
          await audit('add', false);
          await goto({ table: team });
          await heading(people);
          await retryScreen(
            'import',
            'get_table',
            () => button('Import').click(),
            () => heading('Import into ' + people),
          );
          await label('Paste rows').check();
          await label('Rows with headings').fill('Name,Role\nFrances Jones,Director');
          await audit('import', false);
          await goto({ table: team });
          await button('Run').click();
          await page.getByRole('region', { name: 'Run research' }).waitFor();
          await audit('run', false);
          await page.locator('#columns').click();
          await page.getByRole('list', { name: 'Columns' }).waitFor();
          await audit('columns', false);
          await retryScreen(
            'brief',
            'list_runs',
            () => button('Edit First message').click(),
            () => heading('Edit column'),
          );
          await text('Test answers');
          await audit('brief');
          await goto({ table: team });
          await startColumn('Greeting', 'formula');
          await label('Formula').fill('DOMAIN({Unknown})');
          await text('Unknown column {Unknown}.');
          await audit('formula-error');
          await label('Formula').fill('JOIN("Hola, ", {Name}, " · ", {Email domain})');
          await text('Hola, Ari Flores · clinic0.example');
          await audit('formula');
          await page.route('**/_api/queries/formula_preview*', offline, { times: 1 });
          await refresh();
          await text(/Showing earlier results/);
          await text('Hola, Ari Flores · clinic0.example');
          await audit('formula-refresh', false);
          await button('Try again').click();
          await button('Try again').waitFor({ state: 'hidden' });
          await text('Hola, Ari Flores · clinic0.example');
          await retryScreen(
            'message',
            'get_row',
            () => goto({ row: ids[0] }),
            () => text('Pending again because the message changed. Review it before approving.'),
          );
          const panel = page.getByRole('region', { name: 'Review Ari Flores' });
          assert.equal(
            await panel.getByRole('link').getAttribute('href'),
            'https://clinic0.example/team',
          );
          await audit('message');
          await button('Edit First message').click();
          await label('First message').fill('Hola, Ari.');
          assert.ok(await button('Approve').isDisabled());
          await audit('message-edit', false);
          useCaller(asGuest(editor, 'read'));
          await goto({ table: team });
          await text('You can view this table');
          for (const n of ['Run', 'Add column', 'Import', 'Add row'])
            assert.ok(await button(n).isDisabled());
          assert.ok(await button('Export').isEnabled());
          await audit('viewer');
          await goto({ row: ids[0] });
          await text('You can view this table');
          for (const n of ['Approve', 'Reject', 'Edit First message', 'Delete person'])
            assert.ok(await button(n).isDisabled());
          await audit('viewer-row', false);
          console.log('Checked', width, theme);
        }
      }
      useCaller(guest);
      await goto({ row: ids[0] });
      await button('Edit First message').click();
      const edited = 'Hola, Ari.\n¿Tienes un momento para hablar de "Clínica"?';
      await label('First message').fill(edited);
      await Promise.all([
        page.waitForResponse((r) => r.url().includes('queries/list_rows')),
        refresh(),
      ]);
      assert.equal(await label('First message').inputValue(), edited);
      await button('Save value').click();
      await text(edited);
      await button('Approve').click();
      await button('Approve anyway').click();
      await text('Approved Ari Flores.');
      await g('do_not_contact_added', {
        entries: '["director@clinic1.example"]',
        reason: 'Synthetic block',
      });
      await goto({ table: team });
      await heading(people);
      for (const [scope, expected] of [
        ['Approved people', 1],
        ['Full table', 4],
      ]) {
        await button('Export').click();
        await page.getByRole('menuitem', { name: scope }).click();
        const [header, ...rows] = await readDownload(page, download);
        assert.equal(rows.length, expected);
        assert.equal(rows[0][header.indexOf('Decided by')], editor);
        assert.equal(rows[0][header.indexOf('Email domain')], 'clinic0.example');
        assert.equal(rows[0][header.indexOf('First message')].replaceAll('\r\n', '\n'), edited);
        assert.ok(rows.every((r) => r[header.indexOf('Name')] !== names[1]));
      }
      await goto({ row: ids[0] });
      await button('Edit First message').click();
      await label('First message').fill('Buenos días, Ari.');
      await button('Save value').click();
      await text('Pending again because the message changed. Review it before approving.');
      assert.equal(
        (await guest('export_table', { table_id: team, scope: 'approved', offset: 0 }, true)).error,
        'Nobody in this table is approved yet.',
      );
      await event('access_removed', { table_id: team, email: editor });
      await refresh();
      await heading('Tables');
      await text("You don't have access to that table.");
      assert.equal(await page.getByText('Ari Flores', { exact: true }).count(), 0);
      await audit('revoked');
      console.log('Draft refresh, approval, reset and revocation passed.');
      console.log(scans + ' accessibility scans.');
      assert.deepEqual([...failures], []);
    } catch (error) {
      console.error((await page.locator('body').innerText()).slice(0, 1400));
      throw error;
    } finally {
      useCaller();
      for (const entry of (await query('list_do_not_contact')).items)
        if (entry.value === 'director@clinic1.example')
          await event('do_not_contact_removed', { id: entry.id });
      await event('table_removed', { id: team });
      await event('table_removed', { id: companies });
    }
  },
  { minConnections: 0 },
);
