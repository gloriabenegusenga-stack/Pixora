/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useApp } from "../AppContext";
import PostCard from "./PostCard";
import { Plus, Sparkles, Navigation, Flame, Search, BellRing, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Feed() {
  const { 
    posts, 
    stories, 
    setSelectedStoryIndex, 
    addStory, 
    toggleFollowUser, 
    currentUser,
    notifications,
    markNotificationsAsRead
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotificationsDropdown, setShowNotificationsDropdown] = useState(false);
  const storyFileInputRef = useRef<HTMLInputElement>(null);

  // Filter posts based on searches
  const filteredPosts = posts.filter(post => 
    post.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (post.location && post.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Suggestions list
  const suggestedUsers = [
    {
      id: "user2",
      username: "chef_marcus",
      name: "Marcus Thorne",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80",
      reason: "Popular in Culinary",
      isFollowing: posts.find(p => p.user.id === "user2")?.user.isFollowing
    },
    {
      id: "user4",
      username: "outdoor_kai",
      name: "Kai Vance",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80",
      reason: "Followed by wanderlust_sophie",
      isFollowing: posts.find(p => p.user.id === "user4")?.user.isFollowing
    },
    {
      id: "user5",
      username: "nova_beams",
      name: "Maya Patel",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80",
      reason: "New to Pixora",
      isFollowing: posts.find(p => p.user.id === "user5")?.user.isFollowing
    }
  ];

  const handleStoryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          addStory([event.target.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div id="feed-container" className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto py-4 px-4 md:px-0">
      
      {/* LEFT COLUMN: Stories + Feed List */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        
        {/* Top Header Utilities (Search & Notif Area for Mobile/Core) */}
        <div className="flex items-center justify-between gap-4 bg-white dark:bg-slate-950 p-2 border-b border-slate-200/80 dark:border-slate-800 pb-4 sticky top-0 z-20 md:relative">
          {/* Mobile visible logo */}
          <div className="flex items-center gap-2 md:hidden">
            <span className="font-sans font-bold italic tracking-tighter text-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent select-none">
              Pixora
            </span>
          </div>

          {/* Search bar helper */}
          <div className="flex-1 max-w-sm relative">
            <input
              type="text"
              placeholder="Search captions or usernames..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl pl-9 pr-4 py-2 text-slate-800 dark:text-slate-100 outline-none focus:border-slate-300 dark:focus:border-slate-700 transition-all font-sans"
            />
            <Search className="absolute left-3 top-2.5 text-slate-400 dark:text-slate-500" size={14} />
          </div>

          {/* Mini-Notif Trigger */}
          <div className="relative">
            <button 
              onClick={() => {
                setShowNotificationsDropdown(!showNotificationsDropdown);
                if (!showNotificationsDropdown) {
                  markNotificationsAsRead();
                }
              }}
              className="relative p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-xl transition-colors cursor-pointer"
            >
              <BellRing size={18} className={unreadCount > 0 ? "text-rose-500 animate-swing" : "text-slate-600 dark:text-slate-400"} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white dark:border-slate-950" />
              )}
            </button>

            {/* Notifications Drops list */}
            <AnimatePresence>
              {showNotificationsDropdown && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setShowNotificationsDropdown(false)} />
                  <motion.div 
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-2 z-40"
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  >
                    <div className="p-3 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Activity Notifications</span>
                      <button 
                        onClick={() => {
                          markNotificationsAsRead();
                          setShowNotificationsDropdown(false);
                        }}
                        className="text-[10px] text-rose-500 font-semibold hover:underline"
                      >
                        Dismiss
                      </button>
                    </div>

                    <div className="flex flex-col gap-1 max-h-80 overflow-y-auto p-1">
                      {notifications.length === 0 ? (
                        <div className="text-center py-6 text-slate-400 text-xs">No recent notifications</div>
                      ) : (
                        notifications.map((notif) => (
                          <div key={notif.id} className="flex gap-2.5 items-center p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                            <img src={notif.user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-100 dark:border-slate-850" />
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] text-slate-800 dark:text-slate-200">
                                <span className="font-bold">{notif.user.username}</span> {notif.text}
                              </p>
                              <span className="text-[9px] text-slate-400 font-mono">{notif.timestamp}</span>
                            </div>
                            {notif.postImageUrl && (
                              <img src={notif.postImageUrl} alt="" className="w-7 h-7 rounded object-cover flex-shrink-0" />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 1. STORIES BAR */}
        <section id="stories-section" className="bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 flex gap-4 overflow-x-auto scrollbar-none select-none shadow-sm">
          {/* Add story item */}
          <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
            <div 
              onClick={() => storyFileInputRef.current?.click()} 
              className="relative w-15 h-15 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-800 p-0.5 flex items-center justify-center cursor-pointer hover:border-pink-500 dark:hover:border-pink-500 transition-colors group"
            >
              <img
                src={currentUser.avatarUrl}
                alt="My profile"
                referrerPolicy="no-referrer"
                className="w-full h-full rounded-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-black/10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="absolute bottom-0 right-0 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 rounded-full p-1 text-white shadow-md shadow-pink-500/10">
                <Plus size={12} strokeWidth={3} />
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-500 text-center">My Story</span>
            
            {/* Invisible Input for uploading photo content */}
            <input 
              type="file" 
              accept="image/*" 
              ref={storyFileInputRef} 
              onChange={handleStoryUpload} 
              className="hidden" 
            />
          </div>

          {/* Map current stories */}
          {stories.map((story, idx) => (
            <div 
              key={story.id} 
              onClick={() => setSelectedStoryIndex(idx)}
              className="flex flex-col items-center gap-1.5 flex-shrink-0 cursor-pointer group"
            >
              <div 
                className={`w-15 h-15 rounded-full p-[2.5px] transition-transform group-hover:scale-103 ${
                  story.isSeen 
                    ? "bg-slate-200 dark:bg-slate-800" 
                    : "bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600"
                }`}
              >
                <div className="w-full h-full bg-white dark:bg-slate-950 p-[2px] rounded-full">
                  <img
                    src={story.user.avatarUrl}
                    alt={story.user.username}
                    referrerPolicy="no-referrer"
                    className="w-full h-full rounded-full object-cover"
                  />
                </div>
              </div>
              <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[65px]">
                {story.user.username}
              </span>
            </div>
          ))}
        </section>

        {/* 2. MAIN FEED LIST WITH SEARCH FILTERS */}
        <main className="flex flex-col">
          {filteredPosts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-8 flex flex-col gap-4 items-center">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-500 rounded-full">
                <Flame size={24} className="animate-bounce" />
              </div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-white">No Matching Posts Found</h3>
              <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                Try searching for standard hashtags like <span className="font-semibold">#travelphotography</span>, food topics, or clear captions.
              </p>
              <button 
                onClick={() => setSearchQuery("")}
                className="mt-2 text-xs font-semibold px-4 py-2 bg-slate-900 border border-transparent dark:bg-slate-100 text-white dark:text-slate-950 rounded-xl"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))
          )}
        </main>
      </div>

      {/* RIGHT COLUMN: Desktop Suggested Panel */}
      <div className="lg:col-span-4 flex flex-col gap-6 hidden lg:block sticky top-6 self-start">
        {/* Active Session Bio card */}
        <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-50/40 dark:bg-slate-900/10 border border-slate-50 dark:border-slate-900/50 p-4">
          <div className="flex items-center gap-3">
            <img
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border border-slate-100 dark:border-slate-800"
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {currentUser.username}
              </span>
              <span className="text-[10px] text-slate-500 font-medium">
                {currentUser.name}
              </span>
            </div>
          </div>
          <span className="text-[10px] font-bold text-rose-500 uppercase tracking-widest flex items-center gap-1 select-none">
            <Plus size={10} strokeWidth={3} />
            Online
          </span>
        </div>

        {/* Core items list */}
        <div className="flex flex-col gap-4 bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Suggestions for you
            </span>
            <span className="text-[10px] font-bold text-slate-900 dark:text-white hover:underline cursor-pointer select-none">
              See All
            </span>
          </div>

          <div className="flex flex-col gap-4">
            {suggestedUsers.map((user) => (
              <div key={user.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={user.avatarUrl}
                    alt={user.username}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate leading-none mb-1">
                      {user.username}
                    </span>
                    <span className="text-[10px] text-slate-400 truncate leading-none">
                      {user.reason}
                    </span>
                  </div>
                </div>

                {/* Simulated follow toggles */}
                <button
                  onClick={() => toggleFollowUser(user.id)}
                  className={`text-xs font-bold p-1 px-2.5 rounded-lg transition-colors cursor-pointer select-none ${
                    user.isFollowing 
                      ? "bg-slate-50 dark:bg-slate-900 text-slate-400 border border-slate-100 dark:border-slate-800" 
                      : "bg-rose-50 dark:bg-rose-950/20 text-rose-500 hover:bg-rose-100/50"
                  }`}
                >
                  {user.isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Trending Bento Section */}
        <div className="flex flex-col bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 gap-3 shadow-sm">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Explore Trends
            </h3>
            <span className="text-[10px] font-bold text-slate-900 dark:text-white hover:underline cursor-pointer select-none">
              See All
            </span>
          </div>
          <div className="grid grid-cols-2 grid-rows-3 gap-2 h-48">
            <div className="rounded-xl bg-orange-50/80 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 p-3 flex flex-col justify-end text-left hover:scale-[1.02] transition-transform cursor-pointer">
              <p className="text-[9px] text-orange-600 dark:text-orange-400 font-bold leading-none mb-0.5">TRENDING</p>
              <p className="text-[11px] font-bold text-slate-800 dark:text-orange-100 leading-tight">#Summer26</p>
            </div>
            <div className="row-span-2 rounded-xl bg-purple-50/80 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 p-3 flex flex-col justify-end text-left hover:scale-[1.02] transition-transform cursor-pointer">
              <p className="text-[9px] text-purple-600 dark:text-purple-400 font-bold leading-none mb-0.5">HOT TOPIC</p>
              <p className="text-[11px] font-bold text-slate-850 dark:text-purple-100 leading-tight">AI in Art History</p>
            </div>
            <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 p-3 flex flex-col justify-end text-left hover:scale-[1.02] transition-transform cursor-pointer">
              <p className="text-[9px] text-blue-600 dark:text-blue-400 font-bold leading-none mb-0.5">COMMUNITY</p>
              <p className="text-[11px] font-bold text-slate-800 dark:text-blue-100 leading-tight">Photo Walk</p>
            </div>
            <div className="col-span-2 rounded-xl bg-green-50/80 dark:bg-green-950/20 border border-green-100 dark:border-green-900/30 p-2.5 flex flex-col justify-center items-center text-center hover:scale-[1.01] transition-transform cursor-pointer">
              <p className="text-[11px] font-bold text-green-800 dark:text-green-100 leading-none">Weekly Challenge</p>
              <p className="text-[9px] text-green-600 dark:text-green-400 mt-1">"Geometric Shadows"</p>
            </div>
          </div>
        </div>

        {/* Minimal Copyright details */}
        <div className="px-5 text-[10px] text-slate-400 dark:text-slate-500 flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-2">
            <span>About</span><span>Help</span><span>Press</span><span>API</span><span>Jobs</span><span>Privacy</span><span>Terms</span>
          </div>
          <span>© 2026 PIXORA INC. FROM WORKSPACE</span>
        </div>
      </div>
    </div>
  );
}
