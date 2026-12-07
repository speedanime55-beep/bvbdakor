"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Heart, Send, User, MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Post {
  id: string;
  content: string;
  type: string;
  createdAt: string;
  author: {
    name: string;
    profileImage: string | null;
    studentProfile: { department: { name: string } } | null;
  };
  _count: {
    likes: number;
    comments: number;
  };
}

export default function SocialFeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await fetch("/api/student/social");
      const data = await res.json();
      if (data.success) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const submitPost = async () => {
    if (!content.trim()) return;
    setLoading(true);
    
    try {
      const res = await fetch("/api/student/social", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, type: "GENERAL" }),
      });
      const data = await res.json();
      
      if (data.success) {
        setContent("");
        setPosts([data.post, ...posts]);
      }
    } catch (err) {
      alert("Error posting.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto dark:text-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
          <MessageCircle className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Campus Social</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Connect with your community</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-4 md:p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm mb-6">
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0 flex items-center justify-center overflow-hidden">
            <User className="w-5 h-5 text-gray-500" />
          </div>
          <div className="flex-grow">
            <textarea
              className="w-full bg-transparent border-none resize-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 min-h-[80px]"
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
            <div className="flex justify-between items-center mt-3 pt-3 border-t dark:border-gray-700">
              <div className="flex text-sm text-gray-500 dark:text-gray-400">
                <span className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full text-xs">General</span>
              </div>
              <button
                onClick={submitPost}
                disabled={loading || !content.trim()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-full font-medium transition-colors flex items-center disabled:opacity-50 text-sm"
              >
                <Send className="w-4 h-4 mr-2" />
                Post
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-white dark:bg-gray-800 p-5 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              {post.author.profileImage ? (
                <img src={post.author.profileImage} alt={post.author.name} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-500" />
                </div>
              )}
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">{post.author.name}</h3>
                <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 gap-1">
                  <span>{post.author.studentProfile?.department?.name || "Faculty/Staff"}</span>
                  <span>â€¢</span>
                  <span>{formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}</span>
                </div>
              </div>
            </div>
            
            <p className="text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap mb-4">
              {post.content}
            </p>

            <div className="flex items-center gap-6 text-gray-500 dark:text-gray-400">
              <button className="flex items-center gap-1.5 hover:text-red-500 transition-colors text-sm">
                <Heart className="w-4 h-4" />
                <span>{post._count.likes}</span>
              </button>
              <button className="flex items-center gap-1.5 hover:text-indigo-500 transition-colors text-sm">
                <MessageSquare className="w-4 h-4" />
                <span>{post._count.comments}</span>
              </button>
            </div>
          </div>
        ))}
        {posts.length === 0 && (
          <div className="text-center py-10 text-gray-500 dark:text-gray-400">
            No posts yet. Be the first to start a conversation!
          </div>
        )}
      </div>
    </div>
  );
}

