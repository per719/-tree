import { Request, Response } from 'express';
import LearningProgress from '../models/LearningProgress';
import Course from '../models/Course';
import User from '../models/User';
import Achievement from '../models/Achievement';

export const getProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const { language } = req.query;
    let progress;

    if (language) {
      progress = await LearningProgress.findOne({
        userId: req.user?.userId,
        language,
      });
    } else {
      progress = await LearningProgress.find({ userId: req.user?.userId });
    }

    if (!progress) {
      res.status(404).json({ message: 'Progress not found' });
      return;
    }

    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateLessonProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const { courseId, lessonId, score, completed, timeSpent } = req.body;

    let progress = await LearningProgress.findOne({
      userId: req.user?.userId,
    });

    if (!progress) {
      const course = await Course.findById(courseId);
      if (!course) {
        res.status(404).json({ message: 'Course not found' });
        return;
      }
      progress = new LearningProgress({
        userId: req.user?.userId!,
        language: course.language,
      });
    }

    const existingLessonProgress = progress.lessonProgress.find(
      (lp) => lp.lessonId === lessonId
    );

    if (existingLessonProgress) {
      existingLessonProgress.score = Math.max(existingLessonProgress.score, score);
      existingLessonProgress.attempts += 1;
      if (completed) {
        existingLessonProgress.completed = true;
        existingLessonProgress.completedAt = new Date();
      }
      existingLessonProgress.timeSpent += timeSpent;
    } else {
      progress.lessonProgress.push({
        lessonId,
        completed,
        score,
        attempts: 1,
        completedAt: completed ? new Date() : undefined,
        timeSpent,
      });
    }

    let courseProgress = progress.courseProgress.find(
      (cp) => cp.courseId === courseId
    );

    if (!courseProgress) {
      const course = await Course.findById(courseId);
      courseProgress = {
        courseId,
        completedLessons: [],
        totalScore: 0,
        progress: 0,
        startedAt: new Date(),
      };
      progress.courseProgress.push(courseProgress);
    }

    if (courseProgress && completed && !courseProgress.completedLessons.includes(lessonId)) {
      courseProgress.completedLessons.push(lessonId);
    }

    const course = await Course.findById(courseId);
    if (course && courseProgress) {
      courseProgress.progress = Math.round(
        (courseProgress.completedLessons.length / course.lessons.length) * 100
      );
      courseProgress.totalScore += score;

      if (courseProgress.progress === 100 && !courseProgress.completedAt) {
        courseProgress.completedAt = new Date();
      }
    }

    progress.totalTimeSpent += timeSpent;
    if (completed) {
      progress.totalLessonsCompleted += 1;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const lastStudy = new Date(progress.lastStudyDate);
    lastStudy.setHours(0, 0, 0, 0);

    if (today.getTime() !== lastStudy.getTime()) {
      const diffTime = Math.abs(today.getTime() - lastStudy.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        progress.studyStreak += 1;
      } else {
        progress.studyStreak = 1;
      }
      progress.lastStudyDate = new Date();
    }

    await progress.save();

    const user = await User.findById(req.user?.userId);
    if (user) {
      const xpGain = completed ? 100 + score : Math.floor(score / 2);
      user.totalXP += xpGain;

      if (user.totalXP >= 1000 && user.level === '初级') user.level = '中级';
      else if (user.totalXP >= 3000 && user.level === '中级') user.level = '高级';
      else if (user.totalXP >= 6000 && user.level === '高级') user.level = '精通';

      await checkAchievements(user, progress);
      await user.save();
    }

    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

const checkAchievements = async (user: any, progress: any): Promise<void> => {
  const achievements = await Achievement.find();

  for (const achievement of achievements) {
    if (user.achievements.includes(achievement._id.toString())) continue;

    let unlocked = false;

    switch (achievement.type) {
      case 'streak':
        if (progress.studyStreak >= achievement.condition.value) unlocked = true;
        break;
      case 'lesson':
        if (progress.totalLessonsCompleted >= achievement.condition.value) unlocked = true;
        break;
      case 'course':
        const completedCourses = progress.courseProgress.filter(
          (cp: any) => cp.progress === 100
        ).length;
        if (completedCourses >= achievement.condition.value) unlocked = true;
        break;
      case 'score':
        if (user.totalXP >= achievement.condition.value) unlocked = true;
        break;
    }

    if (unlocked) {
      user.achievements.push(achievement._id.toString());
      user.totalXP += achievement.xpReward;
    }
  }
};

export const updateGoals = async (req: Request, res: Response): Promise<void> => {
  try {
    const { dailyGoal, weeklyGoal } = req.body;

    const progress = await LearningProgress.findOne({ userId: req.user?.userId });
    if (!progress) {
      res.status(404).json({ message: 'Progress not found' });
      return;
    }

    if (dailyGoal) progress.dailyGoal = dailyGoal;
    if (weeklyGoal) progress.weeklyGoal = weeklyGoal;

    await progress.save();
    res.status(200).json(progress);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

export const getRecommendations = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.user?.userId);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    const progress = await LearningProgress.findOne({ userId: req.user?.userId });

    const completedCourseIds = progress?.courseProgress
      .filter((cp: any) => cp.progress === 100)
      .map((cp: any) => cp.courseId) || [];

    const recommendations = await Course.find({
      language: { $in: user.targetLanguages },
      _id: { $nin: completedCourseIds },
    })
      .sort({ popularity: -1 })
      .limit(5);

    res.status(200).json(recommendations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
