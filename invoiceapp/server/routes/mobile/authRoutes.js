const express = require('express');
const router = express.Router();

const { signup, login, getDashboard } = require('../../controllers/mobile/authController');
const { getDashboardSummary } = require('../../controllers/mobile/dashboardController');
const { getClients, createClient, updateClient, deleteClient } = require('../../controllers/mobile/clientsController');
const { getInvoices, getInvoiceById, createInvoice, updateInvoice, deleteInvoice } = require('../../controllers/mobile/invoicesController');
const { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense } = require('../../controllers/mobile/expensesController');
const { getBusinessProfile, createBusinessProfile, updateBusinessProfile } = require('../../controllers/mobile/businessProfileController');
const { getItems, createItem } = require('../../controllers/mobile/itemsController');
const { getMonthlyReport, getYearlyReport, getRevenueReport } = require('../../controllers/mobile/reportsController');
const authenticateToken = require('../../middleware/authMobile');

// Health check
router.get('/', (req, res) => {
  res.json({ status: 'Mobile API Running' });
});

// Auth routes (no auth required)
router.post('/signup', signup);
router.post('/login', login);

// All routes below require authentication
router.use(authenticateToken);

// Dashboard
router.get('/dashboard', getDashboard);
router.get('/dashboard/summary', getDashboardSummary);

// Clients
router.get('/clients', getClients);
router.post('/clients', createClient);
router.put('/clients/:id', updateClient);
router.delete('/clients/:id', deleteClient);

// Invoices
router.get('/invoices', getInvoices);
router.get('/invoices/:id', getInvoiceById);
router.post('/invoices', createInvoice);
router.put('/invoices/:id', updateInvoice);
router.delete('/invoices/:id', deleteInvoice);

// Expenses (stub)
router.get('/expenses', getExpenses);
router.get('/expenses/:id', getExpenseById);
router.post('/expenses', createExpense);
router.put('/expenses/:id', updateExpense);
router.delete('/expenses/:id', deleteExpense);

// Business Profile
router.get('/business-profile', getBusinessProfile);
router.post('/business-profile', createBusinessProfile);
router.put('/business-profile', updateBusinessProfile);

// Items
router.get('/items', getItems);
router.post('/items', createItem);

// Reports
router.get('/reports/monthly', getMonthlyReport);
router.get('/reports/yearly', getYearlyReport);
router.get('/reports/revenue', getRevenueReport);

module.exports = router;
