const {
  validateExpense,
  addExpense,
  calculateTotal,
  filterByCategory,
  getCategorySummary,
  formatCurrency,
  getHighestExpense
} = require('../src/expenses');

const sample = [
  { id: 1, title: 'Lunch', amount: 450.5, category: 'Food', date: '2026-12-01' },
  { id: 2, title: 'Bus fare', amount: 120, category: 'Transport', date: '2026-12-02' },
  { id: 3, title: 'Dinner', amount: 800, category: 'Food', date: '2026-12-03' }
];

describe('validateExpense', () => {
  test('accepts a valid expense (normal case)', () => {
    const result = validateExpense({ title: 'Tea', amount: 50, category: 'Food', date: '2026-12-05' });
    expect(result).toEqual({ valid: true, errors: [] });
  });

  test('rejects empty title and zero amount (edge cases)', () => {
    const result = validateExpense({ title: '   ', amount: 0, category: 'Food', date: '2026-12-05' });
    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(2);
  });

  test.each([null, undefined, 'text', 42])('rejects non-object input: %p (invalid case)', (input) => {
    expect(validateExpense(input).valid).toBe(false);
  });

  test('rejects unknown category, NaN amount and bad date (invalid cases)', () => {
    const result = validateExpense({ title: 'X', amount: NaN, category: 'Games', date: 'not-a-date' });
    expect(result.errors).toEqual([
      'Amount must be a number greater than 0.',
      'Category is not valid.',
      'Date is not valid.'
    ]);
  });
});

describe('addExpense', () => {
  test('adds an expense with a new id and does not mutate the original list', () => {
    const result = addExpense(sample, { title: ' Books ', amount: 999, category: 'Education', date: '2026-12-06' });
    expect(result).toHaveLength(4);
    expect(result[3]).toMatchObject({ id: 4, title: 'Books' });
    expect(sample).toHaveLength(3);
  });

  test('starts ids at 1 for an empty list (edge case)', () => {
    const result = addExpense([], { title: 'Pen', amount: 20, category: 'Education', date: '2026-12-06' });
    expect(result[0].id).toBe(1);
  });

  test('throws for an invalid expense (invalid case)', () => {
    expect(() => addExpense(sample, { title: '', amount: -5, category: 'Food', date: '2026-12-06' })).toThrow(
      'Title is required.'
    );
  });
});

describe('calculateTotal', () => {
  test('sums all amounts (normal case)', () => {
    expect(calculateTotal(sample)).toBe(1370.5);
  });

  test('returns 0 for an empty list (edge case)', () => {
    expect(calculateTotal([])).toBe(0);
  });

  test('avoids floating point errors (edge case)', () => {
    expect(calculateTotal([{ amount: 0.1 }, { amount: 0.2 }])).toBe(0.3);
  });
});

describe('filterByCategory', () => {
  test('returns only matching category (normal case)', () => {
    expect(filterByCategory(sample, 'Food')).toHaveLength(2);
  });

  test('returns everything for "All" or empty category (edge case)', () => {
    expect(filterByCategory(sample, 'All')).toHaveLength(3);
    expect(filterByCategory(sample, '')).toHaveLength(3);
  });

  test('returns an empty list for an unknown category (invalid case)', () => {
    expect(filterByCategory(sample, 'Games')).toEqual([]);
  });
});

describe('getCategorySummary', () => {
  test('groups totals by category (normal case)', () => {
    expect(getCategorySummary(sample)).toEqual({ Food: 1250.5, Transport: 120 });
  });

  test('returns an empty object for an empty list (edge case)', () => {
    expect(getCategorySummary([])).toEqual({});
  });

  test('throws a TypeError when input is not an array (invalid case)', () => {
    expect(() => getCategorySummary(null)).toThrow(TypeError);
  });
});

describe('formatCurrency', () => {
  test('formats with thousands separator and 2 decimals (normal case)', () => {
    expect(formatCurrency(1500)).toBe('Rs 1,500.00');
  });

  test('formats zero (edge case)', () => {
    expect(formatCurrency(0)).toBe('Rs 0.00');
  });

  test('falls back to Rs 0.00 for invalid input (invalid case)', () => {
    expect(formatCurrency('abc')).toBe('Rs 0.00');
    expect(formatCurrency(NaN)).toBe('Rs 0.00');
  });
});

describe('getHighestExpense', () => {
  test('returns the most expensive item (normal case)', () => {
    expect(getHighestExpense(sample).title).toBe('Dinner');
  });

  test('returns null for an empty list (edge case)', () => {
    expect(getHighestExpense([])).toBeNull();
  });
});
