import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import LearningProgress from '../models/LearningProgress';

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, username, nativeLanguage, targetLanguages } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      res.status(400).json({ message: 'Username already taken' });
      return;
    }

    const user = new User({
      email,
      password,
      username,
      nativeLanguage,
      targetLanguages,
    });

    await user.save();

    for (const lang of targetLanguages) {
      const progress = new LearningProgress({
        userId: user._id,
        language: lang,
      });
      await progress.save();
    }

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        nativeLanguage: user.nativeLanguage,
        targetLanguages: user.targetLanguages,
        level: user.level,
        totalXP: user.totalXP,
        streak: user.streak,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(400).json({ message: 'Invalid credentials' });
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastLogin = new Date(user.lastLogin);
    lastLogin.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(today.getTime() - lastLogin.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      user.streak += 1;
    } else if (diffDays > 1) {
      user.streak = 1;
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        nativeLanguage: user.nativeLanguage,
        targetLanguages: user.targetLanguages,
        level: user.level,
        totalXP: user.totalXP,
        streak: user.streak,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId).select('-password');
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const updates = req.body;
    if (updates.password) {
      res.status(400).json({ message: 'Cannot update password through this endpoint' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      req.user?.userId,
      updates,
      { new: true }
    ).select('-password');

    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
