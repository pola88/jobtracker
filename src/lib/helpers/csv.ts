type CsvValue = string | number | null | undefined;

/** Spreadsheets run text that starts like this as a formula. */
const FORMULA_START = /^[=+\-@\t\r]/;

const toCell = (value: CsvValue): string => {
  if (typeof value === 'number') return String(value);

  const text = value ?? '';
  const safeText = FORMULA_START.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll('"', '""')}"`;
};

export const buildCsv = (rows: CsvValue[][]): string =>
  rows.map((row) => row.map(toCell).join(',')).join('\r\n');
