import { Request, Response } from 'express';
import Achievement from '../models/Achievement';
import User from '../models/User';

export const getAllAchievements = async (req: Request, res: Response): Promise<void> => {
  try {
    const achievements = await Achievement.find();
    res.status(200).json(achievements);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getUserAchievements = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const achievements = await Achievement.find({
      _id: { $in: user.achievements },
    });

    res.status(200).json({
      achievements,
      total: achievements.length,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const createAchievement = async (req: Request, res: Response): Promise<void> => {
  try {
    const achievement = new Achievement(req.body);
    await achievement.save();
    res.status(201).json(achievement);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateAchievement = async (req: Request, res: Response): Promise<void> => {
  try {
    const achievement = await Achievement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!achievement) {
      res.status(404).json({ message: 'Achievement not found' });
      return;
    }
    res.status(200).json(achievement);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteAchievement = async (req: Request, res: Response): Promise<void> => {
  try {
    const achievement = await Achievement.findByIdAndDelete(req.params.id);
    if (!achievement) {
      res.status(404).json({ message: 'Achievement not found' });
      return;
    }
    res.status(200).json({ message: 'Achievement deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
