import express from 'express';
import { register, login, getUser, updateUser } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authenticate, getUser);
router.put('/me', authenticate, updateUser);

export default router;
