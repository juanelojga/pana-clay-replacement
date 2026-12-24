// Match the bare hostnames saved by the Python handler.
export function normalizeDomain(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\.$/, '')
    .replace(/^www\./, '');
}
