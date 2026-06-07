const prisma = require('../db');

async function getCompany(req, res, next) {
  try {
    const company = await prisma.company.findUnique({
      where: { userId: req.user.id }
    });

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    return res.json(company);
  } catch (error) {
    next(error);
  }
}

async function updateCompany(req, res, next) {
  try {
    const fields = req.body;

    delete fields.userId;
    delete fields.id;

    const company = await prisma.company.upsert({
      where: { userId: req.user.id },
      update: fields,
      create: {
        userId: req.user.id,
        name: fields.name || "My Business",
        ...fields
      }
    });

    return res.json(company);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  get: getCompany,
  update: updateCompany
};
