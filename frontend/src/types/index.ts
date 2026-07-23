export interface User {
  _id: string;
  id: string;
  email: string;
  username: string;
  nativeLanguage: string;
  targetLanguages: string[];
  level: string;
  totalXP: number;
  streak: number;
  achievements: string[];
  createdAt: string;
}

export interface Exercise {
  _id?: string;
  type: 'choice' | 'fill' | 'match' | 'speaking' | 'listening';
  question: string;
  options?: string[];
  answer: string | string[] | { [key: string]: string };
  explanation: string;
}

export interface Lesson {
  _id: string;
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  content: string;
  duration: number;
  order: number;
  exercises: Exercise[];
}

export interface Course {
  _id: string;
  title: string;
  language: string;
  level: string;
  description: string;
  coverImage: string;
  lessons: Lesson[];
  totalXP: number;
  estimatedHours: number;
  tags: string[];
  popularity: number;
  createdAt: string;
}

export interface LessonProgress {
  lessonId: string;
  completed: boolean;
  score: number;
  attempts: number;
  completedAt?: string;
  timeSpent: number;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: string[];
  totalScore: number;
  progress: number;
  startedAt: string;
  completedAt?: string;
}

export interface LearningProgress {
  _id: string;
  userId: string;
  language: string;
  courseProgress: CourseProgress[];
  lessonProgress: LessonProgress[];
  dailyGoal: number;
  weeklyGoal: number;
  totalLessonsCompleted: number;
  totalTimeSpent: number;
  lastStudyDate: string;
  studyStreak: number;
}

export interface Achievement {
  _id: string;
  title: string;
  description: string;
  icon: string;
  type: string;
  condition: {
    type: string;
    value: number;
  };
  xpReward: number;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Comment {
  _id: string;
  userId: string;
  username: string;
  content: string;
  createdAt: string;
}

export interface Post {
  _id: string;
  userId: string;
  username: string;
  title: string;
  content: string;
  language: string;
  tags: string[];
  likes: number;
  comments: Comment[];
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  username: string;
  nativeLanguage: string;
  targetLanguages: string[];
}
