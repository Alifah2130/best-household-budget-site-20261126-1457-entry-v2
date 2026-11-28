// Seed data for the Marlowe household budget — November and October 2026 in full
// detail, plus monthly totals for June to September 2026 for the reports view.
// Every figure is invented sample data for this demo household; nothing here
// is copied from any real budget app or site.
export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining Out',
  'Entertainment',
  'Health',
  'Kids',
  'Shopping',
];

export const BUDGETS = {
  Housing: 1850,
  Groceries: 720,
  Utilities: 310,
  Transport: 420,
  'Dining Out': 260,
  Entertainment: 180,
  Health: 240,
  Kids: 350,
  Shopping: 300,
};

const nov = [
  { date: '2026-11-01', description: 'Salary — Ana', category: 'Income', amount: 3900, type: 'income' },
  { date: '2026-11-01', description: 'Monthly rent', category: 'Housing', amount: 1850, type: 'expense' },
  { date: '2026-11-02', description: 'Metro card top-up', category: 'Transport', amount: 60, type: 'expense' },
  { date: '2026-11-03', description: 'Green Valley Market', category: 'Groceries', amount: 142.6, type: 'expense' },
  { date: '2026-11-03', description: 'School lunch plan', category: 'Kids', amount: 85, type: 'expense' },
  { date: '2026-11-04', description: 'Fuel — Shell station', category: 'Transport', amount: 52, type: 'expense' },
  { date: '2026-11-05', description: 'Electric bill — City Power', category: 'Utilities', amount: 128.4, type: 'expense' },
  { date: '2026-11-06', description: "Luigi's Pizzeria", category: 'Dining Out', amount: 34.5, type: 'expense' },
  { date: '2026-11-07', description: 'Streaming subscription', category: 'Entertainment', amount: 15.99, type: 'expense' },
  { date: '2026-11-08', description: 'Green Valley Market', category: 'Groceries', amount: 96.4, type: 'expense' },
  { date: '2026-11-08', description: 'Riverside Pharmacy', category: 'Health', amount: 38.6, type: 'expense' },
  { date: '2026-11-09', description: 'Water bill', category: 'Utilities', amount: 46.2, type: 'expense' },
  { date: '2026-11-09', description: 'Winter clothes — kids', category: 'Shopping', amount: 89, type: 'expense' },
  { date: '2026-11-10', description: 'Car insurance', category: 'Transport', amount: 168, type: 'expense' },
  { date: '2026-11-11', description: 'Sushi Bar dinner', category: 'Dining Out', amount: 62, type: 'expense' },
  { date: '2026-11-12', description: 'Internet bill', category: 'Utilities', amount: 79.99, type: 'expense' },
  { date: '2026-11-13', description: 'Movie night — cinema', category: 'Entertainment', amount: 42, type: 'expense' },
  { date: '2026-11-14', description: 'Fuel — Shell station', category: 'Transport', amount: 48.5, type: 'expense' },
  { date: '2026-11-15', description: 'Salary — Ben', category: 'Income', amount: 1950, type: 'income' },
  { date: '2026-11-15', description: 'Fresh Mart weekly shop', category: 'Groceries', amount: 178.25, type: 'expense' },
  { date: '2026-11-15', description: 'Kids shoes', category: 'Kids', amount: 64.99, type: 'expense' },
  { date: '2026-11-16', description: 'Burger Joint', category: 'Dining Out', amount: 28.75, type: 'expense' },
  { date: '2026-11-17', description: 'Dentist check-up', category: 'Health', amount: 120, type: 'expense' },
  { date: '2026-11-18', description: 'Phone bill', category: 'Utilities', amount: 45, type: 'expense' },
  { date: '2026-11-19', description: 'Board game — family night', category: 'Entertainment', amount: 28, type: 'expense' },
  { date: '2026-11-20', description: 'Thai takeout', category: 'Dining Out', amount: 48.9, type: 'expense' },
  { date: '2026-11-21', description: 'Corner Grocery', category: 'Groceries', amount: 84.1, type: 'expense' },
  { date: '2026-11-22', description: 'Art supplies — kids', category: 'Kids', amount: 32.5, type: 'expense' },
  { date: '2026-11-23', description: 'Fuel — Shell station', category: 'Transport', amount: 44.75, type: 'expense' },
  { date: '2026-11-24', description: 'Home supplies', category: 'Shopping', amount: 54.3, type: 'expense' },
  { date: '2026-11-25', description: 'Anniversary dinner', category: 'Dining Out', amount: 96.4, type: 'expense' },
  { date: '2026-11-26', description: 'Concert tickets', category: 'Entertainment', amount: 65, type: 'expense' },
  { date: '2026-11-27', description: 'Fresh Mart top-up', category: 'Groceries', amount: 61.35, type: 'expense' },
  { date: '2026-11-28', description: 'Winter coats', category: 'Shopping', amount: 112, type: 'expense' },
  { date: '2026-11-29', description: 'Thanksgiving groceries', category: 'Groceries', amount: 118.4, type: 'expense' },
];

