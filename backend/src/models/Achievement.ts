import mongoose, { Document, Schema } from 'mongoose';

export interface IAchievement extends Document {
  title: string;
  description: string;
  icon: string;
  type: string;
  condition: {
    type: string;
    value: number;
  };
  xpReward: number;
  rarity: string;
}

const AchievementSchema: Schema = new Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: ['streak', 'course', 'lesson', 'score', 'community'],
  },
  condition: {
    type: {
      type: String,
      required: true,
    },
    value: {
      type: Number,
      required: true,
    },
  },
  xpReward: {
    type: Number,
    required: true,
  },
  rarity: {
    type: String,
    required: true,
    enum: ['common', 'rare', 'epic', 'legendary'],
  },
});

export default mongoose.model<IAchievement>('Achievement', AchievementSchema);
