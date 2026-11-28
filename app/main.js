// App wiring: router, state loading, and the event handlers that make every
// control work. Views are pure HTML strings from views.js; this file owns
// state changes and re-rendering.
import { createStore, loadState, saveState, resetState, addTransaction, updateTransaction, deleteTransaction, setBudget, addContribution, monthLabel } from './store.js';
import { renderDashboard, renderTransactions, renderBudgets, renderGoals, renderReports } from './views.js';

const MONTHS = ['2026-10', '2026-11'];
let state = loadState() ?? createStore();
let monthKey = '2026-11';
let txFilter = { query: '', category: '', type: '' };

const viewEl = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');

function persist() {
  saveState(state);
}

function route() {
  const hash = location.hash || '#/';
  const path = hash.replace(/^#\/?/, '').split('/')[0];
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#/${path}` || (path === '' && a.getAttribute('href') === '#/')));
  if (path === 'transactions') viewEl.innerHTML = renderTransactions(state, monthKey, txFilter);
  else if (path === 'budgets') viewEl.innerHTML = renderBudgets(state, monthKey);
  else if (path === 'goals') viewEl.innerHTML = renderGoals(state);
  else if (path === 'reports') viewEl.innerHTML = renderReports(state, monthKey);
  else viewEl.innerHTML = renderDashboard(state, monthKey);
  window.scrollTo(0, 0);
}

function rerender() {
  route();
}

monthSelect.addEventListener('change', () => {
  monthKey = monthSelect.value;
  rerender();
});

document.getElementById('resetData').addEventListener('click', () => {
  if (window.confirm('Reset everything back to the sample household data? Your changes will be lost.')) {
    state = resetState();
    monthKey = '2026-11';
    monthSelect.value = monthKey;
    rerender();
  }
});

viewEl.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'q') {
    txFilter.query = el.value;
    const pos = el.selectionStart;
    rerender();
    const q = document.getElementById('q');
    if (q) { q.focus(); q.setSelectionRange(pos, pos); }
  }
  if (el.id === 'fCat') { txFilter.category = el.value; rerender(); }
  if (el.id === 'fType') { txFilter.type = el.value; rerender(); }
  if (el.dataset.budget) {
    const amount = Number(el.value);
    if (Number.isFinite(amount) && amount >= 0) {
      setBudget(state, monthKey, el.dataset.budget, amount);
      persist();
      const pos = el.selectionStart;
      rerender();
      const again = document.querySelector(`[data-budget="${CSS.escape(el.dataset.budget)}"]`);
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    }
  }
});

viewEl.addEventListener('click', (e) => {
  const editBtn = e.target.closest('[data-edit]');
  if (editBtn) {
    const tx = state.months[monthKey].transactions.find((t) => t.id === editBtn.dataset.edit);
    if (!tx) return;
    const box = document.getElementById('addBox');
    if (box) box.open = true;
    const form = document.getElementById('txForm');
    if (!form) return;
    form.dataset.editId = tx.id;
    form.date.value = tx.date;
    form.description.value = tx.description;
    form.category.value = tx.category;
    form.amount.value = tx.amount;
    form.type.value = tx.type;
    document.getElementById('cancelEdit').hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  const delBtn = e.target.closest('[data-del]');
  if (delBtn) {
    const tx = state.months[monthKey].transactions.find((t) => t.id === delBtn.dataset.del);
    if (tx && window.confirm(`Delete "${tx.description}" (${tx.amount})?`)) {
      deleteTransaction(state, monthKey, tx.id);
      persist();
      rerender();
    }
    return;
  }
  if (e.target.id === 'cancelEdit') {
    const form = document.getElementById('txForm');
    form.dataset.editId = '';
    form.reset();
    e.target.hidden = true;
  }
});

viewEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target;
  if (form.id === 'txForm') {
    const data = {
      date: form.date.value,
      description: form.description.value,
      category: form.category.value,
      amount: Number(form.amount.value),
      type: form.type.value,
    };
    try {
      if (form.dataset.editId) updateTransaction(state, monthKey, form.dataset.editId, data);
      else addTransaction(state, monthKey, data);
    } catch (err) {
      window.alert(err.message);
      return;
    }
    form.dataset.editId = '';
    form.reset();
    document.getElementById('cancelEdit').hidden = true;
    persist();
    rerender();
    return;
  }
  if (form.id === 'goalForm') {
    const name = form.name.value.trim();
    const target = Number(form.target.value);
    if (!name || !Number.isFinite(target) || target <= 0) { window.alert('Give the goal a name and a target above zero.'); return; }
    state.goals.push({ id: `goal-${Date.now()}`, name, target, saved: 0, note: 'Started this month.' });
    persist();
    rerender();
    return;
  }
  if (form.classList.contains('contrib')) {
    const amount = Number(form.amount.value);
    try {
      addContribution(state, form.dataset.goal, amount);
    } catch (err) {
      window.alert(err.message);
      return;
    }
    persist();
    rerender();
  }
});

monthSelect.value = monthKey;
document.getElementById('householdName').textContent = state.household;
document.getElementById('monthName').textContent = monthLabel(monthKey);
window.addEventListener('hashchange', route);
route();
