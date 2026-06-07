const prisma = require('../db');

async function getAll(req, res, next) {
  try {
    const { type = 'INVOICE', status, archived } = req.query;

    const where = {
      userId: req.user.id,
      type
    };

    if (status) {
      where.status = status;
    }

    if (archived !== undefined) {
      if (archived === 'true') {
        where.status = 'ARCHIVED';
      } else if (archived === 'false') {
        where.status = { notIn: ['ARCHIVED', 'TRASH'] };
      }
    }

    const invoices = await prisma.invoice.findMany({
      where,
      include: {
        customer: true,
        items: {
          include: {
            item: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return res.json(invoices);
  } catch (error) {
    next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const { id } = req.params;
    const invoice = await prisma.invoice.findFirst({
      where: {
        id,
        userId: req.user.id
      },
      include: {
        customer: true,
        items: {
          include: {
            item: true
          }
        },
        user: {
          include: {
            company: true
          }
        }
      }
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    const company = invoice.user ? invoice.user.company : null;
    const { user, ...invoiceData } = invoice;
    invoiceData.company = company;

    return res.json(invoiceData);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const {
      type = 'INVOICE',
      date,
      dueDate,
      customerId,
      items = [],
      note,
      taxRate = 0,
      discount = 0,
      mySignature = false,
      clientSig = false,
      photos = []
    } = req.body;

    const parsedTaxRate = parseFloat(taxRate) || 0;
    const parsedOverallDiscount = parseFloat(discount) || 0;

    const settings = await prisma.settings.findUnique({
      where: { userId: req.user.id }
    });

    if (!settings) {
      return res.status(400).json({ message: "User settings not found" });
    }

    const invoiceNumber = settings.invoiceCounter;

    let subtotal = 0;
    const invoiceItemsData = items.map(item => {
      const price = parseFloat(item.price) || 0;
      const qty = parseFloat(item.quantity) || 1;
      const itemDiscount = parseFloat(item.discount) || 0;
      const lineTotal = (price * qty) - itemDiscount;
      subtotal += lineTotal;

      return {
        itemId: item.itemId || null,
        name: item.name || 'Untitled Item',
        price,
        quantity: qty,
        discount: itemDiscount,
        lineTotal
      };
    });

    const taxAmount = (subtotal * parsedTaxRate) / 100;
    const total = subtotal + taxAmount - parsedOverallDiscount;
    const amountDue = total;

    const invoice = await prisma.$transaction(async (tx) => {
      await tx.settings.update({
        where: { userId: req.user.id },
        data: { invoiceCounter: { increment: 1 } }
      });

      return await tx.invoice.create({
        data: {
          userId: req.user.id,
          number: invoiceNumber,
          type,
          date: date ? new Date(date) : new Date(),
          dueDate: dueDate ? new Date(dueDate) : null,
          customerId: customerId || null,
          note,
          taxRate: parsedTaxRate,
          discount: parsedOverallDiscount,
          subtotal,
          taxAmount,
          total,
          amountDue,
          mySignature,
          clientSig,
          photos,
          items: {
            create: invoiceItemsData
          }
        },
        include: {
          customer: true,
          items: {
            include: {
              item: true
            }
          }
        }
      });
    });

    return res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;
    const {
      type = 'INVOICE',
      date,
      dueDate,
      customerId,
      items = [],
      note,
      taxRate = 0,
      discount = 0,
      mySignature = false,
      clientSig = false,
      photos = [],
      status
    } = req.body;

    const parsedTaxRate = parseFloat(taxRate) || 0;
    const parsedOverallDiscount = parseFloat(discount) || 0;

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingInvoice) {
      return res.status(404).json({ message: "Invoice not found or unauthorized" });
    }

    let subtotal = 0;
    const invoiceItemsData = items.map(item => {
      const price = parseFloat(item.price) || 0;
      const qty = parseFloat(item.quantity) || 1;
      const itemDiscount = parseFloat(item.discount) || 0;
      const lineTotal = (price * qty) - itemDiscount;
      subtotal += lineTotal;

      return {
        itemId: item.itemId || null,
        name: item.name || 'Untitled Item',
        price,
        quantity: qty,
        discount: itemDiscount,
        lineTotal
      };
    });

    const taxAmount = (subtotal * parsedTaxRate) / 100;
    const total = subtotal + taxAmount - parsedOverallDiscount;
    const amountDue = total;

    const updatedInvoice = await prisma.$transaction(async (tx) => {
      await tx.invoiceItem.deleteMany({
        where: { invoiceId: id }
      });

      return await tx.invoice.update({
        where: { id },
        data: {
          type,
          date: date ? new Date(date) : new Date(),
          dueDate: dueDate ? new Date(dueDate) : null,
          customerId: customerId || null,
          note,
          taxRate: parsedTaxRate,
          discount: parsedOverallDiscount,
          subtotal,
          taxAmount,
          total,
          amountDue,
          mySignature,
          clientSig,
          photos,
          status: status || existingInvoice.status,
          items: {
            create: invoiceItemsData
          }
        },
        include: {
          customer: true,
          items: {
            include: {
              item: true
            }
          }
        }
      });
    });

    return res.json(updatedInvoice);
  } catch (error) {
    next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['DRAFT', 'SAVED', 'SENT', 'PAID', 'ARCHIVED', 'TRASH'];
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingInvoice) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: {
        customer: true,
        items: {
          include: {
            item: true
          }
        }
      }
    });

    return res.json(updated);
  } catch (error) {
    next(error);
  }
}

async function duplicate(req, res, next) {
  try {
    const { id } = req.params;

    const original = await prisma.invoice.findFirst({
      where: { id, userId: req.user.id },
      include: {
        items: true
      }
    });

    if (!original) {
      return res.status(404).json({ message: "Invoice not found" });
    }

    const settings = await prisma.settings.findUnique({
      where: { userId: req.user.id }
    });

    if (!settings) {
      return res.status(400).json({ message: "User settings not found" });
    }

    const newNumber = settings.invoiceCounter;

    const duplicated = await prisma.$transaction(async (tx) => {
      await tx.settings.update({
        where: { userId: req.user.id },
        data: { invoiceCounter: { increment: 1 } }
      });

      return await tx.invoice.create({
        data: {
          userId: req.user.id,
          number: newNumber,
          type: original.type,
          date: new Date(),
          dueDate: original.dueDate,
          customerId: original.customerId,
          note: original.note,
          taxRate: original.taxRate,
          discount: original.discount,
          subtotal: original.subtotal,
          taxAmount: original.taxAmount,
          total: original.total,
          amountDue: original.total,
          status: 'DRAFT',
          mySignature: original.mySignature,
          clientSig: original.clientSig,
          photos: original.photos,
          items: {
            create: original.items.map(item => ({
              itemId: item.itemId,
              name: item.name,
              price: item.price,
              quantity: item.quantity,
              discount: item.discount,
              lineTotal: item.lineTotal
            }))
          }
        },
        include: {
          customer: true,
          items: {
            include: {
              item: true
            }
          }
        }
      });
    });

    return res.status(201).json(duplicated);
  } catch (error) {
    next(error);
  }
}

async function deleteInvoice(req, res, next) {
  try {
    const { id } = req.params;

    const existingInvoice = await prisma.invoice.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existingInvoice) {
      return res.status(404).json({ message: "Invoice not found or unauthorized" });
    }

    await prisma.invoice.delete({
      where: { id }
    });

    return res.json({ message: "Invoice deleted successfully" });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getOne,
  create,
  update,
  updateStatus,
  duplicate,
  delete: deleteInvoice
};
