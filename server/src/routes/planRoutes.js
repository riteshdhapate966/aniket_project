import { Router } from 'express';
import { createPlan, getPlans, getPlan, deletePlan } from '../controllers/planController.js';
import protect from '../middleware/auth.js';

const router = Router();

// Every plan route requires a valid JWT.
router.use(protect);

router.route('/').get(getPlans);
router.post('/generate', createPlan);
router.route('/:id').get(getPlan).delete(deletePlan);

export default router;
