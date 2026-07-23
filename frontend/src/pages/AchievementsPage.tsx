import { useState, useEffect } from 'react';
import { Trophy, Star, Lock, Sparkles, Flame, BookOpen, Target } from 'lucide-react';
import { achievementsAPI } from '../services/api';
import type { Achievement } from '../types';
import { useAuth } from '../context/AuthContext';

export const AchievementsPage = () => {
  const { isAuthenticated } = useAuth();
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [userAchievements, setUserAchievements] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [allRes, userRes] = await Promise.all([
          achievementsAPI.getAll(),
          isAuthenticated ? achievementsAPI.getUserAchievements() : Promise.resolve({ data: { achievements: [] } }),
        ]);
        setAllAchievements(allRes.data);
        setUserAchievements(userRes.data.achievements.map((a: Achievement) => a._id));
      } catch (error) {
        console.error('Failed to fetch achievements:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated]);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return 'bg-gradient-to-br from-yellow-300 via-orange-400 to-red-500';
      case 'epic':
        return 'bg-gradient-to-br from-purple-300 via-pink-400 to-rose-500';
      case 'rare':
        return 'bg-gradient-to-br from-blue-300 via-cyan-400 to-teal-500';
      default:
        return 'bg-gray-100';
    }
  };

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case 'legendary':
        return 'border-yellow-400';
      case 'epic':
        return 'border-purple-400';
      case 'rare':
        return 'border-blue-400';
      default:
        return 'border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'streak':
        return <Flame className="w-5 h-5" />;
      case 'course':
        return <BookOpen className="w-5 h-5" />;
      case 'lesson':
        return <Target className="w-5 h-5" />;
      case 'score':
        return <Star className="w-5 h-5" />;
      case 'community':
        return <Sparkles className="w-5 h-5" />;
      default:
        return <Trophy className="w-5 h-5" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'streak':
        return '连续学习';
      case 'course':
        return '课程完成';
      case 'lesson':
        return '课时完成';
      case 'score':
        return '积分达成';
      case 'community':
        return '社区互动';
      default:
        return '其他';
    }
  };

  const groupedAchievements = {
    legendary: allAchievements.filter((a) => a.rarity === 'legendary'),
    epic: allAchievements.filter((a) => a.rarity === 'epic'),
    rare: allAchievements.filter((a) => a.rarity === 'rare'),
    common: allAchievements.filter((a) => a.rarity === 'common'),
  };

  const unlockedCount = userAchievements.length;
  const totalCount = allAchievements.length;

  if (loading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">成就系统</h1>
        <p className="text-gray-500">解锁成就，展示您的学习成果</p>
      </div>

      <div className="card text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <Trophy className="w-10 h-10 text-white" />
        </div>
        <h2 className="text-4xl font-bold text-gray-800 mb-2">
          {unlockedCount} <span className="text-gray-400">/ {totalCount}</span>
        </h2>
        <p className="text-gray-500">已解锁成就</p>
        <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden max-w-xs mx-auto">
          <div
            className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full"
            style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
          />
        </div>
      </div>

      {Object.entries(groupedAchievements).map(([rarity, achievements]) => {
        if (achievements.length === 0) return null;
        const rarityLabels: Record<string, string> = {
          legendary: '传说',
          epic: '史诗',
          rare: '稀有',
          common: '普通',
        };
        const rarityColors: Record<string, string> = {
          legendary: 'text-yellow-600',
          epic: 'text-purple-600',
          rare: 'text-blue-600',
          common: 'text-gray-600',
        };

        return (
          <div key={rarity}>
            <h2 className={`text-xl font-bold ${rarityColors[rarity]} mb-4 flex items-center gap-2`}>
              <span className="w-3 h-3 rounded-full bg-current" />
              {rarityLabels[rarity]}成就
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {achievements.map((achievement) => {
                const isUnlocked = userAchievements.includes(achievement._id);
                return (
                  <div
                    key={achievement._id}
                    className={`card border-2 ${getRarityBorder(achievement.rarity)} ${
                      isUnlocked ? '' : 'opacity-60'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl ${
                        isUnlocked ? getRarityColor(achievement.rarity) : 'bg-gray-100'
                      }`}>
                        {isUnlocked ? (
                          achievement.icon
                        ) : (
                          <Lock className="w-6 h-6 text-gray-400" />
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-800">{achievement.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-2">{achievement.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            {getTypeIcon(achievement.type)}
                            {getTypeLabel(achievement.type)}
                          </span>
                          <span className="text-xs text-yellow-600 font-medium">
                            +{achievement.xpReward} XP
                          </span>
                        </div>
                      </div>
                    </div>
                    {!isUnlocked && (
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <p className="text-xs text-gray-400">
                          条件: {achievement.condition.type}达到 {achievement.condition.value}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
