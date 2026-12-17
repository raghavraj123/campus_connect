import express from 'express';
import { getEventParticipants } from '../controllers/adminController.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent,
  updateEventStatus,
} from '../controllers/eventController.js';
import {
  csrfProtect,
  optionalAuth,
  protect,
  requireAdmin,
} from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getEvents);
router.get('/:id/participants', protect, requireAdmin, getEventParticipants);
router.get('/:id', optionalAuth, getEventById);

router.post('/', protect, csrfProtect, requireAdmin, createEvent);
router.put('/:id', protect, csrfProtect, requireAdmin, updateEvent);
router.patch('/:id/status', protect, csrfProtect, requireAdmin, updateEventStatus);
router.delete('/:id', protect, csrfProtect, requireAdmin, deleteEvent);

export default router;

