const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/', itemController.getAll);
router.get('/recent', itemController.getRecent);
router.get('/:id', itemController.getOne);
router.post('/', itemController.create);
router.put('/:id', itemController.update);
router.delete('/:id', itemController.delete);

module.exports = router;
