const prisma = require('../../db');

// Get all clients/customers for the authenticated user
const getClients = async (req, res) => {
  try {
    const userId = req.user.userId;
    const customers = await prisma.customer.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    // Map to match Flutter app expectations
    const mapped = customers.map(c => ({
      id: c.id,
      name: c.name,
      email: c.email || '',
      phone: c.phone || '',
      company: c.additionalInfo || '',
      address: [c.address1, c.address2, c.city, c.state, c.country].filter(Boolean).join(', '),
      tin: c.tin || '',
      created_at: c.createdAt
    }));

    res.json(mapped);
  } catch (error) {
    console.error('Get clients error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create a new client
const createClient = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, email, phone, company, address, tin } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const customer = await prisma.customer.create({
      data: {
        userId,
        name,
        email: email || null,
        phone: phone || null,
        additionalInfo: company || null,
        tin: tin || null,
        address1: address || null
      }
    });

    res.status(201).json({
      id: customer.id,
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
      company: customer.additionalInfo || '',
      address: customer.address1 || '',
      tin: customer.tin || '',
      created_at: customer.createdAt
    });
  } catch (error) {
    console.error('Create client error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update a client
const updateClient = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;
    const { name, email, phone, company, address, tin } = req.body;

    const existing = await prisma.customer.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ error: 'Client not found' });
    }

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        name: name || existing.name,
        email: email !== undefined ? email : existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        additionalInfo: company !== undefined ? company : existing.additionalInfo,
        tin: tin !== undefined ? tin : existing.tin,
        address1: address !== undefined ? address : existing.address1
      }
    });

    res.json({
      id: customer.id,
      name: customer.name,
      email: customer.email || '',
      phone: customer.phone || '',
      company: customer.additionalInfo || '',
      address: customer.address1 || '',
      tin: customer.tin || '',
      created_at: customer.createdAt
    });
  } catch (error) {
    console.error('Update client error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Delete a client
const deleteClient = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const existing = await prisma.customer.findFirst({ where: { id, userId } });
    if (!existing) {
      return res.status(404).json({ error: 'Client not found' });
    }

    await prisma.customer.delete({ where: { id } });
    res.json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Delete client error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getClients, createClient, updateClient, deleteClient };
