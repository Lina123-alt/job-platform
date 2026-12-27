const router = require('express').Router();
const { getCV } = require('../controllers/fileController');
const { protect } = require('../middleware/auth');

router.get('/cv/:filename', protect, getCV);

module.exports = router;
