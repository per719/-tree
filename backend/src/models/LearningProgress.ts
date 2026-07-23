import mongoose, { Document, Schema } from 'mongoose';

export interface ILessonProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  attempts: number;
  completedAt?: Date;
  timeSpent: number;
}

export interface ICourseProgress {
  courseId: string;
  completedLessons: string[];
  totalScore: number;
  progress: number;
  startedAt: Date;
  completedAt?: Date;
}

export interface ILearningProgress extends Document {
  userId: string;
  language: string;
  courseProgress: ICourseProgress[];
  lessonProgress: ILessonProgress[];
  dailyGoal: number;
  weeklyGoal: number;
  totalLessonsCompleted: number;
  totalTimeSpent: number;
  lastStudyDate: Date;
  studyStreak: number;
}

const LessonProgressSchema: Schema = new Schema({
  lessonId: {
    type: String,
    required: true,
  },
  completed: {
    type: Boolean,
    default: false,
  },
  score: {
    type: Number,
    default: 0,
  },
  attempts: {
    type: Number,
    default: 0,
  },
  completedAt: Date,
  timeSpent: {
    type: Number,
    default: 0,
  },
});

const CourseProgressSchema: Schema = new Schema({
  courseId: {
    type: String,
    required: true,
  },
  completedLessons: [String],
  totalScore: {
    type: Number,
    default: 0,
  },
  progress: {
    type: Number,
    default: 0,
  },
  startedAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: Date,
});

const LearningProgressSchema: Schema = new Schema({
  userId: {
    type: String,
    required: true,
    unique: true,
  },
  language: {
    type: String,
    required: true,
    enum: ['英语', '日语', '韩语'],
  },
  courseProgress: [CourseProgressSchema],
  lessonProgress: [LessonProgressSchema],
  dailyGoal: {
    type: Number,
    default: 30,
  },
  weeklyGoal: {
    type: Number,
    default: 150,
  },
  totalLessonsCompleted: {
    type: Number,
    default: 0,
  },
  totalTimeSpent: {
    type: Number,
    default: 0,
  },
  lastStudyDate: {
    type: Date,
    default: Date.now,
  },
  studyStreak: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

export default mongoose.model<ILearningProgress>('LearningProgress', LearningProgressSchema);
