import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { db } from '../lib/supabase';
import { PostSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { Heart, MessageSquare, Bookmark, Share2, Image, Send, Filter, Globe, BookOpen, GraduationCap, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Post, Comment } from '../lib/mockSupabase';

export const FeedPage: React.FC = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'students' | 'teachers'>('all');
  
  // Post Creator State
  const [newContent, setNewContent] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submittingPost, setSubmittingPost] = useState(false);

  // Active commenting states
  const [activeCommentsPostId, setActiveCommentsPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});
  const [commentInputMap, setCommentInputMap] = useState<Record<string, string>>({});
  const [likedPostsMap, setLikedPostsMap] = useState<Record<string, boolean>>({});
  const [bookmarkedPostsMap, setBookmarkedPostsMap] = useState<Record<string, boolean>>({});

  const loadFeed = async () => {
    try {
      const feedPosts = (await db.getPosts()) || [];
      setPosts(feedPosts);

      // Check liked and bookmarked states for current user
      const likedState: Record<string, boolean> = {};
      const bookmarkedState: Record<string, boolean> = {};
      for (const p of feedPosts) {
        if (p && p.id) {
          likedState[p.id] = await db.isPostLiked(p.id);
          bookmarkedState[p.id] = await db.isPostBookmarked(p.id);
        }
      }
      setLikedPostsMap(likedState);
      setBookmarkedPostsMap(bookmarkedState);
    } catch (err) {
      console.error('Failed to load feed:', err);
      showToast('Failed to load feed items.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeed();
    const sub = db.subscribe('posts', loadFeed);
    return () => sub.unsubscribe();
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    setSubmittingPost(true);
    try {
      let uploadedUrl: string | undefined = undefined;
      if (selectedFile) {
        uploadedUrl = await db.uploadImage(selectedFile);
      }

      await db.createPost(newContent, uploadedUrl);
      setNewContent('');
      setSelectedFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      showToast('Post created! +10 Contribution Points', 'success');
      loadFeed();
    } catch (err: any) {
      showToast(err.message || 'Failed to publish post.', 'error');
    } finally {
      setSubmittingPost(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      const result = await db.toggleLikePost(postId);
      setLikedPostsMap(prev => ({ ...prev, [postId]: result.isLiked }));
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, likes_count: result.likesCount };
        }
        return p;
      }));
      if (result.isLiked) {
        showToast('Liked post!', 'success');
      }
    } catch (err) {
      console.error('Like toggle failed:', err);
    }
  };

  const handleBookmark = async (postId: string) => {
    try {
      const isBookmarked = await db.toggleBookmark(postId);
      setBookmarkedPostsMap(prev => ({ ...prev, [postId]: isBookmarked }));
      showToast(isBookmarked ? 'Bookmarked post!' : 'Removed bookmark', 'info');
    } catch (err) {
      console.error('Bookmark toggle failed:', err);
    }
  };

  const toggleComments = async (postId: string) => {
    if (activeCommentsPostId === postId) {
      setActiveCommentsPostId(null);
      return;
    }

    setActiveCommentsPostId(postId);
    try {
      const comments = await db.getComments(postId);
      setCommentsMap(prev => ({ ...prev, [postId]: comments }));
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  };

  const handleAddComment = async (postId: string) => {
    const commentText = commentInputMap[postId] || '';
    if (!commentText.trim()) return;

    try {
      const newComment = await db.addComment(postId, commentText);
      setCommentsMap(prev => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment]
      }));
      setCommentInputMap(prev => ({ ...prev, [postId]: '' }));
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return { ...p, comments_count: (p.comments_count || 0) + 1 };
        }
        return p;
      }));
      showToast('Comment added!', 'success');
    } catch (err) {
      console.error('Add comment failed:', err);
    }
  };

  const filteredPosts = (posts || []).filter(post => {
    if (!post) return false;
    if (filter === 'students') return post.user?.role === 'student';
    if (filter === 'teachers') return post.user?.role === 'teacher';
    return true;
  });

  return (
    <div className="flex flex-col gap-6">
      
      {/* Post Creator Card */}
      {user && (
        <form onSubmit={handleCreatePost} className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm">
          <div className="flex gap-3 mb-4">
            <img
              src={user.avatar_url}
              alt={user.full_name}
              className="w-10 h-10 rounded-full border border-violet-100 dark:border-gray-800 object-cover"
            />
            <div className="flex-grow">
              <textarea
                placeholder="What's happening on campus today?"
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                rows={2}
                className="w-full bg-transparent text-sm text-gray-850 placeholder-gray-400 dark:text-gray-200 focus:outline-none resize-none font-inter"
                disabled={submittingPost}
              />
            </div>
          </div>

          {previewUrl && (
            <div className="relative mb-4 rounded-xl overflow-hidden max-h-60 border border-gray-100 dark:border-gray-800">
              <img
                src={previewUrl}
                alt="Selected preview"
                className="w-full h-auto max-h-60 object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-black/60 hover:bg-rose-650 text-white transition-colors"
                title="Remove photo"
                disabled={submittingPost}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800/50 pt-3.5 mt-2">
            <label
              htmlFor="post-image-upload"
              className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-violet-600 dark:text-gray-400 dark:hover:text-violet-400 transition-colors cursor-pointer select-none"
            >
              <input
                type="file"
                id="post-image-upload"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                disabled={submittingPost}
              />
              <Image className="w-4 h-4 text-violet-400" />
              <span>{selectedFile ? 'Change Photo' : 'Add Photo'}</span>
            </label>

            <button
              type="submit"
              disabled={!newContent.trim() || submittingPost}
              className="px-4.5 py-1.8 rounded-xl bg-violet-650 hover:bg-violet-750 text-white text-xs font-semibold shadow-md shadow-violet-500/10 active:scale-98 transition-all flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
            >
              {submittingPost ? (
                <span>Publishing...</span>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Post</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Feed Filters Tabs */}
      <div className="flex items-center justify-between bg-white/40 border border-gray-150 rounded-2xl px-4 py-2 dark:bg-gray-900/30 dark:border-gray-800/30 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-1 text-xs font-bold text-gray-400 dark:text-gray-500">
          <Filter className="w-3.5 h-3.5" />
          <span className="uppercase tracking-wider">Filter Feed</span>
        </div>
        <div className="flex gap-1">
          {[
            { id: 'all', label: 'All Feed', icon: <Globe className="w-3.5 h-3.5" /> },
            { id: 'students', label: 'Students', icon: <BookOpen className="w-3.5 h-3.5" /> },
            { id: 'teachers', label: 'Faculty', icon: <GraduationCap className="w-3.5 h-3.5" /> },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as any)}
              className={`flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                filter === tab.id
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-500/15'
                  : 'text-gray-550 hover:bg-gray-50 dark:text-gray-400 dark:hover:bg-gray-900/40'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Posts List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      ) : filteredPosts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {filteredPosts.map(post => {
            const isLiked = likedPostsMap[post.id] || false;
            const isBookmarked = bookmarkedPostsMap[post.id] || false;
            const showComments = activeCommentsPostId === post.id;
            const postComments = commentsMap[post.id] || [];

            return (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/70 border border-gray-150 rounded-2xl p-5 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-sm hover:shadow-md transition-all h-fit flex flex-col justify-between"
              >
                <div>
                  {/* Author Info */}
                  <div className="flex items-center gap-3 mb-4">
                    <Link to={`/profile/${post.user_id}`} className="flex-shrink-0">
                      <img
                        src={post.user?.avatar_url}
                        alt={post.user?.full_name}
                        className="w-10 h-10 rounded-full border border-violet-100 dark:border-gray-800 object-cover hover:scale-105 transition-transform"
                      />
                    </Link>
                    <div className="min-w-0 flex-grow">
                      <Link to={`/profile/${post.user_id}`} className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                        <h4 className="text-sm font-bold text-gray-850 dark:text-gray-200 truncate">
                          {post.user?.full_name}
                        </h4>
                      </Link>
                      <p className="text-[9px] text-gray-400 dark:text-gray-550 truncate capitalize">
                        {post.user?.role === 'teacher' ? 'Faculty • ' : ''}{post.user?.department || 'Student'} • {new Date(post.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="text-xs text-gray-700 dark:text-gray-300 mb-4 whitespace-pre-wrap leading-relaxed font-inter">
                    {post.content}
                  </p>

                  {/* Post Image preview */}
                  {post.image_url && (
                    <div className="mb-4 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-800/50">
                      <img
                        src={post.image_url}
                        alt="Post preview attachment"
                        className="w-full h-auto max-h-60 object-cover"
                      />
                    </div>
                  )}
                </div>

                <div>
                  {/* Interaction Action Panel */}
                  <div className="flex justify-between items-center border-y border-gray-100 dark:border-gray-800/40 py-2 my-2 text-gray-500 dark:text-gray-400 text-[11px] font-semibold font-inter">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1 hover:text-rose-600 transition-colors ${
                        isLiked ? 'text-rose-650' : ''
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span>{post.likes_count || 0} Likes</span>
                    </button>

                    <button
                      onClick={() => toggleComments(post.id)}
                      className={`flex items-center gap-1 hover:text-violet-650 transition-colors ${
                        showComments ? 'text-violet-650 dark:text-violet-400' : ''
                      }`}
                    >
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.comments_count || 0} Comments</span>
                    </button>

                    <button
                      onClick={() => handleBookmark(post.id)}
                      className={`flex items-center gap-1 hover:text-blue-600 transition-colors ${
                        isBookmarked ? 'text-blue-600 dark:text-blue-400' : ''
                      }`}
                    >
                      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-blue-500 text-blue-500' : ''}`} />
                      <span>Bookmark</span>
                    </button>
                  </div>

                  {/* Expanded Threaded Comments panel */}
                  <AnimatePresence>
                    {showComments && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col gap-2 pt-2">
                          <div className="max-h-48 overflow-y-auto flex flex-col gap-2 pr-1">
                            {postComments.map(c => (
                              <div key={c.id} className="flex gap-2 items-start bg-gray-50/50 border border-gray-100/50 p-2 rounded-xl dark:bg-gray-950/20 dark:border-gray-800/40">
                                <Link to={`/profile/${c.user_id}`} className="flex-shrink-0">
                                  <img
                                    src={c.user?.avatar_url}
                                    alt={c.user?.full_name}
                                    className="w-6 h-6 rounded-full border border-violet-100/60 dark:border-gray-800 object-cover mt-0.5"
                                  />
                                </Link>
                                <div className="flex-grow min-w-0">
                                  <div className="flex justify-between items-center mb-0.5">
                                    <Link to={`/profile/${c.user_id}`} className="hover:text-violet-650 dark:hover:text-violet-400 transition-colors">
                                      <span className="text-[10px] font-bold text-gray-800 dark:text-gray-250 truncate block max-w-[100px]">
                                        {c.user?.full_name}
                                      </span>
                                    </Link>
                                    <span className="text-[8px] text-gray-400">
                                      {new Date(c.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-gray-655 dark:text-gray-300 leading-normal font-inter">
                                    {c.content}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Add Comment input form */}
                          <div className="flex items-center gap-1.5 mt-1">
                            <input
                              type="text"
                              placeholder="Add a comment..."
                              value={commentInputMap[post.id] || ''}
                              onChange={(e) => setCommentInputMap(prev => ({ ...prev, [post.id]: e.target.value }))}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleAddComment(post.id);
                              }}
                              className="flex-grow px-3 py-1.5 text-[10px] rounded-lg border border-gray-200 dark:border-gray-800 dark:bg-gray-950/40 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-violet-500 font-inter"
                            />
                            <button
                              onClick={() => handleAddComment(post.id)}
                              className="p-1.5 rounded-lg bg-violet-50 hover:bg-violet-100 dark:bg-violet-950/30 dark:hover:bg-violet-950/60 text-violet-600 dark:text-violet-400 transition-colors"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="Empty Campus Feed"
          description="Be the first to say hello, ask a question, or share club schedules with your classmates."
          icon="feed"
        />
      )}
    </div>
  );
};
