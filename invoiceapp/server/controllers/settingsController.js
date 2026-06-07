const prisma = require('../db');

async function getSettings(req, res, next) {
  try {
    const settings = await prisma.settings.findUnique({
      where: { userId: req.user.id }
    });

    if (!settings) {
      return res.status(404).json({ message: 'Settings not found' });
    }

    return res.json(settings);
  } catch (error) {
    next(error);
  }
}

async function updateSettings(req, res, next) {
  try {
    const fields = req.body;

    delete fields.userId;
    delete fields.id;

    if (fields.invoiceCounter !== undefined) fields.invoiceCounter = parseInt(fields.invoiceCounter);
    if (fields.dueDays !== undefined && fields.dueDays !== null) fields.dueDays = parseInt(fields.dueDays);

    const settings = await prisma.settings.upsert({
      where: { userId: req.user.id },
      update: fields,
      create: {
        userId: req.user.id,
        ...fields
      }
    });

    return res.json(settings);
  } catch (error) {
    next(error);
  }
}

module.exports = {
  get: getSettings,
  update: updateSettings
};
