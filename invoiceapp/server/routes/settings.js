const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', settingsController.get);
router.put('/', settingsController.update);

module.exports = router;
