const prisma = require('../db');

async function getAll(req, res, next) {
  try {
    const { name } = req.query;

    const where = { userId: req.user.id };

    if (name) {
      where.name = {
        contains: name,
        mode: 'insensitive'
      };
    }

    const items = await prisma.item.findMany({
      where,
      orderBy: {
        name: 'asc'
      }
    });

    return res.json(items);
  } catch (error) {
    next(error);
  }
}

async function getOne(req, res, next) {
  try {
    const { id } = req.params;
    const item = await prisma.item.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    return res.json(item);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const { name, productCode, price = 0, description, photoUrl, saveForFuture = true, stock } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Item name is required' });
    }

    const item = await prisma.item.create({
      data: {
        userId: req.user.id,
        name,
        productCode,
        price: parseFloat(price) || 0,
        description,
        photoUrl,
        saveForFuture: saveForFuture !== undefined ? saveForFuture : true,
        stock: stock !== undefined ? parseInt(stock) : null
      }
    });

    return res.status(201).json(item);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const { id } = req.params;
    const { name, productCode, price, description, photoUrl, saveForFuture, stock } = req.body;

    const existing = await prisma.item.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Item not found' });
    }

    const item = await prisma.item.update({
      where: { id },
      data: {
        name,
        productCode,
        price: price !== undefined ? parseFloat(price) : undefined,
        description,
        photoUrl,
        saveForFuture: saveForFuture !== undefined ? saveForFuture : undefined,
        stock: stock !== undefined ? parseInt(stock) : undefined
      }
    });

    return res.json(item);
  } catch (error) {
    next(error);
  }
}

async function deleteItem(req, res, next) {
  try {
    const { id } = req.params;

    const existing = await prisma.item.findFirst({
      where: { id, userId: req.user.id }
    });

    if (!existing) {
      return res.status(404).json({ message: 'Item not found' });
    }

    await prisma.item.delete({
      where: { id }
    });

    return res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    next(error);
  }
}

async function getRecent(req, res, next) {
  try {
    const usage = await prisma.invoiceItem.groupBy({
      by: ['itemId'],
      where: {
        invoice: {
          userId: req.user.id
        },
        itemId: { not: null }
      },
      _count: {
        itemId: true
      },
      orderBy: {
        _count: {
          itemId: 'desc'
        }
      },
      take: 7
    });

    const itemIds = usage.map(u => u.itemId).filter(Boolean);

    const items = await prisma.item.findMany({
      where: {
        id: { in: itemIds },
        userId: req.user.id
      }
    });

    const sortedItems = itemIds
      .map(id => items.find(item => item.id === id))
      .filter(Boolean);

    if (sortedItems.length < 7) {
      const remainingCount = 7 - sortedItems.length;
      const extraItems = await prisma.item.findMany({
        where: {
          userId: req.user.id,
          id: { notIn: sortedItems.map(item => item.id) }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: remainingCount
      });
      sortedItems.push(...extraItems);
    }

    return res.json(sortedItems);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAll,
  getOne,
  create,
  update,
  delete: deleteItem,
  getRecent
};
