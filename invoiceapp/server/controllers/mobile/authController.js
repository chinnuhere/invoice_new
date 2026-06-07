const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../../db');

// Signup controller — creates user, company, settings; returns token in body
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const firstName = name ? name.split(' ')[0] : email.split('@')[0];
    const lastName = name && name.split(' ').length > 1 ? name.split(' ').slice(1).join(' ') : null;
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email, password: hashedPassword, firstName, lastName }
      });
      await tx.company.create({
        data: { userId: user.id, name: `${firstName}'s Business` }
      });
      await tx.settings.create({ data: { userId: user.id } });
      return user;
    });

    const token = jwt.sign(
      { userId: result.id, email: result.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: result.id,
        name: `${result.firstName}${result.lastName ? ' ' + result.lastName : ''}`,
        email: result.email
      }
    });
  } catch (error) {
    console.error('Mobile signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Login controller — returns token in body for mobile
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: `${user.firstName}${user.lastName ? ' ' + user.lastName : ''}`,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Mobile login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Dashboard summary
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.userId;
    const [invoiceCount, customerCount, totalRevenue] = await Promise.all([
      prisma.invoice.count({ where: { userId } }),
      prisma.customer.count({ where: { userId } }),
      prisma.invoice.aggregate({
        where: { userId, status: 'PAID' },
        _sum: { total: true }
      })
    ]);

    res.json({
      totalInvoices: invoiceCount,
      totalClients: customerCount,
      totalRevenue: totalRevenue._sum.total || 0,
      user: req.user
    });
  } catch (error) {
    console.error('Mobile dashboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login, getDashboard };
