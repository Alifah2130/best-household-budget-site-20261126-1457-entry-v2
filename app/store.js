// Household budget store: state, persistence and the pure math the views use.
// Pure functions are exported so the node:test suite can exercise them without
// a browser. Anything touching localStorage is guarded for non-browser runs.
import { seed as seedData } from './data.js';

const STORAGE_KEY = 'marlowe-budget-v1';
let idCounter = 1000;

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function createStore(seed) {
  const data = seed ?? seedData();
  return structuredClone(data);
}

export function loadState() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the in-memory state still works.
  }
}

export function resetState() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  return createStore();
}

function monthOf(store, monthKey) {
  const m = store.months[monthKey];
  if (!m) throw new Error(`unknown month ${monthKey}`);
  return m;
}

export function monthTotals(store, monthKey) {
  const m = monthOf(store, monthKey);
  const byCategory = {};
  let spent = 0;
  let income = 0;
  for (const t of m.transactions) {
    if (t.type === 'income') {
      income = round2(income + t.amount);
    } else {
      spent = round2(spent + t.amount);
      byCategory[t.category] = round2((byCategory[t.category] ?? 0) + t.amount);
    }
  }
  return { income, spent, left: round2(income - spent), byCategory };
}

export function budgetStatus(store, monthKey, category) {
  const m = monthOf(store, monthKey);
  const budget = m.budgets[category] ?? 0;
  const spent = monthTotals(store, monthKey).byCategory[category] ?? 0;
  const remaining = round2(budget - spent);
  return {
    category,
    budget,
    spent,
    remaining,
    pct: budget > 0 ? Math.round((spent / budget) * 100) : 0,
    over: budget > 0 && spent > budget,
    unbudgeted: budget === 0,
  };
}

export function filterTransactions(store, monthKey, opts = {}) {
  const m = monthOf(store, monthKey);
  const query = (opts.query ?? '').trim().toLowerCase();
  const list = m.transactions.filter((t) => {
    if (opts.category && t.category !== opts.category) return false;
    if (opts.type && t.type !== opts.type) return false;
    if (query && !t.description.toLowerCase().includes(query) && !t.category.toLowerCase().includes(query)) return false;
    return true;
  });
  return list.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

function checkAmount(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw new Error('amount must be a positive number');
  }
}

export function addTransaction(store, monthKey, input) {
  checkAmount(input.amount);
  if (input.type !== 'income' && input.type !== 'expense') throw new Error('type must be income or expense');
  if (!input.date || !input.description) throw new Error('date and description are required');
  const m = monthOf(store, monthKey);
  const tx = {
    id: `tx-${Date.now()}-${idCounter++}`,
    date: input.date,
    description: input.description.trim(),
    category: input.category || 'Other',
    amount: round2(input.amount),
    type: input.type,
  };
  m.transactions.push(tx);
  return tx;
}

export function updateTransaction(store, monthKey, id, patch) {
  const m = monthOf(store, monthKey);
  const tx = m.transactions.find((t) => t.id === id);
  if (!tx) throw new Error(`transaction ${id} not found`);
  if (patch.amount !== undefined) {
    checkAmount(patch.amount);
    tx.amount = round2(patch.amount);
  }
  if (patch.description !== undefined) tx.description = patch.description.trim();
  if (patch.date !== undefined) tx.date = patch.date;
  if (patch.category !== undefined) tx.category = patch.category;
  if (patch.type !== undefined) tx.type = patch.type;
  return tx;
}

export function deleteTransaction(store, monthKey, id) {
  const m = monthOf(store, monthKey);
  const at = m.transactions.findIndex((t) => t.id === id);
  if (at === -1) throw new Error(`transaction ${id} not found`);
  m.transactions.splice(at, 1);
}

export function setBudget(store, monthKey, category, amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    throw new Error('budget must be zero or a positive number');
  }
  monthOf(store, monthKey).budgets[category] = round2(amount);
}

export function addContribution(store, goalId, amount) {
  checkAmount(amount);
  const goal = store.goals.find((g) => g.id === goalId);
  if (!goal) throw new Error(`goal ${goalId} not found`);
  goal.saved = round2(Math.min(goal.target, goal.saved + amount));
  return goal;
}

export function monthlySeries(store) {
  const out = store.history.map((h) => ({ month: h.month, income: h.income, spent: h.spent }));
  for (const key of Object.keys(store.months).sort()) {
    if (out.some((h) => h.month === key)) continue;
    const t = monthTotals(store, key);
    out.push({ month: key, income: t.income, spent: t.spent });
  }
  return out.sort((a, b) => (a.month < b.month ? -1 : 1)).slice(-6);
}

export function money(n) {
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 === 0 ? 0 : 2 });
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}
