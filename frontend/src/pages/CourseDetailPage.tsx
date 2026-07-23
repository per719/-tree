import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Globe, Clock, BookOpen, CheckCircle, Circle, Play, ChevronRight } from 'lucide-react';
import { coursesAPI, progressAPI } from '../services/api';
import type { Course, LearningProgress } from '../types';
import { useAuth } from '../context/AuthContext';

export const CourseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseRes] = await Promise.all([
          coursesAPI.getById(id!),
        ]);
        setCourse(courseRes.data);

        if (isAuthenticated) {
          const progressRes = await progressAPI.get();
          const progressData = progressRes.data;
          if (Array.isArray(progressData)) {
            setProgress(progressData[0] || null);
          } else {
            setProgress(progressData);
          }
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, isAuthenticated]);

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  if (!course) {
    return <div className="text-center py-12">课程不存在</div>;
  }

  const languageColors: Record<string, string> = {
    '英语': 'from-blue-500 to-blue-600',
    '日语': 'from-red-500 to-red-600',
    '韩语': 'from-purple-500 to-purple-600',
  };

  const levelColors: Record<string, string> = {
    '初级': 'bg-green-100 text-green-700',
    '中级': 'bg-yellow-100 text-yellow-700',
    '高级': 'bg-orange-100 text-orange-700',
    '精通': 'bg-purple-100 text-purple-700',
  };

  const lessonTypeLabels: Record<string, string> = {
    vocabulary: '单词记忆',
    grammar: '语法练习',
    speaking: '口语跟读',
    listening: '听力训练',
  };

  const lessonTypeColors: Record<string, string> = {
    vocabulary: 'bg-blue-100 text-blue-700',
    grammar: 'bg-green-100 text-green-700',
    speaking: 'bg-orange-100 text-orange-700',
    listening: 'bg-purple-100 text-purple-700',
  };

  const courseProgress = progress?.courseProgress.find((cp) => cp.courseId === course._id);
  const completedLessons = courseProgress?.completedLessons || [];

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/courses')}
        className="mb-6 flex items-center text-gray-600 hover:text-gray-800"
      >
        <ChevronRight className="w-4 h-4 rotate-180 mr-2" />
        返回课程列表
      </button>

      <div className={`bg-gradient-to-r ${languageColors[course.language]} rounded-3xl p-8 md:p-12 text-white mb-8`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className={`badge bg-white/20 text-white`}>{course.language}</span>
              <span className={`badge ${levelColors[course.level]}`}>{course.level}</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-white/80 text-lg mb-6">{course.description}</p>
            <div className="flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{course.estimatedHours} 小时</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                <span>{course.lessons.length} 节课</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                <span>{course.totalXP} XP</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center">
            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center">
              <Play className="w-12 h-12 text-white" />
            </div>
          </div>
        </div>
      </div>

      {courseProgress && (
        <div className="card mb-8">
          <h3 className="font-semibold text-gray-800 mb-4">学习进度</h3>
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-gray-500">完成进度</span>
            <span className="text-blue-600 font-medium">{courseProgress.progress}%</span>
          </div>
          <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${courseProgress.progress}%` }}
            />
          </div>
          <div className="mt-4 flex justify-between text-sm text-gray-500">
            <span>{completedLessons.length} / {course.lessons.length} 节课完成</span>
            <span>总得分: {courseProgress.totalScore}</span>
          </div>
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-800 mb-6">课程目录</h2>
      <div className="space-y-3">
        {course.lessons.map((lesson) => {
          const isCompleted = completedLessons.includes(lesson._id);
          return (
            <div
              key={lesson._id}
              onClick={() => {
                if (isAuthenticated) {
                  navigate(`/courses/${course._id}/lessons/${lesson._id}`);
                } else {
                  navigate('/login');
                }
              }}
              className={`card flex items-center justify-between cursor-pointer ${
                isCompleted ? 'border-green-200' : ''
              }`}
              style={{ cursor: 'pointer' }}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  {isCompleted ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-gray-400" />
                  )}
                </div>
                <div>
                  <h4 className="font-medium text-gray-800">{lesson.title}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`badge ${lessonTypeColors[lesson.type]}`}>
                      {lessonTypeLabels[lesson.type]}
                    </span>
                    <span className="text-sm text-gray-500">{lesson.duration} 分钟</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">{lesson.exercises.length} 练习</span>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-center">
        {isAuthenticated ? (
          <button
            onClick={() => {
              const firstLesson = course.lessons[0];
              navigate(`/courses/${course._id}/lessons/${firstLesson._id}`);
            }}
            className="btn-primary"
          >
            开始学习
          </button>
        ) : (
          <button
            onClick={() => navigate('/login')}
            className="btn-primary"
          >
            登录后开始学习
          </button>
        )}
      </div>
    </div>
  );
};
