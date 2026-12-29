import { HandlerError, type Api, type ExportScope, type LeadTable } from './api';

function line(fields: string[]) {
  return (
    fields
      .map((value) => (/[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value))
      .join(',') + '\r\n'
  );
}

export async function prepareCsv(
  api: Api,
  table: LeadTable,
  scope: ExportScope,
  progress: (complete: number, total: number) => void,
  signal: AbortSignal,
) {
  const parts: BlobPart[] = [];
  let count = 0;
  let expected = '';
  for (;;) {
    signal.throwIfAborted();
    const { rows, columns, exported, left_out, next, revision } = await api.exportTable({
      table_id: String(table.id),
      scope,
      offset: String(count),
    });
    signal.throwIfAborted();
    const snapshot = JSON.stringify([columns, exported, left_out, revision]);
    if (!expected) {
      expected = snapshot;
      parts.push(line(columns));
    } else if (snapshot !== expected) {
      throw new HandlerError('The table changed during export. No file was created.');
    }
    count += rows.length;
    if (
      !columns.length ||
      !Number.isInteger(exported) ||
      exported < 0 ||
      !Number.isInteger(left_out) ||
      left_out < 0 ||
      rows.some((row) => row.length !== columns.length) ||
      (next === undefined
        ? count !== exported
        : !revision || !rows.length || next !== count || count >= exported)
    ) {
      throw new HandlerError('The export was incomplete. No file was created.');
    }
    parts.push(new Blob([rows.map(line).join('')]));
    progress(count, exported);
    if (next === undefined) {
      const name =
        table.name.replace(/[\\/:*?"<>|]/g, '-').slice(0, 90) +
        (scope === 'approved' ? '-approved' : '') +
        '.csv';
      return { file: new File(parts, name, { type: 'text/csv' }), exported, left_out };
    }
  }
}
