const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profile.controller');
const auth = require('../middleware/auth.middleware');

router.use(auth);

router.get('/', profileController.getProfile);
router.patch('/', profileController.updateProfile);
router.get('/history', profileController.getHistory);
router.delete('/history', profileController.clearHistory);
router.get('/favorites', profileController.getFavorites);
router.post('/favorites', profileController.addFavorite);
router.delete('/favorites/:gameId', profileController.removeFavorite);

module.exports = router;
