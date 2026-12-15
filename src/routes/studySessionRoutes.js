
const express = require('express');
const router = express.Router();

const studySessionController =
    require('../controllers/studySessionController');

const requireAuth = require('../middleware/authMiddleware');

router.use(requireAuth);

router.get('/', studySessionController.getSessions);
router.post('/', studySessionController.addSession);
router.delete('/:id', studySessionController.deleteSession);

module.exports = router;
