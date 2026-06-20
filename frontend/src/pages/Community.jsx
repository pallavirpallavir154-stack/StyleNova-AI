import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Users, Heart, MessageSquare, Bookmark, Send, Image as ImageIcon, Sparkles } from 'lucide-react';

export default function Community() {
  const { token, user } = useSelector((state) => state.auth);
  
  const [posts, setPosts] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('General');
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFilePreview, setSelectedFilePreview] = useState(null);
  const [posting, setPosting] = useState(false);
  
  // Comment states
  const [commentInputs, setCommentInputs] = useState({});
  const [visibleComments, setVisibleComments] = useState({});

  useEffect(() => {
    fetchPosts();
  }, [token]);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/community/posts', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setSelectedFilePreview(URL.createObjectURL(file));
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    setPosting(true);
    const formData = new FormData();
    formData.append('title', newTitle);
    formData.append('content', newContent);
    formData.append('category', newCategory);
    if (selectedFile) {
      formData.append('image', selectedFile);
    }

    try {
      const res = await fetch('/api/community/posts', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      if (res.ok) {
        setNewTitle('');
        setNewContent('');
        setSelectedFile(null);
        setSelectedFilePreview(null);
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await fetch(`/api/community/posts/like/${postId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (postId) => {
    try {
      const res = await fetch(`/api/community/posts/save/${postId}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCommentSubmit = async (postId) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    try {
      const res = await fetch(`/api/community/posts/comment/${postId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: text })
      });
      if (res.ok) {
        setCommentInputs(prev => ({ ...prev, [postId]: '' }));
        fetchPosts();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleCommentsView = (postId) => {
    setVisibleComments(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Community Hub</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Share styling glow-ups, ask fashion questions, and exchange cosmetic advice.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Posts Feed */}
        <div className="lg:col-span-2 space-y-6">
          {posts.map((post) => (
            <div key={post.id} className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark space-y-4">
              
              {/* User details */}
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {post.user_avatar ? (
                    <img 
                      src={post.user_avatar.startsWith('http') ? post.user_avatar : `http://localhost:5000${post.user_avatar}`} 
                      alt="Avatar" 
                      className="w-10 h-10 rounded-full object-cover border border-luxury-purple/20"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-luxury-purple/10 text-luxury-purple flex items-center justify-center font-bold">
                      {post.username?.substring(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <span className="font-bold text-sm block">{post.username}</span>
                    <span className="text-[10px] text-slate-400 block">{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-luxury-purple/10 text-luxury-purple text-[10px] font-bold">
                  {post.category}
                </span>
              </div>

              {/* Title & Body */}
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">{post.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {post.content}
                </p>
              </div>

              {/* Image if any */}
              {post.image_path && (
                <div className="rounded-2xl overflow-hidden border border-luxury-purple/5 max-h-80">
                  <img 
                    src={post.image_path.startsWith('http') ? post.image_path : `http://localhost:5000${post.image_path}`} 
                    alt="Post attachment" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Actions row */}
              <div className="flex items-center gap-6 border-t border-luxury-purple/10 pt-3 text-slate-500">
                <button 
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-1.5 text-xs font-semibold hover:text-red-500 transition-colors ${post.is_liked ? 'text-red-500' : ''}`}
                >
                  <Heart className={`w-4 h-4 ${post.is_liked ? 'fill-red-500' : ''}`} />
                  <span>{post.likes_count} Likes</span>
                </button>
                
                <button 
                  onClick={() => toggleCommentsView(post.id)}
                  className="flex items-center gap-1.5 text-xs font-semibold hover:text-luxury-purple transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.comments_count} Comments</span>
                </button>

                <button 
                  onClick={() => handleSave(post.id)}
                  className={`flex items-center gap-1.5 text-xs font-semibold hover:text-luxury-pink transition-colors ml-auto ${post.is_saved ? 'text-luxury-pink' : ''}`}
                >
                  <Bookmark className={`w-4 h-4 ${post.is_saved ? 'fill-luxury-pink' : ''}`} />
                  <span>{post.is_saved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              {/* Comments expand */}
              {visibleComments[post.id] && (
                <div className="space-y-4 pt-3 border-t border-luxury-purple/10 bg-luxury-purple/5 p-4 rounded-2xl">
                  {/* Comments lists */}
                  <div className="space-y-2">
                    {post.latest_comments?.map((c) => (
                      <div key={c.id} className="text-xs">
                        <strong className="text-luxury-purple">{c.username}: </strong>
                        <span className="text-slate-600 dark:text-slate-300">{c.content}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Write comment input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                      placeholder="Write a comment..."
                      className="flex-grow px-3 py-1.5 bg-white/10 dark:bg-black/20 border border-luxury-purple/15 rounded-xl text-xs"
                    />
                    <button 
                      onClick={() => handleCommentSubmit(post.id)}
                      className="p-2 rounded-xl bg-luxury-purple text-white hover:opacity-95"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          ))}

          {posts.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              No discussions available. Be the first to share your glowup results!
            </div>
          )}
        </div>

        {/* Post Creation sidebar */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-3xl border border-luxury-purple/10 dark:border-white/5 glass-panel-light dark:glass-panel-dark">
            <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-luxury-purple" />
              Create Post
            </h2>

            <form onSubmit={handlePostSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Post Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Glow-up results! or styling question"
                  required
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value="General" className="dark:bg-luxury-dark">General Chat</option>
                  <option value="Beauty" className="dark:bg-luxury-dark">Skincare & Beauty</option>
                  <option value="Fashion" className="dark:bg-luxury-dark">Outfit Styling</option>
                  <option value="Career" className="dark:bg-luxury-dark">Career branding</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Content</label>
                <textarea
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Just completed my skin report..."
                  required
                  rows="4"
                  className="w-full text-xs p-2.5 bg-white/5 border border-luxury-purple/15 dark:border-white/10 dark:bg-black/25 rounded-xl text-slate-900 dark:text-white"
                />
              </div>

              <div className="border border-dashed border-luxury-purple/20 rounded-xl relative h-28 flex flex-col items-center justify-center cursor-pointer overflow-hidden bg-white/5">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                {selectedFilePreview ? (
                  <img src={selectedFilePreview} alt="Selected file preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <ImageIcon className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                    <span className="text-[10px] font-semibold text-slate-500">Pick Post Photo (Optional)</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={posting}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-luxury-purple to-luxury-pink text-white text-xs font-bold hover:opacity-95 shadow-neon"
              >
                {posting ? "Publishing..." : "Publish Post"}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
