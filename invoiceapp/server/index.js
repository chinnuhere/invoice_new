const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const invoiceRoutes = require('./routes/invoices');
const customerRoutes = require('./routes/customers');
const itemRoutes = require('./routes/items');
const companyRoutes = require('./routes/company');
const settingsRoutes = require('./routes/settings');
const uploadRoutes = require('./routes/upload');
const mobileRoutes = require('./routes/mobile/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  credentials: true,
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json());
app.use(cookieParser());

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/company', companyRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/mobile', mobileRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Global error:", err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    errors: err.errors || []
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
