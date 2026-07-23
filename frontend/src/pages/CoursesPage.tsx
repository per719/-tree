import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Clock, Search, Filter, ChevronRight } from 'lucide-react';
import { coursesAPI } from '../services/api';
import type { Course } from '../types';

export const CoursesPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<string>('');

  const languages = ['英语', '日语', '韩语'];
  const levels = ['初级', '中级', '高级', '精通'];

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const params: { language?: string; level?: string } = {};
        if (languageFilter) params.language = languageFilter;
        if (levelFilter) params.level = levelFilter;

        const res = await coursesAPI.getAll(params);
        setCourses(res.data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [languageFilter, levelFilter]);

  const filteredCourses = courses.filter((course) =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
    <div>
      <h1 className="text-3xl font-bold text-gray-800 mb-2">课程中心</h1>
      <p className="text-gray-500 mb-8">探索丰富的语言学习课程</p>

      <div className="mb-8 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-12 w-full"
            placeholder="搜索课程..."
          />
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">语言</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLanguageFilter('')}
                className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                  !languageFilter
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'
                }`}
              >
                全部
              </button>
              {languages.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguageFilter(languageFilter === lang ? '' : lang)}
                  className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                    languageFilter === lang
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">难度</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setLevelFilter('')}
                className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                  !levelFilter
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'
                }`}
              >
                全部
              </button>
              {levels.map((level) => (
                <button
                  key={level}
                  onClick={() => setLevelFilter(levelFilter === level ? '' : level)}
                  className={`px-4 py-2 rounded-lg border transition-all duration-200 ${
                    levelFilter === level
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-600 hover:border-blue-300'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">加载中...</div>
      ) : filteredCourses.length === 0 ? (
        <div className="text-center py-12">
          <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">没有找到匹配的课程</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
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
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">{course.lessons.length} 节课</span>
                <button className="text-blue-600 hover:text-blue-700 flex items-center">
                  开始学习 <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
