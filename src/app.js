/* Browser UI for the Expense Tracker. Uses window.ExpenseLib from expenses.js */
(function () {
  const lib = window.ExpenseLib;
  const STORAGE_KEY = 'expense-tracker-data';
  let expenses = [];

  const form = document.getElementById('expense-form');
  const errorBox = document.getElementById('error');
  const listEl = document.getElementById('expense-list');
  const totalEl = document.getElementById('total');
  const highestEl = document.getElementById('highest');
  const summaryEl = document.getElementById('summary');
  const filterEl = document.getElementById('filter');
  const categoryEl = document.getElementById('category');

  function load() {
    try {
      expenses = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      expenses = [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  }

  function render() {
    const visible = lib.filterByCategory(expenses, filterEl.value);
    listEl.innerHTML = '';
    visible.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = `${item.date} - ${item.title} (${item.category}): ${lib.formatCurrency(item.amount)}`;
      listEl.appendChild(li);
    });
    totalEl.textContent = lib.formatCurrency(lib.calculateTotal(visible));
    const top = lib.getHighestExpense(visible);
    highestEl.textContent = top ? `${top.title} - ${lib.formatCurrency(top.amount)}` : 'No expenses yet';
    summaryEl.innerHTML = '';
    Object.entries(lib.getCategorySummary(visible)).forEach(([cat, sum]) => {
      const li = document.createElement('li');
      li.textContent = `${cat}: ${lib.formatCurrency(sum)}`;
      summaryEl.appendChild(li);
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const expense = {
      title: data.get('title'),
      amount: Number(data.get('amount')),
      category: data.get('category'),
      date: data.get('date')
    };
    try {
      expenses = lib.addExpense(expenses, expense);
      errorBox.textContent = '';
      save();
      form.reset();
      render();
    } catch (err) {
      errorBox.textContent = err.message;
    }
  });

  filterEl.addEventListener('change', render);

  [categoryEl, filterEl].forEach((select) => {
    lib.CATEGORIES.forEach((cat) => select.add(new Option(cat, cat)));
  });
  load();
  render();
})();
