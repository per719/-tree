import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, BookOpen, Trophy, Flame, Clock, Target, ChevronRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { coursesAPI, progressAPI, achievementsAPI } from '../services/api';
import type { Course, Achievement } from '../types';

export const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [recommendations, setRecommendations] = useState<Course[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [coursesRes, achievementsRes] = await Promise.all([
          coursesAPI.getAll(),
          achievementsAPI.getAll(),
        ]);
        setCourses(coursesRes.data.slice(0, 6));
        setAchievements(achievementsRes.data.slice(0, 4));

        if (isAuthenticated) {
          const recRes = await progressAPI.getRecommendations();
          setRecommendations(recRes.data.slice(0, 3));
        }
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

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

  return (
    <div className="space-y-12">
      <section className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 md:p-12 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            开启您的语言学习之旅
          </h1>
          <p className="text-lg md:text-xl text-blue-100 mb-8 max-w-2xl">
            沉浸式学习体验，支持英语、日语、韩语等多语种。分级课程体系，互动式学习模块，助您高效掌握新语言。
          </p>
          {isAuthenticated ? (
            <button
              onClick={() => navigate('/courses')}
              className="bg-white text-blue-600 font-semibold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors duration-200"
            >
              继续学习
            </button>
          ) : (
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate('/register')}
                className="bg-white text-blue-600 font-semibold px-8 py-4 rounded-xl hover:bg-blue-50 transition-colors duration-200"
              >
                免费注册
              </button>
              <button
                onClick={() => navigate('/courses')}
                className="border-2 border-white text-white font-semibold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors duration-200"
              >
                浏览课程
              </button>
            </div>
          )}
        </div>
      </section>

      {isAuthenticated && user && (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{user.streak}</p>
            <p className="text-sm text-gray-500">连续学习天数</p>
          </div>
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Target className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{user.totalXP}</p>
            <p className="text-sm text-gray-500">总积分</p>
          </div>
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{user.level}</p>
            <p className="text-sm text-gray-500">当前等级</p>
          </div>
          <div className="card text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <p className="text-2xl font-bold text-gray-800">{user.achievements.length}</p>
            <p className="text-sm text-gray-500">获得成就</p>
          </div>
        </section>
      )}

      {isAuthenticated && recommendations.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
              <Sparkles className="w-6 h-6 text-yellow-500 mr-2" />
              为您推荐
            </h2>
            <button
              onClick={() => navigate('/courses')}
              className="text-blue-600 hover:text-blue-700 flex items-center"
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {recommendations.map((course) => (
              <div
                key={course._id}
                onClick={() => navigate(`/courses/${course._id}`)}
                className="card cursor-pointer"
                style={{ cursor: 'pointer' }}
              >
                <div className={`h-32 bg-gradient-to-br ${languageColors[course.language]} rounded-xl mb-4 flex items-center justify-center`}>
                  <Globe className="w-12 h-12 text-white/80" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`badge ${levelColors[course.level]}`}>
                    {course.level}
                  </span>
                  <span className="text-sm text-gray-500">{course.language}</span>
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {course.estimatedHours}小时
                  </span>
                  <span className="text-blue-600 font-medium">{course.totalXP} XP</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">热门课程</h2>
          <button
            onClick={() => navigate('/courses')}
            className="text-blue-600 hover:text-blue-700 flex items-center"
          >
            查看全部 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12">加载中...</div>
          ) : (
            courses.map((course) => (
              <div
                key={course._id}
                onClick={() => navigate(`/courses/${course._id}`)}
                className="card cursor-pointer"
                style={{ cursor: 'pointer' }}
              >
                <div className={`h-32 bg-gradient-to-br ${languageColors[course.language]} rounded-xl mb-4 flex items-center justify-center`}>
                  <Globe className="w-12 h-12 text-white/80" />
                </div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`badge ${levelColors[course.level]}`}>
                    {course.level}
                  </span>
                  <span className="text-sm text-gray-500">{course.language}</span>
                </div>
                <h3 className="font-semibold text-gray-800 mb-2">{course.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-500 flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    {course.estimatedHours}小时
                  </span>
                  <span className="text-blue-600 font-medium">{course.totalXP} XP</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">成就徽章</h2>
          <button
            onClick={() => navigate('/achievements')}
            className="text-blue-600 hover:text-blue-700 flex items-center"
          >
            查看全部 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {achievements.map((achievement) => (
            <div key={achievement._id} className="card text-center">
              <div className={`w-16 h-16 mx-auto mb-3 rounded-full flex items-center justify-center text-3xl ${
                achievement.rarity === 'legendary' ? 'bg-gradient-to-br from-yellow-300 to-orange-400' :
                achievement.rarity === 'epic' ? 'bg-gradient-to-br from-purple-300 to-pink-400' :
                achievement.rarity === 'rare' ? 'bg-gradient-to-br from-blue-300 to-cyan-400' :
                'bg-gray-100'
              }`}>
                {achievement.icon}
              </div>
              <h3 className="font-semibold text-gray-800 text-sm">{achievement.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{achievement.xpReward} XP</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
