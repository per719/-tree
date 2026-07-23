import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  email: string;
  password: string;
  username: string;
  avatar?: string;
  nativeLanguage: string;
  targetLanguages: string[];
  level: string;
  totalXP: number;
  streak: number;
  lastLogin: Date;
  achievements: string[];
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  username: {
    type: String,
    required: true,
    unique: true,
  },
  avatar: {
    type: String,
    default: '',
  },
  nativeLanguage: {
    type: String,
    required: true,
    enum: ['中文', 'English', '日本語', '한국어'],
  },
  targetLanguages: {
    type: [String],
    required: true,
    enum: ['英语', '日语', '韩语'],
  },
  level: {
    type: String,
    default: '初级',
    enum: ['初级', '中级', '高级', '精通'],
  },
  totalXP: {
    type: Number,
    default: 0,
  },
  streak: {
    type: Number,
    default: 0,
  },
  lastLogin: {
    type: Date,
    default: Date.now,
  },
  achievements: {
    type: [String],
    default: [],
  },
}, {
  timestamps: true,
});

UserSchema.pre<IUser>('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
