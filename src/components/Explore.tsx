/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useApp } from "../AppContext";
import { MOCK_EXPLORE_IMAGES, MOCK_USERS } from "../mockData";
import { Heart, MessageSquare, X, Eye, Bookmark, Send, Smile } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Comment } from "../types";

export default function Explore() {
  const { currentUser, sendDirectMessage } = useApp();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  
  // Interactive individual state values for the explore modal
  const [liked, setLiked] = useState<boolean>(false);
  const [saved, setSaved] = useState<boolean>(false);
  const [likesCount, setLikesCount] = useState<number>(342);
  const [comments, setComments] = useState<Comment[]>([
    {
      id: "ec1",
      username: "nova_beams",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80",
      text: "This color scheme is absolutely mindblowing! Where was this shot?",
      timestamp: "2h ago",
      likes: 3
    }
  ]);
  const [newCommentText, setNewCommentText] = useState("");

  const handleOpenImageInfo = (imgUrl: string) => {
    setSelectedImage(imgUrl);
    setLiked(false);
    setSaved(false);
    setLikesCount(Math.floor(Math.random() * 500) + 120);
    setComments([
      {
        id: "ec_" + Date.now(),
        username: MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)].username,
        avatarUrl: MOCK_USERS[Math.floor(Math.random() * MOCK_USERS.length)].avatarUrl,
        text: "Incredible shot! The mood details are perfect.",
        timestamp: "2h ago",
        likes: 5
      }
    ]);
  };

  const handleLikeToggle = () => {
    if (liked) {
      setLiked(false);
      setLikesCount(prev => prev - 1);
    } else {
      setLiked(true);
      setLikesCount(prev => prev + 1);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const newComment: Comment = {
      id: "explore_c_" + Date.now(),
      username: currentUser.username,
      avatarUrl: currentUser.avatarUrl,
      text: newCommentText.trim(),
      timestamp: "Just now",
      likes: 0
    };

    setComments(prev => [...prev, newComment]);
    setNewCommentText("");
  };

  const handleSharePost = () => {
    sendDirectMessage("user1", `Check out this visual I found in Explore: ${selectedImage}`);
    alert("Post link shared with Sophie in DMs!");
  };

  return (
    <div id="explore-wrapper" className="py-4 px-4 md:px-0">
      
      {/* Search Header Banner */}
      <header className="mb-8 text-center max-w-xl mx-auto flex flex-col gap-2">
        <h2 className="font-sans font-black text-2xl text-slate-900 dark:text-white flex items-center justify-center gap-2">
          Discover Inspiration
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Curated visual stories from creators around the globe. Tap any bento item to expand.
        </p>
      </header>

      {/* 1. INTERACTIVE BENTO GRID LAYOUT */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 max-w-5xl mx-auto pb-10">
        {MOCK_EXPLORE_IMAGES.map((imgUrl, index) => {
          // Build a varied structure using grid column/row spans
          const isFeatured = index === 4 || index === 8; // standard Pinterest-style
          
          return (
            <motion.div
              key={index}
              className={`relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-100 dark:border-slate-950 cursor-pointer group ${
                isFeatured ? "row-span-2 col-span-1" : "aspect-square"
              }`}
              onClick={() => handleOpenImageInfo(imgUrl)}
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.2 }}
            >
              <img
                src={imgUrl}
                alt={`Explore ${index}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />

              {/* Engagement Stats Hover Overlay */}
              <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-6 text-white transition-opacity duration-200 backdrop-blur-3px">
                <div className="flex items-center gap-1.5 font-bold text-sm">
                  <Heart size={18} fill="currentColor" className="text-red-500" />
                  <span>{(124 + index * 12).toLocaleString()}</span>
                </div>
                <div className="flex items-center gap-1.5 font-bold text-sm">
                  <MessageSquare size={18} fill="currentColor" />
                  <span>{Math.floor(8 + index * 1.5)}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 2. EXPANDED LIGHTBOX POPUP MODAL */}
      <AnimatePresence>
        {selectedImage && (
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 pb-safe-bottom"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div 
              className="bg-white dark:bg-slate-950 w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-900 grid grid-cols-1 md:grid-cols-12 max-h-[85vh] auto-rows-min"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              {/* IMAGE COLUMN (Grid col 7) */}
              <div className="md:col-span-7 bg-slate-950 flex items-center justify-center relative min-h-[300px] md:min-h-full">
                <img
                  src={selectedImage}
                  alt="Expanded capture"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain max-h-[40vh] md:max-h-[80vh]"
                />
                
                {/* Visual Image watermark badge */}
                <span className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1 text-[10px] font-bold text-white rounded-full flex items-center gap-1">
                  <Eye size={12} />
                  Pixora High-Res
                </span>
              </div>

              {/* DETAILS COLUMN (Grid col 5) */}
              <div className="md:col-span-5 flex flex-col justify-between p-4 md:p-6 bg-white dark:bg-slate-950 h-full max-h-[45vh] md:max-h-[80vh] overflow-hidden">
                <div>
                  {/* Creator header */}
                  <div className="flex items-center justify-between pb-4 border-b border-slate-50 dark:border-slate-900">
                    <div className="flex items-center gap-3">
                      <img
                        src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80"
                        alt="Creator"
                        referrerPolicy="no-referrer"
                        className="w-9 h-9 rounded-full object-cover"
                      />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-slate-900 dark:text-white leading-none">
                          studio_curator
                        </span>
                        <span className="text-[9px] text-slate-400">Featured Pixora Artist</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => setSelectedImage(null)}
                      className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-colors cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Caption & Tags */}
                  <div className="py-4 border-b border-slate-50 dark:border-slate-900">
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      Captured with architectural details. Experimenting with perspective and natural contrast structures. 🖤📸 #bentoexplore #fineart #moodytoning
                    </p>
                  </div>

                  {/* Comments lists */}
                  <div className="py-2 overflow-y-auto max-h-40 flex flex-col gap-3">
                    {comments.map((comment) => (
                      <div key={comment.id} className="flex gap-2.5 items-start text-xs">
                        <img
                          src={comment.avatarUrl}
                          alt=""
                          referrerPolicy="no-referrer"
                          className="w-6.5 h-6.5 rounded-full object-cover flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0 pr-2">
                          <span className="font-bold text-slate-900 dark:text-white mr-1.5">{comment.username}</span>
                          <span className="text-slate-700 dark:text-slate-300">{comment.text}</span>
                          <span className="text-[8px] text-slate-400 block mt-0.5">{comment.timestamp}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom engagement decks */}
                <div className="mt-4 border-t border-slate-50 dark:border-slate-900 pt-3">
                  {/* Actions buttons */}
                  <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-4">
                      <button onClick={handleLikeToggle} className="cursor-pointer">
                        <Heart size={21} fill={liked ? "currentColor" : "none"} className={liked ? "text-rose-500" : "text-slate-700 dark:text-slate-300"} />
                      </button>
                      <button onClick={handleSharePost} className="cursor-pointer text-slate-700 dark:text-slate-300">
                        <Send size={21} />
                      </button>
                    </div>

                    <button onClick={() => setSaved(!saved)} className="cursor-pointer">
                      <Bookmark size={21} fill={saved ? "currentColor" : "none"} className={saved ? "text-violet-500" : "text-slate-700 dark:text-slate-300"} />
                    </button>
                  </div>

                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block mb-2.5">
                    {likesCount.toLocaleString()} Likes
                  </span>

                  {/* Comment Form */}
                  <form onSubmit={handleAddComment} className="flex items-center gap-2">
                    <Smile size={16} className="text-slate-400" />
                    <input
                      type="text"
                      placeholder="Add public response..."
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      className="flex-1 text-xs bg-transparent outline-none text-slate-800 dark:text-slate-100 placeholder-slate-400"
                    />
                    <button 
                      type="submit" 
                      disabled={!newCommentText.trim()}
                      className={`text-xs font-bold ${newCommentText.trim() ? "text-rose-500" : "text-slate-300 dark:text-slate-700"}`}
                    >
                      Post
                    </button>
                  </form>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
