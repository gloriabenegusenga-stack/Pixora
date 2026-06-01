/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useApp } from "../AppContext";
import { Grid, Bookmark, Heart, Settings, Edit, Camera, Save, X, Eye, Check, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Post } from "../types";

export default function Profile() {
  const { 
    currentUser, 
    posts, 
    updateProfile, 
    toggleLikePost, 
    addCommentToPost,
    theme,
    logout
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<"posts" | "saved" | "liked">("posts");
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProfilePost, setSelectedProfilePost] = useState<Post | null>(null);

  // Edit biography states
  const [editName, setEditName] = useState(currentUser.name);
  const [editUsername, setEditUsername] = useState(currentUser.username);
  const [editBio, setEditBio] = useState(currentUser.bio || "");
  const [editAvatar, setEditAvatar] = useState(currentUser.avatarUrl);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Collections filtering lists
  const myPosts = posts.filter(post => post.user.id === currentUser.id);
  const savedPosts = posts.filter(post => post.isBookmarked);
  const likedPosts = posts.filter(post => post.hasLiked);

  const activeCollection = 
    activeSubTab === "posts" ? myPosts : 
    activeSubTab === "saved" ? savedPosts : likedPosts;

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setEditAvatar(event.target.result as string);
          // Auto sync biography details if not editing, otherwise just update editAvatar state
          if (!isEditing) {
            updateProfile(currentUser.name, currentUser.bio || "", currentUser.username, event.target.result as string);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(editName, editBio, editUsername, editAvatar);
    setIsEditing(false);
  };

  return (
    <div id="profile-container" className="max-w-4xl mx-auto py-6 px-4 md:px-0">
      
      {/* 1. PROFILE PROFILE BRIEFING METRICS HEADER */}
      <header className="mb-10 pb-8 border-b border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-900 shadow-sm">
        
        {/* Avatar Area */}
        <div className="md:col-span-4 flex justify-center relative group">
          <div className="relative w-28 h-28 md:w-36 md:h-36 rounded-full overflow-hidden p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-md">
            <div className="w-full h-full bg-white dark:bg-slate-950 p-[2px] rounded-full relative">
              <img
                src={editAvatar}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover"
              />
              
              {/* Overlaid Camera button on hover */}
              <button 
                onClick={() => avatarInputRef.current?.click()}
                className="absolute inset-0 bg-slate-950/60 rounded-full flex flex-col gap-1 items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
              >
                <Camera size={20} />
                <span className="text-[9px] font-bold uppercase tracking-wider">Change photo</span>
              </button>
            </div>
          </div>
          
          <input 
            type="file" 
            accept="image/*" 
            ref={avatarInputRef} 
            onChange={handleAvatarUpload} 
            className="hidden" 
          />
        </div>

        {/* Biography & Operations Grid col 8 */}
        <div className="md:col-span-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-4.5 justify-center md:justify-start">
            <h1 className="font-sans font-black text-xl text-slate-900 dark:text-white">
              @{currentUser.username}
            </h1>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setEditName(currentUser.name);
                  setEditUsername(currentUser.username);
                  setEditBio(currentUser.bio || "");
                  setEditAvatar(currentUser.avatarUrl);
                  setIsEditing(!isEditing);
                }}
                className="flex items-center gap-2 text-xs font-bold px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-950 rounded-xl transition-colors cursor-pointer"
              >
                {isEditing ? <X size={13} /> : <Edit size={13} />}
                {isEditing ? "Close" : "Edit Profile"}
              </button>

              <button className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer text-slate-500">
                <Settings size={15} />
              </button>

              <button 
                onClick={logout}
                title="Log Out"
                className="flex items-center gap-1.5 p-2 px-3 border border-rose-200 dark:border-rose-955/30 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 hover:text-rose-600 dark:hover:text-rose-450 transition-colors cursor-pointer text-xs font-semibold"
              >
                <LogOut size={14} className="rotate-180" />
                <span>Log Out</span>
              </button>
            </div>
          </div>

          {/* Social numerical parameters count */}
          <div className="flex justify-around md:justify-start gap-10 border-y md:border-y-0 py-3 md:py-0 border-slate-50 dark:border-slate-900">
            <div className="flex flex-col md:flex-row items-center gap-1.5 text-xs text-slate-500">
              <span className="font-sans font-black text-slate-900 dark:text-white text-sm">
                {(currentUser.postsCount || myPosts.length).toLocaleString()}
              </span>
              <span>posts</span>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-1.5 text-xs text-slate-500">
              <span className="font-sans font-black text-slate-900 dark:text-white text-sm">
                {(currentUser.followersCount || 1420).toLocaleString()}
              </span>
              <span>followers</span>
            </div>
            <div className="flex flex-col md:flex-row items-center gap-1.5 text-xs text-slate-500">
              <span className="font-sans font-black text-slate-900 dark:text-white text-sm">
                {(currentUser.followingCount || 382).toLocaleString()}
              </span>
              <span>following</span>
            </div>
          </div>

          {/* Display Profile details */}
          <div className="text-center md:text-left">
            <p className="text-sm font-bold text-slate-900 dark:text-white mb-1.5">
              {currentUser.name}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 whitespace-pre-wrap leading-relaxed max-w-md mx-auto md:mx-0">
              {currentUser.bio}
            </p>
          </div>
        </div>
      </header>

      {/* 2. INLINE FORM TO SAVE BIO DETAILS */}
      <AnimatePresence>
        {isEditing && (
          <motion.form 
            onSubmit={handleSaveProfile}
            className="mb-8 p-6 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/80 rounded-2xl flex flex-col gap-4"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Update Profile Details</span>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  required
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg p-2 px-3 text-slate-800 dark:text-slate-200 outline-none focus:border-rose-400"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase">Username (Unique handle)</label>
                <input
                  type="text"
                  value={editUsername}
                  required
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg p-2 px-3 text-slate-800 dark:text-slate-200 outline-none focus:border-rose-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Bio / Description</label>
              <textarea
                value={editBio}
                rows={3}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Include hashtags, links, or contact details..."
                className="w-full text-xs bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-lg p-2.5 px-3 text-slate-800 dark:text-slate-200 outline-none focus:border-rose-400"
              />
            </div>

            <button
              type="submit"
              className="mt-2 self-end flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs p-2.5 px-5 rounded-xl transition-all cursor-pointer shadow-md shadow-rose-500/10"
            >
              <Save size={13} />
              Save Profile Changes
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* 3. COLLECTION GALLERIES NAVIGATION SECTION TABS */}
      <section className="flex justify-center border-t border-slate-100 dark:border-slate-900 mb-8 font-sans">
        <div className="flex gap-8 md:gap-16">
          {[
            { id: "posts", icon: Grid, label: "My Posts" },
            { id: "saved", icon: Bookmark, label: "Saved" },
            { id: "liked", icon: Heart, label: "Liked" },
          ].map((tab) => {
            const isActive = activeSubTab === tab.id;
            const TabIcon = tab.icon;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`py-4 px-2 text-xs flex items-center gap-1.8 font-bold border-t-2 relative cursor-pointer outline-none transition-colors select-none ${
                  isActive 
                    ? "border-rose-500 text-slate-900 dark:text-white" 
                    : "border-transparent text-slate-400 hover:text-slate-600"
                }`}
              >
                <TabIcon size={14} className={isActive ? "text-rose-500" : ""} />
                <span className="hidden sm:inline lowercase leading-none">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. ACTIVE SUBTAB FEEDS DISPLAY GRID OVERVIEWS */}
      {activeCollection.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-950 border border-slate-50 dark:border-slate-900/50 rounded-2xl p-8 flex flex-col gap-4 items-center">
          <div className="p-4 bg-slate-50 dark:bg-slate-900 text-slate-400 rounded-full">
            <Settings size={28} className="animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <h3 className="font-bold text-sm text-slate-800 dark:text-white">
            {activeSubTab === "posts" ? "No Posts Created" : 
             activeSubTab === "saved" ? "No Bookmarks Saved" : "No Posts Liked"}
          </h3>
          <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
            {activeSubTab === "posts" ? "Click the Create button in the navigation panel to select and details your very first photo." :
             activeSubTab === "saved" ? "Liking bookmark buttons on feed posts will save them here in high resolution." :
             "Like posts in the feed tab with hearts to build this local liked selection."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5 md:gap-3">
          {activeCollection.map((post) => (
            <div 
              key={post.id}
              onClick={() => setSelectedProfilePost(post)}
              className="relative aspect-square overflow-hidden rounded-xl md:rounded-2xl bg-slate-100 dark:bg-slate-900 cursor-pointer group border border-slate-100 dark:border-slate-950"
            >
              <img
                src={post.imageUrl}
                alt={post.caption}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
              />
              
              {/* Engagement Stats Hover Panel */}
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-4 text-white font-bold text-xs md:text-sm transition-opacity duration-200">
                <div className="flex items-center gap-1">
                  <Heart size={16} fill="currentColor" className="text-rose-500" />
                  <span>{post.likesCount}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Bookmark size={15} fill="currentColor" className="text-violet-400" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. LIGHTBOX OVERLAY VIEWER (Reusable inside profile) */}
      <AnimatePresence>
        {selectedProfilePost && (
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4 pb-safe-bottom"
            onClick={() => setSelectedProfilePost(null)}
          >
            <motion.div 
              className="bg-white dark:bg-slate-950 w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-900 grid grid-cols-1 md:grid-cols-12 max-h-[85vh] auto-rows-min"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
            >
              <div className="md:col-span-7 bg-slate-950 flex items-center justify-center min-h-[250px] md:min-h-full">
                <img
                  src={selectedProfilePost.imageUrl}
                  alt="My media capture"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain max-h-[40vh] md:max-h-[80vh]"
                />
              </div>

              <div className="md:col-span-5 flex flex-col justify-between p-4 md:p-6 bg-white dark:bg-slate-950 h-full max-h-[45vh] md:max-h-[80vh] overflow-hidden">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-50 dark:border-slate-900">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={selectedProfilePost.user.avatarUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {selectedProfilePost.user.username}
                      </span>
                    </div>
                    <button onClick={() => setSelectedProfilePost(null)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full cursor-pointer">
                      <X size={16} />
                    </button>
                  </div>

                  <div className="py-3 border-b border-slate-50 dark:border-slate-900 text-xs text-slate-600 dark:text-slate-400">
                    {selectedProfilePost.caption}
                  </div>

                  {/* Comments lists */}
                  <div className="py-2 overflow-y-auto max-h-44 flex flex-col gap-2.5">
                    {selectedProfilePost.comments.length === 0 ? (
                      <span className="text-[10px] text-slate-400 text-center py-4">No comments on this post yet</span>
                    ) : (
                      selectedProfilePost.comments.map((c) => (
                        <div key={c.id} className="flex gap-2 items-start text-[11px]">
                          <img src={c.avatarUrl} alt="" className="w-5.5 h-5.5 rounded-full object-cover" />
                          <div className="flex-1 min-w-0">
                            <span className="font-bold text-slate-900 dark:text-slate-100 mr-1">{c.username}</span>
                            <span className="text-slate-700 dark:text-slate-300">{c.text}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Like buttons statistics */}
                <div className="pt-3 border-t border-slate-50 dark:border-slate-900">
                  <div className="flex justify-between items-center mb-2">
                    <button 
                      onClick={() => {
                        toggleLikePost(selectedProfilePost.id);
                        // Sync visual update
                        setSelectedProfilePost(prev => prev ? {
                          ...prev,
                          hasLiked: !prev.hasLiked,
                          likesCount: prev.hasLiked ? prev.likesCount - 1 : prev.likesCount + 1
                        } : null);
                      }} 
                      className="cursor-pointer"
                    >
                      <Heart size={20} fill={selectedProfilePost.hasLiked ? "currentColor" : "none"} className={selectedProfilePost.hasLiked ? "text-rose-500" : "text-slate-600"} />
                    </button>
                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                      {selectedProfilePost.likesCount} Likes
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
