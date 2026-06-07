const prisma = require('../../db');

// Get all items for the authenticated user
const getItems = async (req, res) => {
  try {
    const userId = req.user.userId;
    const items = await prisma.item.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    const mapped = items.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description || '',
      price: item.price,
      stock: item.stock || null,
      product_code: item.productCode || '',
      created_at: item.createdAt
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create a new item
const createItem = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, description, price } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Item name is required' });
    }

    const item = await prisma.item.create({
      data: {
        userId,
        name,
        description: description || null,
        price: parseFloat(price) || 0
      }
    });

    res.status(201).json({
      id: item.id,
      name: item.name,
      description: item.description || '',
      price: item.price,
      created_at: item.createdAt
    });
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getItems, createItem };
