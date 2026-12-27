const router = require('express').Router();
const { getMe, updateMe, uploadCV } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { profileSchema } = require('../validators/schemas');

router.get('/me', protect, getMe);
router.put('/me', protect, validate(profileSchema), updateMe);
router.post('/me/cv', protect, upload.uploadCV, uploadCV);

module.exports = router;
