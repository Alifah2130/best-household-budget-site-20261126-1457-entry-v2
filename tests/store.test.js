// Tests for the household budget store (pure logic, node:test, stdlib only).
// RED first: app/store.js does not exist yet, so these fail until it is written.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, monthTotals, budgetStatus, filterTransactions, addTransaction, updateTransaction, deleteTransaction, setBudget, addContribution, monthlySeries } from '../app/store.js';
import { seed } from '../app/data.js';

test('month totals add up income, spending and money left', () => {
  const store = createStore(seed());
  const t = monthTotals(store, '2026-11');
  assert.equal(t.income, 5850);
  assert.ok(t.spent > 4000 && t.spent < 5850);
  assert.equal(t.left, +(5850 - t.spent).toFixed(2));
  assert.equal(t.byCategory['Housing'], 1850);
});

test('budget status flags an over-budget category', () => {
  const store = createStore(seed());
  const s = budgetStatus(store, '2026-11', 'Dining Out');
  assert.equal(s.budget, 260);
  assert.ok(s.spent > 260, 'dining should be over budget in the seed');
  assert.equal(s.over, true);
  assert.ok(s.pct > 100);
});

test('budget status stays inside budget for groceries', () => {
  const store = createStore(seed());
  const s = budgetStatus(store, '2026-11', 'Groceries');
  assert.equal(s.over, false);
  assert.ok(s.remaining > 0);
});

test('filtering finds transactions by text and by category', () => {
  const store = createStore(seed());
  const byText = filterTransactions(store, '2026-11', { query: 'pharmacy' });
  assert.equal(byText.length, 1);
  const byCat = filterTransactions(store, '2026-11', { category: 'Utilities' });
  assert.ok(byCat.length >= 3);
  const income = filterTransactions(store, '2026-11', { type: 'income' });
  assert.equal(income.length, 2);
});

test('add, edit and delete round-trip keeps totals consistent', () => {
  const store = createStore(seed());
  const before = monthTotals(store, '2026-11').spent;
  const tx = addTransaction(store, '2026-11', { date: '2026-11-28', description: 'Test market run', category: 'Groceries', amount: 25.5, type: 'expense' });
  assert.ok(tx.id);
  assert.equal(monthTotals(store, '2026-11').spent, +(before + 25.5).toFixed(2));
  updateTransaction(store, '2026-11', tx.id, { amount: 10 });
  assert.equal(monthTotals(store, '2026-11').spent, +(before + 10).toFixed(2));
  deleteTransaction(store, '2026-11', tx.id);
  assert.equal(monthTotals(store, '2026-11').spent, before);
});

test('setBudget changes the budget and the remaining amount', () => {
  const store = createStore(seed());
  setBudget(store, '2026-11', 'Groceries', 800);
  const s = budgetStatus(store, '2026-11', 'Groceries');
  assert.equal(s.budget, 800);
  assert.equal(s.remaining, +(800 - s.spent).toFixed(2));
});

test('goal contributions raise the saved amount but never pass the target', () => {
  const store = createStore(seed());
  const goal = store.goals[0];
  const before = goal.saved;
  addContribution(store, goal.id, 100);
  assert.equal(goal.saved, before + 100);
  addContribution(store, goal.id, 999999);
  assert.equal(goal.saved, goal.target);
});

test('monthly series covers six months in order', () => {
  const store = createStore(seed());
  const series = monthlySeries(store);
  assert.equal(series.length, 6);
  assert.equal(series[5].month, '2026-11');
  assert.ok(series.every((m) => typeof m.spent === 'number'));
});

test('adding a transaction with a bad amount throws', () => {
  const store = createStore(seed());
  assert.throws(() => addTransaction(store, '2026-11', { date: '2026-11-28', description: 'Bad', category: 'Groceries', amount: 0, type: 'expense' }), /amount/);
  assert.throws(() => addTransaction(store, '2026-11', { date: '2026-11-28', description: 'Bad', category: 'Groceries', amount: -5, type: 'expense' }), /amount/);
});
