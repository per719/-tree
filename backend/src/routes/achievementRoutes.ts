import express from 'express';
import {
  getAllAchievements,
  getUserAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
} from '../controllers/achievementController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/', getAllAchievements);
router.get('/user', authenticate, getUserAchievements);
router.post('/', authenticate, createAchievement);
router.put('/:id', authenticate, updateAchievement);
router.delete('/:id', authenticate, deleteAchievement);

export default router;
