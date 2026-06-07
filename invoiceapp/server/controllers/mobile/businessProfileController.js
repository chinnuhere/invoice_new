const prisma = require('../../db');

// Get business profile (company info)
const getBusinessProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const company = await prisma.company.findUnique({ where: { userId } });

    if (!company) {
      return res.status(404).json({ error: 'Business profile not found' });
    }

    res.json({
      id: company.id,
      name: company.name,
      email: company.email || '',
      phone: company.phone || '',
      address: [company.address1, company.address2, company.city, company.state, company.country].filter(Boolean).join(', '),
      tax_number: company.businessNumber || '',
      logo_url: company.logoUrl || null
    });
  } catch (error) {
    console.error('Get business profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Create business profile (if doesn't exist, update if exists)
const createBusinessProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, email, phone, address, tax_number } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Business name is required' });
    }

    const existing = await prisma.company.findUnique({ where: { userId } });

    let company;
    if (existing) {
      company = await prisma.company.update({
        where: { userId },
        data: {
          name,
          email: email || null,
          phone: phone || null,
          address1: address || null,
          businessNumber: tax_number || null
        }
      });
    } else {
      company = await prisma.company.create({
        data: {
          userId,
          name,
          email: email || null,
          phone: phone || null,
          address1: address || null,
          businessNumber: tax_number || null
        }
      });
    }

    res.status(201).json({
      id: company.id,
      name: company.name,
      email: company.email || '',
      phone: company.phone || '',
      address: company.address1 || '',
      tax_number: company.businessNumber || '',
      logo_url: company.logoUrl || null
    });
  } catch (error) {
    console.error('Create business profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update business profile
const updateBusinessProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name, email, phone, address, tax_number } = req.body;

    const existing = await prisma.company.findUnique({ where: { userId } });
    if (!existing) {
      return res.status(404).json({ error: 'Business profile not found' });
    }

    const company = await prisma.company.update({
      where: { userId },
      data: {
        name: name || existing.name,
        email: email !== undefined ? email : existing.email,
        phone: phone !== undefined ? phone : existing.phone,
        address1: address !== undefined ? address : existing.address1,
        businessNumber: tax_number !== undefined ? tax_number : existing.businessNumber
      }
    });

    res.json({
      id: company.id,
      name: company.name,
      email: company.email || '',
      phone: company.phone || '',
      address: company.address1 || '',
      tax_number: company.businessNumber || '',
      logo_url: company.logoUrl || null
    });
  } catch (error) {
    console.error('Update business profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getBusinessProfile, createBusinessProfile, updateBusinessProfile };
