// Expenses stub — no Expense model in current schema
// Returns empty list to prevent Flutter app from crashing

const getExpenses = async (req, res) => {
  res.json([]);
};

const getExpenseById = async (req, res) => {
  res.status(404).json({ error: 'Expense not found' });
};

const createExpense = async (req, res) => {
  res.status(501).json({ error: 'Expenses not supported in this version' });
};

const updateExpense = async (req, res) => {
  res.status(501).json({ error: 'Expenses not supported in this version' });
};

const deleteExpense = async (req, res) => {
  res.status(501).json({ error: 'Expenses not supported in this version' });
};

module.exports = { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense };
