import express from 'express';
import { getAdminEvents, getAdminStats } from '../controllers/adminController.js';
import { csrfProtect, protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, csrfProtect, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/events', getAdminEvents);

export default router;

