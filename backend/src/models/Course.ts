import mongoose, { Document, Schema } from 'mongoose';

export interface ILesson extends Document {
  title: string;
  type: 'vocabulary' | 'grammar' | 'speaking' | 'listening';
  content: string;
  duration: number;
  order: number;
  exercises: IExercise[];
}

export interface IExercise {
  type: 'choice' | 'fill' | 'match' | 'speaking' | 'listening';
  question: string;
  options?: string[];
  answer: string | string[];
  explanation: string;
}

export interface ICourse extends Document {
  title: string;
  language: string;
  level: string;
  description: string;
  coverImage: string;
  lessons: ILesson[];
  totalXP: number;
  estimatedHours: number;
  tags: string[];
  popularity: number;
}

const ExerciseSchema: Schema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ['choice', 'fill', 'match', 'speaking', 'listening'],
  },
  question: {
    type: String,
    required: true,
  },
  options: [String],
  answer: {
    type: Schema.Types.Mixed,
    required: true,
  },
  explanation: {
    type: String,
    required: true,
  },
});

const LessonSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['vocabulary', 'grammar', 'speaking', 'listening'],
  },
  content: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  order: {
    type: Number,
    required: true,
  },
  exercises: [ExerciseSchema],
});

const CourseSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    required: true,
    enum: ['英语', '日语', '韩语'],
  },
  level: {
    type: String,
    required: true,
    enum: ['初级', '中级', '高级', '精通'],
  },
  description: {
    type: String,
    required: true,
  },
  coverImage: {
    type: String,
    default: '',
  },
  lessons: [LessonSchema],
  totalXP: {
    type: Number,
    required: true,
  },
  estimatedHours: {
    type: Number,
    required: true,
  },
  tags: [String],
  popularity: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

export default mongoose.model<ICourse>('Course', CourseSchema);