const oct = [
  { date: '2026-10-01', description: 'Salary — Ana', category: 'Income', amount: 3900, type: 'income' },
  { date: '2026-10-01', description: 'Monthly rent', category: 'Housing', amount: 1850, type: 'expense' },
  { date: '2026-10-02', description: 'Metro card top-up', category: 'Transport', amount: 60, type: 'expense' },
  { date: '2026-10-04', description: 'Green Valley Market', category: 'Groceries', amount: 155.2, type: 'expense' },
  { date: '2026-10-05', description: 'Electric bill — City Power', category: 'Utilities', amount: 121.75, type: 'expense' },
  { date: '2026-10-06', description: 'Fuel — Shell station', category: 'Transport', amount: 49.3, type: 'expense' },
  { date: '2026-10-08', description: 'School lunch plan', category: 'Kids', amount: 85, type: 'expense' },
  { date: '2026-10-10', description: 'Fresh Mart weekly shop', category: 'Groceries', amount: 164.8, type: 'expense' },
  { date: '2026-10-11', description: 'Family brunch', category: 'Dining Out', amount: 54.2, type: 'expense' },
  { date: '2026-10-12', description: 'Internet bill', category: 'Utilities', amount: 79.99, type: 'expense' },
  { date: '2026-10-14', description: 'Pharmacy — vitamins', category: 'Health', amount: 27.4, type: 'expense' },
  { date: '2026-10-15', description: 'Salary — Ben', category: 'Income', amount: 1950, type: 'income' },
  { date: '2026-10-16', description: 'Fuel — Shell station', category: 'Transport', amount: 51.6, type: 'expense' },
  { date: '2026-10-17', description: 'Green Valley Market', category: 'Groceries', amount: 132.45, type: 'expense' },
  { date: '2026-10-18', description: 'Cinema — kids movie', category: 'Entertainment', amount: 36, type: 'expense' },
  { date: '2026-10-20', description: 'Water bill', category: 'Utilities', amount: 44.8, type: 'expense' },
  { date: '2026-10-22', description: 'Kids winter boots', category: 'Kids', amount: 72.5, type: 'expense' },
  { date: '2026-10-24', description: 'Corner Grocery', category: 'Groceries', amount: 91.3, type: 'expense' },
  { date: '2026-10-25', description: 'Pizza night', category: 'Dining Out', amount: 41.75, type: 'expense' },
  { date: '2026-10-27', description: 'Phone bill', category: 'Utilities', amount: 45, type: 'expense' },
  { date: '2026-10-28', description: 'New backpack', category: 'Shopping', amount: 58.9, type: 'expense' },
  { date: '2026-10-30', description: 'Streaming subscription', category: 'Entertainment', amount: 15.99, type: 'expense' },
];

export function seed() {
  const withIds = (list, prefix) => list.map((t, i) => ({ id: `${prefix}-${i + 1}`, ...t }));
  return {
    household: 'The Marlowe Household',
    months: {
      '2026-11': { income: 5850, budgets: { ...BUDGETS }, transactions: withIds(nov, 'nov') },
      '2026-10': { income: 5850, budgets: { ...BUDGETS }, transactions: withIds(oct, 'oct') },
    },
    history: [
      { month: '2026-06', income: 5850, spent: 4120 },
      { month: '2026-07', income: 5850, spent: 4380 },
      { month: '2026-08', income: 5850, spent: 4290 },
      { month: '2026-09', income: 5850, spent: 4510 },
    ],
    goals: [
      { id: 'goal-1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for peace of mind.' },
      { id: 'goal-2', name: 'Family vacation', target: 3500, saved: 1850, note: 'A week by the coast next summer.' },
      { id: 'goal-3', name: 'New car', target: 12000, saved: 2300, note: 'Replacing the old sedan in two years.' },
    ],
  };
}
