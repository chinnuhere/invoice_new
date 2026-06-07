const prisma = require('../../db');

// Get all invoices for the authenticated user
const getInvoices = async (req, res) => {
  try {
    const userId = req.user.userId;
    const invoices = await prisma.invoice.findMany({
      where: { userId },
      include: {
        customer: { select: { name: true, email: true, phone: true } },
        items: true
      },
      orderBy: { createdAt: 'desc' }
    });

    const mapped = invoices.map(inv => ({
      id: inv.id,
      invoice_number: String(inv.number),
      client_id: inv.customerId,
      client_name: inv.customer?.name || '',
      client_email: inv.customer?.email || '',
      client_phone: inv.customer?.phone || '',
      issue_date: inv.date,
      due_date: inv.dueDate,
      status: (inv.status || 'draft').toLowerCase(),
      subtotal: inv.subtotal,
      tax: inv.taxAmount,
      total: inv.total,
      notes: inv.note || '',
      items: (inv.items || []).map(item => ({
        id: item.id,
        description: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.lineTotal
      })),
      created_at: inv.createdAt,
      updated_at: inv.updatedAt
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get a single invoice by ID
const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const inv = await prisma.invoice.findFirst({
      where: { id, userId },
      include: {
        customer: true,
        items: true
      }
    });

    if (!inv) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({
      id: inv.id,
      invoice_number: String(inv.number),
      client_id: inv.customerId,
      client_name: inv.customer?.name || '',
      client_email: inv.customer?.email || '',
      client_phone: inv.customer?.phone || '',
      client_company: inv.customer?.additionalInfo || '',
      client_address: [inv.customer?.address1, inv.customer?.city, inv.customer?.country].filter(Boolean).join(', '),
      issue_date: inv.date,
      due_date: inv.dueDate,
      status: (inv.status || 'draft').toLowerCase(),
      subtotal: inv.subtotal,
      tax: inv.taxAmount,
      total: inv.total,
      notes: inv.note || '',
      items: (inv.items || []).map(item => ({
        id: item.id,
        description: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.lineTotal
      })),
      created_at: inv.createdAt,
      updated_at: inv.updatedAt
    });
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create a new invoice
const createInvoice = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { client_id, invoice_number, issue_date, due_date, status, notes, items } = req.body;

    // Get next invoice number
    const settings = await prisma.settings.findUnique({ where: { userId } });
    const counter = settings?.invoiceCounter || 1;

    let subtotal = 0;
    const invoiceItems = (items || []).map(item => {
      const lineTotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
      subtotal += lineTotal;
      return {
        name: item.description || '',
        price: parseFloat(item.unit_price) || 0,
        quantity: parseFloat(item.quantity) || 1,
        lineTotal
      };
    });

    const invoice = await prisma.invoice.create({
      data: {
        userId,
        number: counter,
        customerId: client_id || null,
        date: issue_date ? new Date(issue_date) : new Date(),
        dueDate: due_date ? new Date(due_date) : null,
        status: (status || 'draft').toUpperCase(),
        note: notes || null,
        subtotal,
        taxAmount: 0,
        total: subtotal,
        amountDue: subtotal,
        items: {
          create: invoiceItems
        }
      },
      include: { items: true, customer: true }
    });

    // Increment counter
    await prisma.settings.update({ where: { userId }, data: { invoiceCounter: counter + 1 } });

    res.status(201).json({
      id: invoice.id,
      invoice_number: String(invoice.number),
      client_id: invoice.customerId,
      client_name: invoice.customer?.name || '',
      issue_date: invoice.date,
      due_date: invoice.dueDate,
      status: (invoice.status || 'draft').toLowerCase(),
      subtotal: invoice.subtotal,
      tax: invoice.taxAmount,
      total: invoice.total,
      notes: invoice.note || '',
      items: (invoice.items || []).map(item => ({
        id: item.id,
        description: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.lineTotal
      })),
      created_at: invoice.createdAt
    });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update an invoice
const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { client_id, issue_date, due_date, status, notes, items } = req.body;

    const existing = await prisma.invoice.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    let subtotal = 0;
    const invoiceItems = (items || []).map(item => {
      const lineTotal = (parseFloat(item.quantity) || 0) * (parseFloat(item.unit_price) || 0);
      subtotal += lineTotal;
      return {
        name: item.description || '',
        price: parseFloat(item.unit_price) || 0,
        quantity: parseFloat(item.quantity) || 1,
        lineTotal
      };
    });

    // Delete old items and recreate
    await prisma.invoiceItem.deleteMany({ where: { invoiceId: id } });

    const invoice = await prisma.invoice.update({
      where: { id },
      data: {
        customerId: client_id !== undefined ? (client_id || null) : existing.customerId,
        date: issue_date ? new Date(issue_date) : existing.date,
        dueDate: due_date ? new Date(due_date) : existing.dueDate,
        status: status ? status.toUpperCase() : existing.status,
        note: notes !== undefined ? (notes || null) : existing.note,
        subtotal,
        taxAmount: 0,
        total: subtotal,
        amountDue: subtotal,
        items: {
          create: invoiceItems
        }
      },
      include: { items: true, customer: true }
    });

    res.json({
      id: invoice.id,
      invoice_number: String(invoice.number),
      client_id: invoice.customerId,
      client_name: invoice.customer?.name || '',
      issue_date: invoice.date,
      due_date: invoice.dueDate,
      status: (invoice.status || 'draft').toLowerCase(),
      subtotal: invoice.subtotal,
      tax: invoice.taxAmount,
      total: invoice.total,
      notes: invoice.note || '',
      items: (invoice.items || []).map(item => ({
        id: item.id,
        description: item.name,
        quantity: item.quantity,
        unit_price: item.price,
        total: item.lineTotal
      })),
      updated_at: invoice.updatedAt
    });
  } catch (error) {
    console.error('Update invoice error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete an invoice
const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const existing = await prisma.invoice.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    await prisma.invoice.delete({ where: { id } });
    res.json({ message: 'Invoice deleted successfully' });
  } catch (error) {
    console.error('Delete invoice error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getInvoices, getInvoiceById, createInvoice, updateInvoice, deleteInvoice };
