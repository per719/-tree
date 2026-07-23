import { useState, useEffect } from 'react';
import { Users, MessageCircle, Heart, PenSquare, Send, Filter, Search } from 'lucide-react';
import { communityAPI } from '../services/api';
import type { Post } from '../types';
import { useAuth } from '../context/AuthContext';

export const CommunityPage = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPost, setNewPost] = useState({ title: '', content: '', language: '英语', tags: [] as string[] });
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [commentText, setCommentText] = useState('');

  const languages = ['英语', '日语', '韩语'];

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const params: { language?: string } = {};
        if (languageFilter) params.language = languageFilter;
        const res = await communityAPI.getAllPosts(params);
        setPosts(res.data);
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [languageFilter]);

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreatePost = async () => {
    try {
      await communityAPI.createPost(newPost);
      setShowCreateModal(false);
      setNewPost({ title: '', content: '', language: '英语', tags: [] });
      const res = await communityAPI.getAllPosts();
      setPosts(res.data);
    } catch (error) {
      console.error('Failed to create post:', error);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await communityAPI.likePost(postId);
      const res = await communityAPI.getAllPosts();
      setPosts(res.data);
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleAddComment = async () => {
    if (!selectedPost || !commentText.trim()) return;
    try {
      await communityAPI.addComment(selectedPost._id, { content: commentText });
      setCommentText('');
      const res = await communityAPI.getPostById(selectedPost._id);
      setSelectedPost(res.data);
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `${days}天前`;
    if (hours > 0) return `${hours}小时前`;
    if (minutes > 0) return `${minutes}分钟前`;
    return '刚刚';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">学习社区</h1>
          <p className="text-gray-500">与其他学习者交流分享</p>
        </div>
        {isAuthenticated && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <PenSquare className="w-5 h-5" />
            发布帖子
          </button>
        )}
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-12"
              placeholder="搜索帖子..."
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="input-field"
            >
              <option value="">全部语言</option>
              {languages.map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">加载中...</div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">还没有帖子，成为第一个发帖的人吧！</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <div
              key={post._id}
              onClick={() => setSelectedPost(post)}
              className="card cursor-pointer"
              style={{ cursor: 'pointer' }}
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                  {post.username.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium text-gray-800">{post.username}</span>
                    <span className="badge badge-primary">{post.language}</span>
                    <span className="text-sm text-gray-400">{formatDate(post.createdAt)}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">{post.title}</h3>
                  <p className="text-gray-600 line-clamp-2">{post.content}</p>
                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {post.tags.map((tag) => (
                        <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleLike(post._id);
                      }}
                      className="flex items-center gap-1 hover:text-red-500 transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span>{post.likes}</span>
                    </button>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.comments.length}</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">发布新帖子</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">标题</label>
                  <input
                    type="text"
                    value={newPost.title}
                    onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                    className="input-field"
                    placeholder="输入帖子标题..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">内容</label>
                  <textarea
                    value={newPost.content}
                    onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                    className="input-field resize-none"
                    rows={6}
                    placeholder="分享您的学习心得..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">语言</label>
                  <select
                    value={newPost.language}
                    onChange={(e) => setNewPost({ ...newPost, language: e.target.value })}
                    className="input-field"
                  >
                    {languages.map((lang) => (
                      <option key={lang} value={lang}>{lang}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">标签</label>
                  <input
                    type="text"
                    placeholder="输入标签，用逗号分隔"
                    onChange={(e) => setNewPost({ ...newPost, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) })}
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-4 mt-6">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={handleCreatePost}
                  className="btn-primary"
                >
                  发布
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedPost && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <button
                onClick={() => setSelectedPost(null)}
                className="text-gray-400 hover:text-gray-600 mb-4"
              >
                关闭
              </button>
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                  {selectedPost.username.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-gray-800">{selectedPost.username}</span>
                    <span className="badge badge-primary">{selectedPost.language}</span>
                  </div>
                  <span className="text-sm text-gray-400">{formatDate(selectedPost.createdAt)}</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{selectedPost.title}</h2>
              <p className="text-gray-600 whitespace-pre-wrap mb-6">{selectedPost.content}</p>
              {selectedPost.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-6">
                  {selectedPost.tags.map((tag) => (
                    <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-6 text-sm text-gray-500 mb-6">
                <button
                  onClick={() => handleLike(selectedPost._id)}
                  className="flex items-center gap-1 hover:text-red-500 transition-colors"
                >
                  <Heart className="w-4 h-4" />
                  <span>{selectedPost.likes}</span>
                </button>
                <span className="flex items-center gap-1">
                  <MessageCircle className="w-4 h-4" />
                  <span>{selectedPost.comments.length}</span>
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-800 mb-4">评论 ({selectedPost.comments.length})</h3>
              <div className="space-y-4 mb-6">
                {selectedPost.comments.map((comment) => (
                  <div key={comment._id} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {comment.username.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-800 text-sm">{comment.username}</span>
                        <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                      </div>
                      <p className="text-gray-600">{comment.content}</p>
                    </div>
                  </div>
                ))}
                {selectedPost.comments.length === 0 && (
                  <p className="text-center text-gray-400 py-4">暂无评论</p>
                )}
              </div>

              {isAuthenticated && (
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                    className="input-field flex-1"
                    placeholder="写下您的评论..."
                  />
                  <button
                    onClick={handleAddComment}
                    className="btn-primary flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    发送
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
