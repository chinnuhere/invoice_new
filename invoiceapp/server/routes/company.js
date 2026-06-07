const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', companyController.get);
router.put('/', companyController.update);

module.exports = router;
