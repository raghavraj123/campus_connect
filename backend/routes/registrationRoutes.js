import express from 'express';
import { markAttendance } from '../controllers/adminController.js';
import {
  cancelRegistration,
  checkRegistrationClash,
  createRegistration,
  getMyRegistrations,
  getRegistrationById,
} from '../controllers/registrationController.js';
import { csrfProtect, protect, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, csrfProtect);

router.post('/check-clash', checkRegistrationClash);
router.get('/me', getMyRegistrations);
router.post('/', createRegistration);
router.get('/:id', getRegistrationById);
router.patch('/:id/cancel', cancelRegistration);
router.patch('/:id/attendance', requireAdmin, markAttendance);

export default router;

