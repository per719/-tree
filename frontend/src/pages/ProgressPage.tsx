import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Clock, Target, Flame, BookOpen, Calendar, TrendingUp } from 'lucide-react';
import { progressAPI, coursesAPI } from '../services/api';
import type { LearningProgress, Course } from '../types';
import { useAuth } from '../context/AuthContext';

export const ProgressPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const fetchData = async () => {
      try {
        const [progressRes, coursesRes] = await Promise.all([
          progressAPI.get(),
          coursesAPI.getAll(),
        ]);
        const progressData = progressRes.data;
        if (Array.isArray(progressData)) {
          setProgress(progressData[0] || null);
        } else {
          setProgress(progressData);
        }
        setCourses(coursesRes.data);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, navigate]);

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}小时${mins}分钟`;
    }
    return `${mins}分钟`;
  };

  const getCourseById = (id: string) => {
    return courses.find((c) => c._id === id);
  };

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">学习进度</h1>
        <p className="text-gray-500">追踪您的学习成果和目标完成情况</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Flame className="w-6 h-6 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{progress?.studyStreak || user?.streak || 0}</p>
          <p className="text-sm text-gray-500">连续学习天数</p>
        </div>
        <div className="card text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Clock className="w-6 h-6 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{formatTime(progress?.totalTimeSpent || 0)}</p>
          <p className="text-sm text-gray-500">总学习时长</p>
        </div>
        <div className="card text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{progress?.totalLessonsCompleted || 0}</p>
          <p className="text-sm text-gray-500">完成课程数</p>
        </div>
        <div className="card text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-3">
            <Target className="w-6 h-6 text-white" />
          </div>
          <p className="text-2xl font-bold text-gray-800">{user?.totalXP || 0}</p>
          <p className="text-sm text-gray-500">总积分</p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-bold text-gray-800">学习目标</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">每日目标</span>
              <span className="text-blue-600 font-medium">{progress?.dailyGoal || 30} 分钟</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                style={{ width: '60%' }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">今日已学习 18 分钟</p>
          </div>
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">每周目标</span>
              <span className="text-blue-600 font-medium">{progress?.weeklyGoal || 150} 分钟</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                style={{ width: '85%' }}
              />
            </div>
            <p className="text-sm text-gray-500 mt-2">本周已学习 128 分钟</p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-bold text-gray-800">课程进度</h2>
        </div>
        {progress?.courseProgress.length === 0 ? (
          <p className="text-center text-gray-500 py-8">还没有开始学习任何课程</p>
        ) : (
          <div className="space-y-4">
            {progress?.courseProgress.map((cp) => {
              const course = getCourseById(cp.courseId);
              if (!course) return null;
              return (
                <div key={cp.courseId} className="p-4 bg-gray-50 rounded-xl">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-800">{course.title}</h3>
                      <p className="text-sm text-gray-500">{course.language} · {course.level}</p>
                    </div>
                    <span className="text-lg font-bold text-blue-600">{cp.progress}%</span>
                  </div>
                  <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${cp.progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-2 text-sm text-gray-500">
                    <span>{cp.completedLessons.length} / {course.lessons.length} 节课</span>
                    <span>总得分: {cp.totalScore}</span>
                  </div>
                  {cp.progress < 100 && (
                    <button
                      onClick={() => navigate(`/courses/${course._id}`)}
                      className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                    >
                      继续学习
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6">
          <BarChart3 className="w-6 h-6 text-orange-600" />
          <h2 className="text-xl font-bold text-gray-800">学习统计</h2>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {['周一', '周二', '周三', '周四', '周五', '周六', '周日'].map((day) => (
            <div key={day} className="text-center">
              <div className="text-xs text-gray-500 mb-2">{day}</div>
              <div className="flex flex-col items-center gap-1">
                {[1, 2, 3, 4, 5].map((h) => (
                  <div
                    key={h}
                    className={`w-8 h-2 rounded-full ${
                      Math.random() > 0.3 ? 'bg-blue-400' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-end mt-4 text-sm text-gray-500">
          <span className="flex items-center gap-2">
            <span className="w-3 h-3 bg-blue-400 rounded-full" />
            有学习
          </span>
          <span className="flex items-center gap-2 ml-4">
            <span className="w-3 h-3 bg-gray-200 rounded-full" />
            无学习
          </span>
        </div>
      </div>
    </div>
  );
};
