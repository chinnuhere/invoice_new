const prisma = require('../db');

async function getAll(req, res, next) {
  try {
    const { name, filter } = req.query;

    const where = { userId: req.user.id };

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive'
      };
    }

    if (filter) {
      if (filter === 'has_invoices') {
        where.invoices = { some: {} };
      } else if (filter === 'no_invoices') {
        where.invoices = { none: {} };
      }
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: {
        name: 'asc'
      },
      include: {
        invoices: true
      }
    });

    return res.json(customers);
  } catch (error) {
    next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    return res.json(customer);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const { name, email, phone, additionalInfo, tin, address1, address2, city, state, zip, country, sameShipping } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Customer name is required' });
    }

    const customer = await prisma.customer.create({
      data: {
        userId: req.user.id,
        name,
        email,
        phone,
        additionalInfo,
        tin,
        address1,
        address2,
        city,
        state,
        zip,
        country,
        sameShipping: sameShipping !== undefined ? sameShipping : true
      }
    });

    return res.status(201).json(customer);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email, phone, additionalInfo, tin, address1, address2, city, state, zip, country, sameShipping } = req.body;

    const existing = await prisma.customer.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name,
        email,
        phone,
        additionalInfo,
        tin,
        address1,
        address2,
        city,
        state,
        zip,
        country,
        sameShipping: sameShipping !== undefined ? sameShipping : true
      }
    });

    return res.json(customer);
  } catch (error) {
    next(error);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.customer.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    await prisma.customer.delete({
      where: { id }
    });

    return res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    next(error);
  }
}

async function getRecent(req, res, next) {
  try {
    const recentInvoices = await prisma.invoice.findMany({
      where: {
        userId: req.user.id,
        customerId: { not: null }
      },
      select: {
        customerId: true
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    });

    const uniqueCustomerIds = [...new Set(recentInvoices.map(inv => inv.customerId))].slice(0, 5);

    const customers = await prisma.customer.findMany({
      where: {
        id: { in: uniqueCustomerIds },
        userId: req.user.id
      }
    });

    const sortedCustomers = uniqueCustomerIds
      .map(id => customers.find(c => c.id === id))
      .filter(Boolean);

    if (sortedCustomers.length < 5) {
      const remainingCount = 5 - sortedCustomers.length;
      const extraCustomers = await prisma.customer.findMany({
        where: {
          userId: req.user.id,
          id: { notIn: sortedCustomers.map(c => c.id) }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: remainingCount
      });
      sortedCustomers.push(...extraCustomers);
    }

    return res.json(sortedCustomers);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteCustomer,
  getRecent
};
