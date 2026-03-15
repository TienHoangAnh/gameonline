const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score.controller');
const auth = require('../middleware/auth.middleware');

// Public scores (can also pass username in body for guests)
router.post('/', auth, scoreController.createScore);
router.get('/:gameId', scoreController.getScoresByGame);

module.exports = router;

