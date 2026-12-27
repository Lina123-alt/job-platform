const router = require('express').Router();
const { getJobs, getJob, createJob, updateJob, deleteJob, mesOffres } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { jobSchema, jobUpdateSchema } = require('../validators/schemas');

router.get('/', getJobs);
router.get('/mine', protect, authorize('recruteur'), mesOffres);
router.get('/:id', getJob);
router.post('/', protect, authorize('recruteur'), validate(jobSchema), createJob);
router.put('/:id', protect, authorize('recruteur'), validate(jobUpdateSchema), updateJob);
router.delete('/:id', protect, authorize('recruteur'), deleteJob);

module.exports = router;
