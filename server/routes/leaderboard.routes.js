const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/score.controller');

router.get('/:gameId', scoreController.getLeaderboard);

module.exports = router;

