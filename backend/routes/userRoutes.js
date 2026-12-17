import express from 'express';
import {
  getEventPassport,
  getRecommendations,
  getSavedEvents,
  getUserProfile,
  removeSavedEvent,
  saveEvent,
  updateUserProfile,
} from '../controllers/userController.js';
import { csrfProtect, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, csrfProtect);

router.get('/me', getUserProfile);
router.put('/me', updateUserProfile);
router.get('/me/passport', getEventPassport);
router.get('/me/recommendations', getRecommendations);
router.get('/me/saved-events', getSavedEvents);
router.post('/me/saved-events/:eventId', saveEvent);
router.delete('/me/saved-events/:eventId', removeSavedEvent);

export default router;

