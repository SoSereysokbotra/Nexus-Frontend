import { describe, expect, it } from 'vitest';

import {
  formatMoney,
  formatCount,
  formatRatio,
  formatDuration,
  formatDateTime,
  formatDate,
  formatMonth,
  describeMoney,
  NULL_VALUE,
} from './format';

describe('formatMoney', () => {
  it('formats a normal amount', () => {
    expect(formatMoney({ amount: '1234.5', currency: 'USD' })).toBe('$1,234.50');
  });
  it('returns the dash for null', () => {
    expect(formatMoney({ amount: null, currency: 'USD' })).toBe(NULL_VALUE);
  });
  it('returns the dash for undefined', () => {
    expect(formatMoney(undefined)).toBe(NULL_VALUE);
  });
  it('compacts large money', () => {
    expect(formatMoney({ amount: '1200000', currency: 'USD' }, { compact: true })).toBe('$1.2M');
  });
  it('handles zero', () => {
    expect(formatMoney({ amount: '0', currency: 'USD' })).toBe('$0.00');
  });
  it('handles negative', () => {
    expect(formatMoney({ amount: '-5.5', currency: 'USD' })).toBe('-$5.50');
  });
});

describe('formatCount', () => {
  it('groups thousands', () => {
    expect(formatCount(157665)).toBe('157,665');
  });
  it('returns the dash for null and undefined', () => {
    expect(formatCount(null)).toBe(NULL_VALUE);
    expect(formatCount(undefined)).toBe(NULL_VALUE);
  });
  it('keeps zero', () => {
    expect(formatCount(0)).toBe('0');
  });
  it('handles negative', () => {
    expect(formatCount(-3)).toBe('-3');
  });
});

describe('formatRatio', () => {
  it('converts to percent', () => {
    expect(formatRatio(0.6231)).toBe('62.3%');
  });
  it('returns the dash for null', () => {
    expect(formatRatio(null)).toBe(NULL_VALUE);
  });
  it('handles zero', () => {
    expect(formatRatio(0)).toBe('0.0%');
  });
});

describe('formatDuration', () => {
  it('formats seconds', () => {
    expect(formatDuration(252)).toBe('4 min 12 s');
  });
  it('returns the dash for null and negative', () => {
    expect(formatDuration(null)).toBe(NULL_VALUE);
    expect(formatDuration(-1)).toBe(NULL_VALUE);
  });
  it('handles zero', () => {
    expect(formatDuration(0)).toBe('0 s');
  });
});

describe('formatDateTime and formatDate', () => {
  it('formats a timestamp', () => {
    expect(formatDateTime('2026-12-16T02:00:00Z')).toBe('2026-12-16 02:00:00 UTC');
  });
  it('returns the dash for null', () => {
    expect(formatDateTime(null)).toBe(NULL_VALUE);
    expect(formatDate(null)).toBe(NULL_VALUE);
  });
  it('formats a date', () => {
    expect(formatDate('2026-12-16')).toBe('2026-12-16');
  });
});

describe('formatMonth', () => {
  it('truncates to month', () => {
    expect(formatMonth('2026-12-01')).toBe('2026-12');
  });
});

describe('describeMoney', () => {
  it('returns noValue text for null', () => {
    expect(describeMoney({ amount: null, currency: 'USD' })).toBe('No value');
  });
  it('returns formatted for a value', () => {
    expect(describeMoney({ amount: '5.00', currency: 'USD' })).toBe('$5.00');
  });
});
