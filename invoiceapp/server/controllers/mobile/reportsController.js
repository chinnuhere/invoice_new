const prisma = require('../../db');

// Monthly revenue/expense report
const getMonthlyReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year, month } = req.query;

    const y = parseInt(year) || new Date().getFullYear();
    const m = parseInt(month) || new Date().getMonth() + 1;

    const startDate = new Date(y, m - 1, 1);
    const endDate = new Date(y, m, 0, 23, 59, 59);

    const [invoices, paidAgg, pendingAgg] = await Promise.all([
      prisma.invoice.findMany({
        where: { userId, date: { gte: startDate, lte: endDate } },
        include: { customer: { select: { name: true } } },
        orderBy: { date: 'desc' }
      }),
      prisma.invoice.aggregate({
        where: { userId, status: 'PAID', date: { gte: startDate, lte: endDate } },
        _sum: { total: true }
      }),
      prisma.invoice.aggregate({
        where: { userId, status: { in: ['SENT', 'OVERDUE'] }, date: { gte: startDate, lte: endDate } },
        _sum: { amountDue: true }
      })
    ]);

    res.json({
      year: y,
      month: m,
      total_revenue: paidAgg._sum.total || 0,
      pending_revenue: pendingAgg._sum.amountDue || 0,
      total_expenses: 0,
      net_profit: paidAgg._sum.total || 0,
      invoice_count: invoices.length,
      invoices: invoices.map(inv => ({
        id: inv.id,
        invoice_number: String(inv.number),
        client_name: inv.customer?.name || '',
        total: inv.total,
        status: (inv.status || 'draft').toLowerCase(),
        date: inv.date
      }))
    });
  } catch (error) {
    console.error('Monthly report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Yearly report
const getYearlyReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { year } = req.query;
    const y = parseInt(year) || new Date().getFullYear();

    const startDate = new Date(y, 0, 1);
    const endDate = new Date(y, 11, 31, 23, 59, 59);

    // Monthly breakdown
    const monthlyData = [];
    for (let m = 1; m <= 12; m++) {
      const mStart = new Date(y, m - 1, 1);
      const mEnd = new Date(y, m, 0, 23, 59, 59);
      const agg = await prisma.invoice.aggregate({
        where: { userId, status: 'PAID', date: { gte: mStart, lte: mEnd } },
        _sum: { total: true }
      });
      monthlyData.push({ month: m, revenue: agg._sum.total || 0, expenses: 0 });
    }

    const totalAgg = await prisma.invoice.aggregate({
      where: { userId, status: 'PAID', date: { gte: startDate, lte: endDate } },
      _sum: { total: true }
    });

    res.json({
      year: y,
      total_revenue: totalAgg._sum.total || 0,
      total_expenses: 0,
      net_profit: totalAgg._sum.total || 0,
      monthly_breakdown: monthlyData
    });
  } catch (error) {
    console.error('Yearly report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Revenue report with date range
const getRevenueReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { startDate, endDate } = req.query;

    const where = { userId, status: 'PAID' };
    if (startDate) where.date = { ...where.date, gte: new Date(startDate) };
    if (endDate) where.date = { ...where.date, lte: new Date(endDate) };

    const agg = await prisma.invoice.aggregate({ where, _sum: { total: true } });
    const count = await prisma.invoice.count({ where });

    res.json({
      total_revenue: agg._sum.total || 0,
      invoice_count: count
    });
  } catch (error) {
    console.error('Revenue report error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getMonthlyReport, getYearlyReport, getRevenueReport };
