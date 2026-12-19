/**
 * Expense Tracker - core logic (pure functions, no DOM access).
 * Works both in the browser (window.ExpenseLib) and in Node.js (module.exports) for testing.
 */

const CATEGORIES = ['Food', 'Transport', 'Education', 'Bills', 'Shopping', 'Health', 'Other'];

/**
 * Validates one expense object.
 * @param {{title: string, amount: number, category: string, date: string}} expense
 * @returns {{valid: boolean, errors: string[]}}
 */
function validateExpense(expense) {
  const errors = [];
  if (!expense || typeof expense !== 'object') {
    return { valid: false, errors: ['Expense must be an object.'] };
  }
  if (typeof expense.title !== 'string' || expense.title.trim() === '') {
    errors.push('Title is required.');
  }
  if (typeof expense.amount !== 'number' || !Number.isFinite(expense.amount) || expense.amount <= 0) {
    errors.push('Amount must be a number greater than 0.');
  }
  if (!CATEGORIES.includes(expense.category)) {
    errors.push('Category is not valid.');
  }
  if (typeof expense.date !== 'string' || Number.isNaN(Date.parse(expense.date))) {
    errors.push('Date is not valid.');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Adds a validated expense to a list and returns a NEW list (the input is not mutated).
 * @throws {Error} if the expense is invalid
 */
function addExpense(list, expense) {
  const { valid, errors } = validateExpense(expense);
  if (!valid) {
    throw new Error(errors.join(' '));
  }
  const nextId = list.reduce((max, item) => Math.max(max, item.id), 0) + 1;
  return [...list, { ...expense, title: expense.title.trim(), id: nextId }];
}

/** Returns the sum of all amounts (rounded to 2 decimals to avoid floating point noise). */
function calculateTotal(list) {
  const total = list.reduce((sum, item) => sum + item.amount, 0);
  return Math.round(total * 100) / 100;
}

/** Returns only expenses of the given category. "All" (or empty) returns everything. */
function filterByCategory(list, category) {
  if (!category || category === 'All') {
    return [...list];
  }
  return list.filter((item) => item.category === category);
}

/**
 * Returns total spending per category, e.g. { Food: 1200, Bills: 5000 }.
 * (Refactored version - see report for the original.)
 */
function getCategorySummary(list) {
  if (!Array.isArray(list)) {
    throw new TypeError('Expenses must be an array.');
  }
  return list.reduce((summary, { category, amount }) => {
    summary[category] = Math.round(((summary[category] || 0) + amount) * 100) / 100;
    return summary;
  }, {});
}

/** Formats a number as Pakistani Rupees, e.g. 1500 -> "Rs 1,500.00". */
function formatCurrency(amount) {
  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    return 'Rs 0.00';
  }
  return 'Rs ' + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Returns the most expensive expense, or null for an empty list. */
function getHighestExpense(list) {
  if (list.length === 0) {
    return null;
  }
  return list.reduce((max, item) => (item.amount > max.amount ? item : max));
}

const api = {
  CATEGORIES,
  validateExpense,
  addExpense,
  calculateTotal,
  filterByCategory,
  getCategorySummary,
  formatCurrency,
  getHighestExpense
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
} else {
  window.ExpenseLib = api;
}
