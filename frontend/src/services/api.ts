import axios from 'axios';
import type { User, Course, LearningProgress, Achievement, Post, RegisterCredentials, LoginCredentials } from '../types';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (credentials: RegisterCredentials) => api.post('/auth/register', credentials),
  login: (credentials: LoginCredentials) => api.post('/auth/login', credentials),
  getMe: () => api.get<User>('/auth/me'),
  updateMe: (data: Partial<User>) => api.put('/auth/me', data),
};

export const coursesAPI = {
  getAll: (params?: { language?: string; level?: string }) => api.get<Course[]>('/courses', { params }),
  getById: (id: string) => api.get<Course>(`/courses/${id}`),
  getLessons: (id: string) => api.get<Course['lessons']>(`/courses/${id}/lessons`),
  getLessonById: (courseId: string, lessonId: string) => api.get<Course['lessons'][0]>(`/courses/${courseId}/lessons/${lessonId}`),
};

export const progressAPI = {
  get: (params?: { language?: string }) => api.get<LearningProgress | LearningProgress[]>('/progress', { params }),
  updateLesson: (data: { courseId: string; lessonId: string; score: number; completed: boolean; timeSpent: number }) =>
    api.put('/progress/lesson', data),
  updateGoals: (data: { dailyGoal?: number; weeklyGoal?: number }) => api.put('/progress/goals', data),
  getRecommendations: () => api.get<Course[]>('/progress/recommendations'),
};

export const achievementsAPI = {
  getAll: () => api.get<Achievement[]>('/achievements'),
  getUserAchievements: () => api.get<{ achievements: Achievement[]; total: number }>('/achievements/user'),
};

export const communityAPI = {
  getAllPosts: (params?: { language?: string }) => api.get<Post[]>('/community', { params }),
  getPostById: (id: string) => api.get<Post>(`/community/${id}`),
  createPost: (data: { title: string; content: string; language: string; tags: string[] }) =>
    api.post('/community', data),
  updatePost: (id: string, data: Partial<Post>) => api.put(`/community/${id}`, data),
  deletePost: (id: string) => api.delete(`/community/${id}`),
  likePost: (id: string) => api.post(`/community/${id}/like`),
  addComment: (id: string, data: { content: string }) => api.post(`/community/${id}/comments`, data),
  deleteComment: (id: string, commentId: string) => api.delete(`/community/${id}/comments/${commentId}`),
};

export default api;
