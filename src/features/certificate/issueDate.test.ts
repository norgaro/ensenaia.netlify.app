// Fecha en palabras en español de Argentina (HU-10-CA2).
import { describe, expect, it } from 'vitest';
import { formatIssueDate } from './issueDate.ts';

describe('formatIssueDate', () => {
  it('escribe la fecha en palabras', () => {
    expect(formatIssueDate(new Date(2026, 10, 20, 12))).toBe('20 de noviembre de 2026');
    expect(formatIssueDate(new Date(2027, 0, 5, 9))).toBe('5 de enero de 2027');
  });

  it('acepta la fecha ISO guardada en el progreso', () => {
    expect(formatIssueDate(new Date(2026, 2, 1, 15).toISOString())).toBe('1 de marzo de 2026');
  });
});
