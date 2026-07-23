import express from 'express';
import {
  getProgress,
  updateLessonProgress,
  updateGoals,
  getRecommendations,
} from '../controllers/progressController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/', authenticate, getProgress);
router.put('/lesson', authenticate, updateLessonProgress);
router.put('/goals', authenticate, updateGoals);
router.get('/recommendations', authenticate, getRecommendations);

export default router;
