const prisma = require('../../db');

// Dashboard summary for mobile
const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.userId;

    const [invoiceCount, clientCount, paidRevenue, pendingRevenue, draftCount, sentCount, paidCount] = await Promise.all([
      prisma.invoice.count({ where: { userId } }),
      prisma.customer.count({ where: { userId } }),
      prisma.invoice.aggregate({
        where: { userId, status: 'PAID' },
        _sum: { total: true }
      }),
      prisma.invoice.aggregate({
        where: { userId, status: { in: ['SENT', 'OVERDUE'] } },
        _sum: { amountDue: true }
      }),
      prisma.invoice.count({ where: { userId, status: 'DRAFT' } }),
      prisma.invoice.count({ where: { userId, status: 'SENT' } }),
      prisma.invoice.count({ where: { userId, status: 'PAID' } })
    ]);

    res.json({
      total_invoices: invoiceCount,
      total_clients: clientCount,
      total_revenue: paidRevenue._sum.total || 0,
      pending_amount: pendingRevenue._sum.amountDue || 0,
      draft_invoices: draftCount,
      sent_invoices: sentCount,
      paid_invoices: paidCount
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getDashboardSummary };
