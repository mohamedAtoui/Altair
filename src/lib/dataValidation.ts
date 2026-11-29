import type { DataRow } from '../types/index';

export const MAX_FILE_BYTES = 2 * 1024 * 1024;
export const MAX_ROWS = 2000;
export const MAX_COLUMNS = 1024;

export function validateFileSize(size: number): void {
  if (size > MAX_FILE_BYTES) throw new Error('File exceeds 2 MiB. Use a smaller sample.');
}

export function validateRows(rows: unknown): asserts rows is DataRow[] {
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('Dataset has no rows.');
  if (rows.length > MAX_ROWS) throw new Error('Dataset exceeds 2,000 rows. Use a smaller sample.');
  const columns = Object.keys(rows[0] ?? {});
  if (!columns.length || columns.length > MAX_COLUMNS || columns.some(name => !name.trim())) {
    throw new Error('Dataset requires named columns (maximum 1,024).');
  }
  const expected = new Set(columns);
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)
      || Object.keys(row).length !== expected.size || Object.keys(row).some(key => !expected.has(key))) {
      throw new Error('Rows must have the same columns.');
    }
    for (const value of Object.values(row)) {
      if (value !== null && !['string', 'number', 'boolean'].includes(typeof value)) {
        throw new Error('Cells must be scalar values.');
      }
      if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Numeric cells must be finite.');
    }
  }
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
