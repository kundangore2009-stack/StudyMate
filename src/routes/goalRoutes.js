
const express = require('express');
const router = express.Router();

const goalController = require('../controllers/goalController');
const requireAuth = require('../middleware/authMiddleware');

router.use(requireAuth);

router.get('/', goalController.getGoals);
router.post('/', goalController.addGoal);
router.put('/:id', goalController.updateGoal);
router.delete('/:id', goalController.deleteGoal);

module.exports = router;
