const router = require('express').Router();
const c = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const { applySchema, statusSchema } = require('../validators/schemas');

router.post('/jobs/:id/apply', protect, authorize('candidat'), upload.uploadCV, validate(applySchema), c.apply);
router.get('/applications/me', protect, authorize('candidat'), c.mesCandidatures);
router.get('/jobs/:id/applications', protect, authorize('recruteur'), c.candidaturesOffre);
router.put('/applications/:id/status', protect, authorize('recruteur'), validate(statusSchema), c.changerStatut);

module.exports = router;
