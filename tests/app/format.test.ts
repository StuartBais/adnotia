// Dates read the same on every phone, whatever its language data (src/app/format.ts).

import { afterEach, describe, expect, it, vi } from 'vitest';
import { longDate } from '../../src/app/format';

afterEach(() => vi.restoreAllMocks());

describe('longDate', () => {
  it('has no comma, even where the phone would write one', () => {
    const real = Intl.DateTimeFormat.prototype.formatToParts;
    vi.spyOn(Intl.DateTimeFormat.prototype, 'formatToParts').mockImplementation(function (
      this: Intl.DateTimeFormat,
      at,
    ) {
      const parts = real.call(this, at);
      const first = parts.findIndex((part) => part.type === 'literal');
      return parts.map((part, index) => (index === first ? { ...part, value: ', ' } : part));
    });
    expect(longDate('2026-11-24')).toBe('Tuesday 24 November');
  });
});
