/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useApp } from "../AppContext";
import { Post, Comment } from "../types";
import { 
  Heart, 
  MessageSquare, 
  Send, 
  Bookmark, 
  MoreHorizontal, 
  MapPin,
  Smile,
  Copy,
  Check,
  UserCheck,
  Trash2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface PostCardProps {
  post: Post;
  key?: string | number;
}

export default function PostCard({ post }: PostCardProps) {
  const { 
    currentUser, 
    toggleLikePost, 
    addCommentToPost, 
    toggleBookmarkPost, 
    toggleFollowUser,
    sendDirectMessage,
    theme
  } = useApp();

  const [commentText, setCommentText] = useState("");
  const [showAllComments, setShowAllComments] = useState(false);
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showOptionsMenu, setShowOptionsMenu] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const lastTapRef = useRef<number>(0);

  // Double tap handler
  const handleImageTap = () => {
    const now = Date.now();
    const DOUBLE_PRESS_DELAY = 300;
    if (now - lastTapRef.current < DOUBLE_PRESS_DELAY) {
      if (!post.hasLiked) {
        toggleLikePost(post.id);
      }
      setShowHeartOverlay(true);
      setTimeout(() => setShowHeartOverlay(false), 800);
    }
    lastTapRef.current = now;
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addCommentToPost(post.id, commentText);
    setCommentText("");
    setShowAllComments(true); // Auto expand to see comments
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(`https://pixora.social/posts/${post.id}`);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const handleShareToUser = (username: string) => {
    sendDirectMessage(post.user.id === "currentUser" ? "user1" : post.user.id, `Shared a post with you: "https://pixora.social/posts/${post.id}"`);
    setShowShareModal(false);
  };

  const displayedComments = showAllComments 
    ? post.comments 
    : post.comments.slice(-2);

  const isMyPost = post.user.id === currentUser.id;

  return (
    <article 
      id={`post-card-${post.id}`} 
      className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden flex flex-col mb-6"
    >
      {/* Header credentials */}
      <div className="flex items-center justify-between p-4 bg-white/50 dark:bg-slate-950/50">
        <div className="flex items-center gap-3">
          <img
            src={post.user.avatarUrl}
            alt={post.user.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-800"
          />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 select-none">
                {post.user.username}
              </span>
              
              {/* Follow button logic (only if not self post) */}
              {!isMyPost && (
                <>
                  <span className="text-slate-400 text-xs">•</span>
                  <button
                    onClick={() => toggleFollowUser(post.user.id)}
                    className={`text-xs font-semibold ${
                      post.user.isFollowing 
                        ? "text-slate-400 dark:text-slate-600 hover:text-slate-500" 
                        : "text-rose-500 hover:text-rose-600"
                    } transition-colors cursor-pointer select-none`}
                  >
                    {post.user.isFollowing ? "Following" : "Follow"}
                  </button>
                </>
              )}
            </div>
            
            {post.location && (
              <span className="text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-0.5 mt-0.5">
                <MapPin size={10} className="text-rose-400" />
                {post.location}
              </span>
            )}
          </div>
        </div>

        {/* Action Options Button */}
        <button 
          onClick={() => setShowOptionsMenu(!showOptionsMenu)} 
          className="text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-900/60 rounded-full transition-colors relative cursor-pointer"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      {/* Post Image Container */}
      <div 
        className="relative bg-slate-100 dark:bg-slate-900 w-full overflow-hidden aspect-[4/3] cursor-pointer"
        onClick={handleImageTap}
      >
        <img
          src={post.imageUrl}
          alt="Post Content"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />

        {/* Double-tap springing heart popup */}
        <AnimatePresence>
          {showHeartOverlay && (
            <motion.div 
              className="absolute inset-0 flex items-center justify-center bg-transparent pointer-events-none"
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: [0.3, 1.4, 1], opacity: [0, 1, 1] }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              <Heart size={80} fill="currentColor" className="text-rose-500 filter drop-shadow-lg" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Button Engagement Deck */}
      <div className="flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-4">
          {/* Like Core Action */}
          <button 
            onClick={() => toggleLikePost(post.id)}
            className="group outline-none cursor-pointer"
          >
            <motion.div
              whileTap={{ scale: 0.8 }}
              animate={post.hasLiked ? { scale: [1, 1.25, 1] } : {}}
              transition={{ duration: 0.2 }}
            >
              <Heart 
                size={23} 
                fill={post.hasLiked ? "currentColor" : "none"} 
                className={
                  post.hasLiked 
                    ? "text-rose-500 drop-shadow-md" 
                    : "text-slate-700 dark:text-slate-300 group-hover:text-rose-500 transition-colors"
                } 
              />
            </motion.div>
          </button>

          {/* Expand Comments Action */}
          <button 
            onClick={() => setShowAllComments(!showAllComments)}
            className="group outline-none text-slate-700 dark:text-slate-300 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors cursor-pointer"
          >
            <MessageSquare size={21} />
          </button>

          {/* Share Modal Dialog Trigger */}
          <button 
            onClick={() => setShowShareModal(true)}
            className="group outline-none text-slate-700 dark:text-slate-300 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <Send size={21} />
          </button>
        </div>

        {/* Bookmark Action */}
        <button 
          onClick={() => toggleBookmarkPost(post.id)}
          className="group hover:scale-105 active:scale-95 transition-transform cursor-pointer"
        >
          <Bookmark 
            size={21} 
            fill={post.isBookmarked ? "currentColor" : "none"}
            className={
              post.isBookmarked 
                ? "text-violet-600 dark:text-violet-400" 
                : "text-slate-700 dark:text-slate-300 group-hover:text-violet-500 transition-colors"
            }
          />
        </button>
      </div>

      {/* Likes counts layout */}
      <div className="px-4 pb-1.5 select-none">
        <span className="text-xs font-bold text-slate-900 dark:text-slate-100 bg-slate-50 dark:bg-slate-900/40 px-2 py-0.5 rounded-full">
          {post.likesCount.toLocaleString()} {post.likesCount === 1 ? "like" : "likes"}
        </span>
      </div>

      {/* Caption Content Area */}
      <div className="px-4 pb-2.5">
        <p className="text-xs text-slate-800 dark:text-slate-300 leading-relaxed">
          <span className="font-bold text-slate-900 dark:text-white mr-2">
            {post.user.username}
          </span>
          {post.caption}
        </p>

        <span className="text-[10px] text-slate-400 dark:text-slate-500 block mt-1">
          {post.timestamp}
        </span>
      </div>

      {/* Comments Deck */}
      {post.comments.length > 0 && (
        <div className="px-4 pb-3 border-t border-slate-50 dark:border-slate-900 md:border-transparent pt-2.5">
          {post.comments.length > 2 && (
            <button
              onClick={() => setShowAllComments(!showAllComments)}
              className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors mb-2 cursor-pointer select-none"
            >
              {showAllComments 
                ? "Hide comments" 
                : `View all ${post.comments.length} comments`}
            </button>
          )}

          <div className="flex flex-col gap-2">
            {displayedComments.map((comment) => (
              <div key={comment.id} className="flex justify-between items-start text-xs group">
                <div className="flex gap-2 min-w-0 pr-2">
                  <img
                    src={comment.avatarUrl}
                    alt={comment.username}
                    referrerPolicy="no-referrer"
                    className="w-5.3 h-5.3 rounded-full object-cover flex-shrink-0 mt-0.5"
                  />
                  <span className="text-slate-800 dark:text-slate-300 font-normal">
                    <span className="font-bold text-slate-900 dark:text-white mr-1.5">
                      {comment.username}
                    </span>
                    {comment.text}
                  </span>
                </div>
                
                {/* Visual comment date */}
                <span className="text-[9px] text-slate-400 font-mono flex-shrink-0">
                  {comment.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Quick Add Comments Input Form */}
      <form 
        onSubmit={handlePostComment}
        className="border-t border-slate-50 dark:border-slate-900 px-4 py-2 flex items-center gap-2"
      >
        <span className="text-slate-400 dark:text-slate-500">
          <Smile size={18} className="cursor-pointer hover:text-amber-500 transition-colors" />
        </span>
        <input
          type="text"
          placeholder="Add a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          className="flex-1 bg-transparent text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 dark:placeholder-slate-500 border-none outline-none py-1.5"
        />
        <button
          type="submit"
          disabled={!commentText.trim()}
          className={`text-xs font-semibold select-none ${
            commentText.trim() 
              ? "text-rose-500 hover:text-rose-600 cursor-pointer" 
              : "text-slate-300 dark:text-slate-700 cursor-default"
          } transition-colors`}
        >
          Post
        </button>
      </form>

      {/* OPTIONAL CONTEXT OVERLAYS / DIALOGS */}

      {/* Share Dialog Sheet overlay */}
      {showShareModal && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setShowShareModal(false)}
        >
          <motion.div 
            className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
              <span className="font-bold text-sm text-slate-900 dark:text-white">Share Post</span>
              <button 
                onClick={() => setShowShareModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>

            <div className="p-4 flex flex-col gap-4">
              {/* Copy links */}
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <input 
                  type="text" 
                  readOnly 
                  value={`https://pixora.social/posts/${post.id}`} 
                  className="flex-1 text-[11px] font-mono text-slate-500 dark:text-slate-400 select-all outline-none bg-transparent"
                />
                <button 
                  onClick={handleCopyLink}
                  className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-950 p-1.5 rounded-lg flex items-center justify-center transition-colors cursor-pointer"
                >
                  {linkCopied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                </button>
              </div>

              {/* Share directly to contacts list */}
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2.5">
                  Send Direct Message to Friend
                </span>
                <div className="flex flex-col gap-2 max-h-52 overflow-y-auto">
                  <div 
                    onClick={() => handleShareToUser(post.user.username)}
                    className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
                  >
                    <div className="flex items-center gap-2.5">
                      <img 
                        src={post.user.id === "currentUser" ? "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80" : post.user.avatarUrl} 
                        alt="Avatar" 
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {post.user.id === "currentUser" ? "wanderlust_sophie" : post.user.username}
                      </span>
                    </div>
                    <span className="bg-slate-100 dark:bg-slate-800 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-colors">
                      Send
                    </span>
                  </div>
                  
                  {/* Share option 2 */}
                  <div 
                    onClick={() => handleShareToUser("chef_marcus")}
                    className="flex justify-between items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer border border-transparent hover:border-slate-100 dark:hover:border-slate-800"
                  >
                    <div className="flex items-center gap-2.5">
                      <img 
                        src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80" 
                        alt="Avatar" 
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        chef_marcus
                      </span>
                    </div>
                    <span className="bg-slate-100 dark:bg-slate-800 hover:bg-rose-500 hover:text-white dark:hover:bg-rose-600 text-[10px] font-bold px-2.5 py-1 rounded-lg transition-colors">
                      Send
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Option menu popup drawer */}
      {showOptionsMenu && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
          onClick={() => setShowOptionsMenu(false)}
        >
          <motion.div 
            className="bg-white dark:bg-slate-900 w-full max-w-xs rounded-2xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800/80 p-2 flex flex-col"
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            {/* Action options list */}
            {!isMyPost && (
              <button 
                onClick={() => {
                  toggleFollowUser(post.user.id);
                  setShowOptionsMenu(false);
                }}
                className="w-full text-center py-3 text-xs font-bold text-red-500 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all border-b border-slate-50 dark:border-slate-800/60 cursor-pointer"
              >
                {post.user.isFollowing ? "Unfollow" : "Follow"} @{post.user.username}
              </button>
            )}

            <button 
              onClick={() => {
                toggleBookmarkPost(post.id);
                setShowOptionsMenu(false);
              }}
              className="w-full text-center py-3 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-all cursor-pointer"
            >
              {post.isBookmarked ? "Remove from bookmarks" : "Save this post"}
            </button>

            <button 
              onClick={() => {
                handleCopyLink();
                setShowOptionsMenu(false);
              }}
              className="w-full text-center py-3 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-all cursor-pointer"
            >
              Copy reference link
            </button>

            <button 
              onClick={() => setShowOptionsMenu(false)}
              className="w-full text-center py-3 text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl transition-all mt-1.5 cursor-pointer"
            >
              Cancel
            </button>
          </motion.div>
        </div>
      )}
    </article>
  );
}
