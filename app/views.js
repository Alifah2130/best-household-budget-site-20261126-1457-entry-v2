// View renderers — each returns an HTML string for one hash route.
// All money goes through money(); all user text goes through esc().
import { monthTotals, budgetStatus, filterTransactions, monthlySeries, money, monthLabel } from './store.js';
import { donutSVG, ringSVG, barsSVG, CATEGORY_COLORS } from './charts.js';
import { CATEGORIES } from './data.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function budgetBar(status) {
  const pct = Math.min(100, status.pct);
  const cls = status.over ? 'over' : '';
  return `<div class="bar" role="img" aria-label="${esc(status.category)} ${status.pct}% of budget used">
    <div class="bar-fill ${cls}" style="width:${pct}%"></div>
  </div>`;
}

export function renderDashboard(store, monthKey) {
  const t = monthTotals(store, monthKey);
  const leftPct = t.income > 0 ? Math.round((t.left / t.income) * 100) : 0;
  const segments = Object.entries(t.byCategory)
    .map(([label, value]) => ({ label, value, color: CATEGORY_COLORS[label] ?? '#9A8F7A' }))
    .sort((a, b) => b.value - a.value);
  const top = segments.slice(0, 5);
  const statuses = CATEGORIES.map((c) => budgetStatus(store, monthKey, c));
  const over = statuses.filter((s) => s.over);
  const recent = filterTransactions(store, monthKey, {}).slice(0, 6);
  const goals = store.goals.slice(0, 3);
  const savedRate = t.income > 0 ? Math.round((t.left / t.income) * 100) : 0;

  return `
  <section class="hero">
    <div class="hero-left">
      <p class="kicker">${esc(monthLabel(monthKey))}</p>
      <h1>Money left this month</h1>
      <p class="big-money">${money(t.left)}</p>
      <p class="hero-sub">of ${money(t.income)} coming in · ${savedRate}% kept aside so far</p>
      <p class="hero-actions"><a class="btn" href="#/transactions">Add a transaction</a> <a class="btn ghost" href="#/reports">See the reports</a></p>
      ${over.length ? `<p class="warn">Over budget: ${over.map((s) => `${esc(s.category)} (${money(s.spent)} of ${money(s.budget)})`).join(', ')}.</p>` : `<p class="ok-note">Every category is inside its budget this month.</p>`}
    </div>
    <div class="hero-ring">${ringSVG(leftPct)}<div class="ring-center"><span class="ring-num">${leftPct}%</span><span class="ring-cap">of income left</span></div></div>
  </section>

  <section class="cards3">
    <div class="card stat"><span class="stat-label">Income</span><span class="stat-num">${money(t.income)}</span><span class="stat-sub">2 paydays</span></div>
    <div class="card stat"><span class="stat-label">Spent</span><span class="stat-num">${money(t.spent)}</span><span class="stat-sub">${filterTransactions(store, monthKey, { type: 'expense' }).length} purchases</span></div>
    <div class="card stat"><span class="stat-label">Planned budgets</span><span class="stat-num">${money(CATEGORIES.reduce((s, c) => s + (store.months[monthKey].budgets[c] ?? 0), 0))}</span><span class="stat-sub">${over.length} over budget</span></div>
  </section>

  <section class="grid2">
    <div class="card">
      <div class="card-head"><h2>Where it went</h2><a href="#/reports">Full breakdown</a></div>
      <div class="donut-wrap">${donutSVG(segments)}
        <ul class="legend">${top.map((s) => `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<b>${money(s.value)}</b></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Budgets at a glance</h2><a href="#/budgets">Edit budgets</a></div>
      <ul class="budget-list">${statuses.sort((a, b) => b.pct - a.pct).slice(0, 5).map((s) => `
        <li>
          <div class="bl-row"><span>${esc(s.category)}</span><span>${money(s.spent)} <em>of ${money(s.budget)}</em></span></div>
          ${budgetBar(s)}
          <div class="bl-sub">${s.over ? `<span class="over-text">Over by ${money(s.spent - s.budget)}</span>` : `${money(s.remaining)} left`}</div>
        </li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="grid2">
    <div class="card">
      <div class="card-head"><h2>Savings goals</h2><a href="#/goals">All goals</a></div>
      <ul class="goal-list">${goals.map((g) => {
        const pct = Math.round((g.saved / g.target) * 100);
        return `<li><div class="bl-row"><span>${esc(g.name)}</span><span>${money(g.saved)} <em>of ${money(g.target)}</em></span></div>
        <div class="bar"><div class="bar-fill gold" style="width:${pct}%"></div></div>
        <div class="bl-sub">${pct}% there</div></li>`;
      }).join('')}</ul>
    </div>
    <div class="card">
      <div class="card-head"><h2>Recent spending</h2><a href="#/transactions">All transactions</a></div>
      <ul class="tx-list">${recent.map((tx) => `
        <li><span class="tx-date">${esc(tx.date.slice(5))}</span><span class="tx-desc">${esc(tx.description)}</span><span class="tx-amt ${tx.type}">${tx.type === 'income' ? '+' : '−'}${money(tx.amount)}</span></li>`).join('')}
      </ul>
    </div>
  </section>`;
}

export function renderTransactions(store, monthKey, filter) {
  const list = filterTransactions(store, monthKey, filter);
  const cats = ['All categories', ...CATEGORIES, 'Income'];
  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p>${esc(monthLabel(monthKey))} · ${list.length} shown · every change saves to this browser automatically.</p>
  </section>
  <details class="card add-form" id="addBox">
    <summary class="add-summary">Add a transaction</summary>
    <form id="txForm" data-edit-id="">
      <div class="form-grid">
        <label>Date <input type="date" name="date" required value="2026-11-29"></label>
        <label>Description <input type="text" name="description" required maxlength="80" placeholder="e.g. Weekly shop at Fresh Mart"></label>
        <label>Category <select name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('')}<option>Other</option></select></label>
        <label>Amount <input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>
        <label>Type <select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>
      </div>
      <div class="form-actions"><button class="btn" type="submit">Save transaction</button><button class="btn ghost" type="button" id="cancelEdit" hidden>Cancel edit</button></div>
    </form>
  </details>
  <div class="card filters">
    <label>Search <input type="search" id="q" placeholder="Search description or category" value="${esc(filter.query ?? '')}"></label>
    <label>Category <select id="fCat">${cats.map((c) => `<option value="${c === 'All categories' ? '' : esc(c)}" ${filter.category === c || (!filter.category && c === 'All categories') ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
    <label>Type <select id="fType">
      <option value="" ${!filter.type ? 'selected' : ''}>All types</option>
      <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Spending</option>
      <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income</option>
    </select></label>
  </div>
  <div class="card">
    ${list.length === 0 ? '<p class="empty">Nothing matches. Try a different search or clear the filters.</p>' : `
    <table class="tx-table">
      <thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list.map((tx) => `
        <tr>
          <td>${esc(tx.date)}</td>
          <td>${esc(tx.description)}</td>
          <td><span class="chip" style="--chip:${CATEGORY_COLORS[tx.category] ?? '#9A8F7A'}">${esc(tx.category)}</span></td>
          <td class="num ${tx.type}">${tx.type === 'income' ? '+' : '−'}${money(tx.amount)}</td>
          <td class="row-actions"><button class="linkbtn" data-edit="${esc(tx.id)}">Edit</button> <button class="linkbtn danger" data-del="${esc(tx.id)}">Delete</button></td>
        </tr>`).join('')}
      </tbody>
    </table>`}
  </div>`;
}

export function renderBudgets(store, monthKey) {
  const t = monthTotals(store, monthKey);
  const planned = CATEGORIES.reduce((s, c) => s + (store.months[monthKey].budgets[c] ?? 0), 0);
  const statuses = CATEGORIES.map((c) => budgetStatus(store, monthKey, c)).sort((a, b) => b.pct - a.pct);
  return `
  <section class="page-head">
    <h1>Budgets</h1>
    <p>Planned spending for ${esc(monthLabel(monthKey))} is ${money(planned)} of ${money(t.income)} income. Change any number and it saves at once.</p>
  </section>
  <div class="cards3">
    <div class="card stat"><span class="stat-label">Planned</span><span class="stat-num">${money(planned)}</span><span class="stat-sub">across ${CATEGORIES.length} categories</span></div>
    <div class="card stat"><span class="stat-label">Spent so far</span><span class="stat-num">${money(t.spent)}</span><span class="stat-sub">${money(planned - t.spent)} of plan left</span></div>
    <div class="card stat"><span class="stat-label">Over budget</span><span class="stat-num">${statuses.filter((s) => s.over).length} categor${statuses.filter((s) => s.over).length === 1 ? 'y' : 'ies'}</span><span class="stat-sub">${statuses.filter((s) => s.over).map((s) => esc(s.category)).join(', ') || 'none — nice work'}</span></div>
  </div>
  <div class="card">
    <ul class="budget-full">${statuses.map((s) => `
      <li>
        <div class="bf-top">
          <div><strong>${esc(s.category)}</strong><span class="bf-sub">${money(s.spent)} spent · ${s.over ? `<span class="over-text">over by ${money(s.spent - s.budget)}</span>` : `${money(s.remaining)} left`}</span></div>
          <label class="bf-edit">Budget <span class="cur">$</span><input type="number" min="0" step="1" value="${s.budget}" data-budget="${esc(s.category)}" aria-label="Budget for ${esc(s.category)}"></label>
        </div>
        ${budgetBar(s)}
        <div class="bl-sub">${s.pct}% of budget used</div>
      </li>`).join('')}
    </ul>
  </div>`;
}

export function renderGoals(store) {
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p>Three things the household is saving for. Add money to any goal, or start a new one.</p>
  </section>
  <div class="goal-grid">${store.goals.map((g) => {
    const pct = Math.round((g.saved / g.target) * 100);
    return `<div class="card goal-card">
      <h2>${esc(g.name)}</h2>
      <p class="goal-note">${esc(g.note)}</p>
      <p class="goal-nums"><span class="goal-saved">${money(g.saved)}</span> <em>of ${money(g.target)}</em></p>
      <div class="bar big"><div class="bar-fill gold" style="width:${pct}%"></div></div>
      <p class="bl-sub">${pct}% there · ${money(g.target - g.saved)} to go</p>
      <form class="contrib" data-goal="${esc(g.id)}">
        <label>Add to this goal <span class="cur">$</span><input type="number" name="amount" min="1" step="1" required placeholder="50"></label>
        <button class="btn small" type="submit">Add</button>
      </form>
    </div>`;
  }).join('')}
    <div class="card goal-card new-goal">
      <h2>Start a new goal</h2>
      <p class="goal-note">A holiday, a new sofa, a college fund — name it and set the target.</p>
      <form id="goalForm">
        <label>Goal name <input type="text" name="name" required maxlength="60" placeholder="e.g. New washing machine"></label>
        <label>Target amount <span class="cur">$</span><input type="number" name="target" min="1" step="1" required placeholder="800"></label>
        <button class="btn" type="submit">Create goal</button>
      </form>
    </div>
  </div>`;
}

export function renderReports(store, monthKey) {
  const series = monthlySeries(store);
  const t = monthTotals(store, monthKey);
  const byCat = Object.entries(t.byCategory).sort((a, b) => b[1] - a[1]);
  const top = byCat[0];
  const over = CATEGORIES.map((c) => budgetStatus(store, monthKey, c)).filter((s) => s.over);
  const prev = series.length >= 2 ? series[series.length - 2] : null;
  const cur = series[series.length - 1];
  const change = prev ? Math.round(((cur.spent - prev.spent) / prev.spent) * 100) : 0;
  const savingsRate = t.income > 0 ? Math.round((t.left / t.income) * 100) : 0;
  const avg = Math.round(series.reduce((s, m) => s + m.spent, 0) / series.length);
  return `
  <section class="page-head">
    <h1>Reports</h1>
    <p>Six months of household money, at a glance. Dark bars are spending, light bars are income.</p>
  </section>
  <div class="card">
    <div class="card-head"><h2>Income vs spending — last 6 months</h2><span class="legend-inline"><span class="dot" style="background:#1E4D3B"></span>Spent <span class="dot" style="background:#DCE8DC"></span>Income</span></div>
    ${barsSVG(series)}
    <p class="chart-note">Average monthly spending over the six months: <strong>${money(avg)}</strong>.</p>
  </div>
  <section class="grid2">
    <div class="card">
      <div class="card-head"><h2>Where ${esc(monthLabel(monthKey))} went</h2></div>
      <ul class="budget-list">${byCat.map(([cat, val]) => {
        const pct = t.spent > 0 ? Math.round((val / t.spent) * 100) : 0;
        return `<li><div class="bl-row"><span><span class="dot" style="background:${CATEGORY_COLORS[cat] ?? '#9A8F7A'}"></span>${esc(cat)}</span><span>${money(val)} <em>· ${pct}%</em></span></div>
        <div class="bar"><div class="bar-fill" style="width:${pct}%;background:${CATEGORY_COLORS[cat] ?? '#9A8F7A'}"></div></div></li>`;
      }).join('')}</ul>
    </div>
    <div class="card">
      <div class="card-head"><h2>What this month says</h2></div>
      <ul class="insights">
        <li><strong>Biggest cost:</strong> ${esc(top[0])} at ${money(top[1])} — about ${Math.round((top[1] / t.spent) * 100)}% of all spending.</li>
        <li><strong>Month to month:</strong> spending is ${change >= 0 ? `up ${change}%` : `down ${Math.abs(change)}%`} on ${prev ? esc(monthLabel(prev.month)) : 'last month'}.</li>
        <li><strong>Savings rate:</strong> ${savingsRate}% of income stayed unspent (${money(t.left)}).</li>
        <li><strong>Budgets:</strong> ${over.length ? `${over.map((s) => esc(s.category)).join(', ')} went over budget — worth a look before next month.` : 'every category stayed inside its budget.'}</li>
        <li><strong>Rent check:</strong> housing is ${Math.round(((t.byCategory['Housing'] ?? 0) / t.income) * 100)}% of income; the usual guidance is under 30%.</li>
      </ul>
      <p class="chart-note">Switch months from the header to compare ${esc(monthLabel('2026-10'))} with ${esc(monthLabel(monthKey))}.</p>
    </div>
  </section>`;
}
