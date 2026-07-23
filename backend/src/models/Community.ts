import mongoose, { Document, Schema } from 'mongoose';

export interface IComment {
  _id?: string;
  userId: string;
  username: string;
  content: string;
  createdAt?: Date;
}

export interface IPost extends Document {
  userId: string;
  username: string;
  title: string;
  content: string;
  language: string;
  tags: string[];
  likes: number;
  comments: IComment[];
  createdAt: Date;
}

const CommentSchema: Schema = new Schema({
  userId: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const PostSchema: Schema = new Schema({
  userId: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  language: {
    type: String,
    required: true,
    enum: ['英语', '日语', '韩语'],
  },
  tags: [String],
  likes: {
    type: Number,
    default: 0,
  },
  comments: [CommentSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model<IPost>('Post', PostSchema);
