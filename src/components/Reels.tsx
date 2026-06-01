/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../AppContext";
import { 
  Play, 
  Pause, 
  Heart, 
  MessageCircle, 
  Share2, 
  Bookmark, 
  Volume2, 
  VolumeX, 
  Music, 
  Flame, 
  ChevronUp, 
  ChevronDown, 
  Send,
  Sparkles,
  Eye,
  TrendingUp,
  Smile,
  Plus
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MOCK_USERS } from "../mockData";

interface ReelComment {
  id: string;
  username: string;
  avatarUrl: string;
  text: string;
  timestamp: string;
}

interface Reel {
  id: string;
  user: typeof MOCK_USERS[0];
  videoUrl: string;
  caption: string;
  musicTrack: string;
  musicArtist: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  hasLiked?: boolean;
  isBookmarked?: boolean;
  comments: ReelComment[];
}

const MOCK_REELS_DATA: Reel[] = [
  {
    id: "reel-1",
    user: MOCK_USERS[4], // Maya Patel
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-light-12402-large.mp4",
    caption: "Midnight stroll through the shimmering neon alleys of Tokyo. Catching those cyberpunk frequencies 🌌⚡ #neontokyo #cyberpunk #streetstyle",
    musicTrack: "Neo-Tokyo Synthwave Pulse",
    musicArtist: "Dystopian Echoes",
    likesCount: 5412,
    commentsCount: 382,
    sharesCount: 1290,
    viewsCount: 42800,
    hasLiked: false,
    isBookmarked: false,
    comments: [
      {
        id: "rc1",
        username: "luna.design",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=50&h=50&q=80",
        text: "The cyberpunk lighting reflects so beautifully on the clothes!",
        timestamp: "5m ago"
      },
      {
        id: "rc2",
        username: "chef_marcus",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Incredible frame rate. Captures the mood perfectly as expected 🔥",
        timestamp: "2m ago"
      }
    ]
  },
  {
    id: "reel-2",
    user: MOCK_USERS[2], // Luna Chen
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-mysterious-glowing-mushrooms-in-a-forest-48645-large.mp4",
    caption: "Chasing magical bioluminescent silhouettes under the whispering pines 🌲🍄 Nature's hidden playground. #bioluminescence #forestmagic #aesthetic",
    musicTrack: "Bioluminescent Forest Whispers",
    musicArtist: "Lumina Ambience",
    likesCount: 8942,
    commentsCount: 651,
    sharesCount: 2240,
    viewsCount: 78900,
    hasLiked: true,
    isBookmarked: true,
    comments: [
      {
        id: "rc3",
        username: "wanderlust_sophie",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Oh wow!! Where on earth is this secret forest??",
        timestamp: "12m ago"
      },
      {
        id: "rc4",
        username: "outdoor_kai",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
        text: "That glow is surreal. Excellent night exposures Luna!",
        timestamp: "8m ago"
      }
    ]
  },
  {
    id: "reel-3",
    user: MOCK_USERS[3], // Kai Vance
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
    caption: "Waking up to the calming symphony of roaring alpine streams in the heart of glacier peaks. Pure medicine for the soul. 🏔️💧 #adventurelife #backpacking",
    musicTrack: "Alpine Morning Streams",
    musicArtist: "Glacier Sonata",
    likesCount: 3108,
    commentsCount: 198,
    sharesCount: 540,
    viewsCount: 21600,
    hasLiked: false,
    isBookmarked: false,
    comments: [
      {
        id: "rc5",
        username: "nova_beams",
        avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Gives me instant peace. I love the sun flares on the creek.",
        timestamp: "20m ago"
      }
    ]
  },
  {
    id: "reel-4",
    user: MOCK_USERS[0], // Sophie Dubois
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-waves-in-the-ocean-near-the-shore-41595-large.mp4",
    caption: "Salty shores & hypnotic waves washing over pristine sandy bays. Summer is a state of mind 🌊🏝️🐚 #oceanvibes #islandparadise #coastalliving",
    musicTrack: "Tidal Waves (Ambient Chill)",
    musicArtist: "Solitude Surf",
    likesCount: 7114,
    commentsCount: 420,
    sharesCount: 1610,
    viewsCount: 54000,
    hasLiked: false,
    isBookmarked: true,
    comments: [
      {
        id: "rc6",
        username: "luna.design",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=50&h=50&q=80",
        text: "The blue gradient is absolute beach perfection!",
        timestamp: "1h ago"
      }
    ]
  }
];

export default function Reels() {
  const { currentUser, theme } = useApp();
  const [reels, setReels] = useState<Reel[]>(() => {
    const saved = localStorage.getItem("pixora_reels_posts");
    return saved ? JSON.parse(saved) : MOCK_REELS_DATA;
  });
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [commentInput, setCommentInput] = useState("");
  const [showHeartOverlay, setShowHeartOverlay] = useState(false);
  const [showShareNotification, setShowShareNotification] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);

  const currentReel = reels[currentIndex];

  useEffect(() => {
    localStorage.setItem("pixora_reels_posts", JSON.stringify(reels));
  }, [reels]);

  // Restart video and autoplay when index changes
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
      if (isPlaying) {
        videoRef.current.play().catch(() => {
          // Play might fail if browser blocks autoplay without user interaction
          setIsPlaying(false);
        });
      }
    }
  }, [currentIndex]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleLike = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    setReels(prev => prev.map((r, i) => {
      if (i === currentIndex) {
        const isLiking = !r.hasLiked;
        return {
          ...r,
          hasLiked: isLiking,
          likesCount: isLiking ? r.likesCount + 1 : r.likesCount - 1
        };
      }
      return r;
    }));

    if (!currentReel.hasLiked) {
      setShowHeartOverlay(true);
      setTimeout(() => setShowHeartOverlay(false), 800);
    }
  };

  const handleVideoDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!currentReel.hasLiked) {
      handleLike();
    } else {
      setShowHeartOverlay(true);
      setTimeout(() => setShowHeartOverlay(false), 800);
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReels(prev => prev.map((r, i) => {
      if (i === currentIndex) {
        return {
          ...r,
          isBookmarked: !r.isBookmarked
        };
      }
      return r;
    }));
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    setReels(prev => prev.map((r, i) => {
      if (i === currentIndex) {
        return {
          ...r,
          sharesCount: r.sharesCount + 1
        };
      }
      return r;
    }));
    setShowShareNotification(true);
    setTimeout(() => setShowShareNotification(false), 3000);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment: ReelComment = {
      id: `comment-${Date.now()}`,
      username: currentUser.username,
      avatarUrl: currentUser.avatarUrl,
      text: commentInput.trim(),
      timestamp: "Just now"
    };

    setReels(prev => prev.map((r, i) => {
      if (i === currentIndex) {
        return {
          ...r,
          comments: [newComment, ...r.comments],
          commentsCount: r.commentsCount + 1
        };
      }
      return r;
    }));

    setCommentInput("");
  };

  const nextReel = () => {
    if (currentIndex < reels.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsPlaying(true);
    }
  };

  const prevReel = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setIsPlaying(true);
    }
  };

  const handleTagShortcut = (tag: string) => {
    setCommentInput(prev => {
      const space = prev ? (prev.endsWith(" ") ? "" : " ") : "";
      return prev + space + tag + " ";
    });
  };

  return (
    <div id="reels-root" className="w-full select-none">
      
      {/* Mobile Top Navigation Accent Header */}
      <div className="flex md:hidden items-center justify-between pb-3 border-b border-slate-200/80 dark:border-slate-800 mb-4 px-2">
        <span className="font-sans font-bold italic tracking-tighter text-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent">
          Pixora Reels
        </span>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 px-3 py-1 rounded-full text-[10px] font-bold text-slate-500 dark:text-slate-450 border border-slate-250 dark:border-slate-800">
          <Flame size={12} className="text-orange-500 animate-pulse" />
          <span>TRENDING ALGORITHMIC FEED</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full items-start">
        
        {/* ========================================================
            COLUMN 1: THE PHONE-FORMAT REELS CINEMATIC PLAYER (lg:col-span-5)
            ======================================================== */}
        <div className="lg:col-span-5 flex flex-col items-center">
          
          {/* Main vertical phone-ratio container */}
          <div 
            id="reels-phone-gate" 
            onClick={togglePlay}
            className="w-full max-w-[360px] aspect-[9/16] bg-slate-950 rounded-3xl overflow-hidden shadow-2xl relative border-4 border-slate-900/90 dark:border-slate-805/80 flex items-center justify-center cursor-pointer group"
          >
            {/* Real Looping Video Element */}
            <video
              ref={videoRef}
              src={currentReel.videoUrl}
              loop
              muted={isMuted}
              autoPlay
              playsInline
              onDoubleClick={handleVideoDoubleClick}
              className="w-full h-full object-cover select-none"
            />

            {/* Absolute Ambient Background Blur Behind Video */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 z-10 text-left flex flex-col gap-2.5 select-none" onClick={e => e.stopPropagation()}>
              
              {/* Creator details overlay */}
              <div className="flex items-center gap-3">
                <img 
                  src={currentReel.user.avatarUrl} 
                  alt={currentReel.user.name} 
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-white/90 shadow-md"
                />
                <div className="text-white text-xs">
                  <p className="font-bold tracking-tight shadow-text hover:underline cursor-pointer">
                    @{currentReel.user.username}
                  </p>
                  <p className="text-[10px] text-slate-350 opacity-90 shadow-text">
                    {currentReel.user.name}
                  </p>
                </div>
              </div>

              {/* Caption details overlay */}
              <p className="text-white text-[11px] leading-relaxed shadow-text select-text pr-4 line-clamp-2">
                {currentReel.caption}
              </p>

              {/* Music overlay banner */}
              <div className="flex items-center gap-2 bg-black/45 backdrop-blur-sm p-1.5 px-3 rounded-full text-white text-[10px] font-medium w-fit max-w-[80%] overflow-hidden border border-white/10 mt-1 select-none">
                <Music size={11} className="text-pink-400 flex-shrink-0 animate-pulse" />
                <span className="truncate select-all">{currentReel.musicTrack} • {currentReel.musicArtist}</span>
              </div>
            </div>

            {/* Quick action triggers overlay on the right wall (Instagram style) */}
            <div className="absolute right-3.5 bottom-24 flex flex-col gap-5 text-white z-10 select-none pb-4" onClick={e => e.stopPropagation()}>
              
              <button 
                onClick={handleLike}
                className="flex flex-col items-center group/btn active:scale-90 transition-transform"
              >
                <span className={`p-2.5 rounded-full backdrop-blur-md shadow-lg border border-white/10 transition-all ${
                  currentReel.hasLiked 
                    ? "bg-red-500 text-white" 
                    : "bg-black/40 text-white hover:bg-black/60"
                }`}>
                  <Heart size={18} fill={currentReel.hasLiked ? "currentColor" : "none"} strokeWidth={2.5} className={currentReel.hasLiked ? "animate-bounce" : ""} />
                </span>
                <span className="text-[10px] font-bold mt-1 shadow-xs">{currentReel.likesCount}</span>
              </button>

              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  // Scoll comments pane into view on smaller displays
                  document.getElementById("comments-card-anchor")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex flex-col items-center group/btn active:scale-90 transition-transform"
              >
                <span className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md shadow-lg border border-white/10 transition-all">
                  <MessageCircle size={18} strokeWidth={2.5} />
                </span>
                <span className="text-[10px] font-bold mt-1 shadow-xs">{currentReel.commentsCount}</span>
              </button>

              <button 
                onClick={handleShare}
                className="flex flex-col items-center group/btn active:scale-90 transition-transform"
              >
                <span className="p-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white backdrop-blur-md shadow-lg border border-white/10 transition-all">
                  <Share2 size={18} strokeWidth={2.5} />
                </span>
                <span className="text-[10px] font-bold mt-1 shadow-xs">{currentReel.sharesCount}</span>
              </button>

              <button 
                onClick={handleBookmark}
                className="flex flex-col items-center group/btn"
              >
                <span className={`p-2.5 rounded-full backdrop-blur-md shadow-lg border border-white/10 transition-all ${
                  currentReel.isBookmarked 
                    ? "bg-amber-500 text-white" 
                    : "bg-black/40 text-white hover:bg-black/60"
                }`}>
                  <Bookmark size={18} fill={currentReel.isBookmarked ? "currentColor" : "none"} strokeWidth={2.5} />
                </span>
                <span className="text-[10px] font-bold mt-1 shadow-xs">Saved</span>
              </button>

            </div>

            {/* Quick sound controller overlay */}
            <button 
              onClick={toggleMute}
              className="absolute top-4 right-4 z-15 bg-black/40 hover:bg-black/60 text-white p-2 rounded-full border border-white/10 backdrop-blur-sm transition-colors cursor-pointer select-none"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>

            {/* Big floating play/pause overlay triggered on toggle */}
            {!isPlaying && (
              <div className="absolute inset-0 bg-black/30 flex items-center justify-center animate-fade-in z-5 select-none">
                <span className="p-4 bg-white/15 backdrop-blur-md rounded-full text-white shadow-xl border border-white/20 scale-110">
                  <Play size={28} fill="currentColor" className="ml-1" />
                </span>
              </div>
            )}

            {/* Dynamic double-tap heart visual animation popup */}
            <AnimatePresence>
              {showHeartOverlay && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.3 }}
                  animate={{ opacity: 1, scale: 1.2 }}
                  exit={{ opacity: 0, scale: 1.6 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none z-15 text-red-500 select-none"
                >
                  <Heart size={100} fill="currentColor" className="drop-shadow-lg" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Share Success Toast Indicator inside viewport */}
            <AnimatePresence>
              {showShareNotification && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="absolute top-4 left-4 right-16 bg-slate-900/90 text-white text-[11px] font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 border border-white/10 backdrop-blur-md shadow-xl z-20 text-left select-none"
                >
                  <Sparkles size={13} className="text-pink-400 animate-spin" /> Link copied to clipboard! Shared stream.
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Simple next/previous grid pagination controls beneath video phone-gate */}
          <div className="flex items-center gap-3 mt-4 w-full max-w-[360px] select-none justify-between">
            <button
              onClick={prevReel}
              disabled={currentIndex === 0}
              className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-xs ${
                currentIndex === 0
                  ? "bg-slate-100 outline-none text-slate-350 dark:bg-slate-900 dark:text-slate-700 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : "bg-white text-slate-700 dark:bg-slate-950 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 active:scale-98 cursor-pointer"
              }`}
            >
              <ChevronUp size={14} /> Back
            </button>
            <div className="text-[11px] font-mono font-semibold text-slate-400 dark:text-slate-550 select-none bg-slate-100/60 dark:bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-150 dark:border-slate-800">
              {currentIndex + 1} / {reels.length}
            </div>
            <button
              onClick={nextReel}
              disabled={currentIndex === reels.length - 1}
              className={`flex-1 py-2 px-3 rounded-xl border flex items-center justify-center gap-1.5 text-xs font-bold transition-all shadow-xs ${
                currentIndex === reels.length - 1
                  ? "bg-slate-100 outline-none text-slate-350 dark:bg-slate-900 dark:text-slate-700 border-slate-200 dark:border-slate-800 cursor-not-allowed"
                  : "bg-white text-slate-700 dark:bg-slate-950 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 active:scale-98 cursor-pointer"
              }`}
            >
              Next <ChevronDown size={14} />
            </button>
          </div>

        </div>

        {/* ========================================================
            COLUMN 2: THE SIDEBAR BENTO GRID WIDGET ARRAY (lg:col-span-7)
            ======================================================== */}
        <div className="lg:col-span-7 flex flex-col gap-5 w-full">
          
          {/* Card 1: Interactive Creator Briefing bento box */}
          <div className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs flex flex-col md:flex-row gap-4 items-center justify-between text-left">
            <div className="flex items-center gap-4">
              <div className="relative w-14 h-14 rounded-full p-[2.5px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shadow-xs flex-shrink-0">
                <img
                  src={currentReel.user.avatarUrl}
                  alt={currentReel.user.name}
                  className="w-full h-full rounded-full object-cover p-[2px] bg-white dark:bg-slate-950"
                />
                <span className="absolute bottom-0 right-0 bg-purple-600 text-white rounded-full p-0.5 border border-white dark:border-slate-950">
                  <Plus size={10} />
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-850 dark:text-white hover:underline cursor-pointer">
                    @{currentReel.user.username}
                  </span>
                  <span className="text-[9px] font-mono tracking-widest px-1.5 py-0.5 bg-pink-50 dark:bg-pink-950/20 border border-pink-100 dark:border-pink-900/30 text-pink-600 dark:text-pink-400 rounded-full font-bold uppercase leading-none">
                    CREATOR
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">{currentReel.user.name} • {currentReel.user.followersCount?.toLocaleString() || "15k"} followers</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-1 font-medium">{currentReel.user.bio || "Pixora verified storytelling master."}</p>
              </div>
            </div>
            
            <button className="flex-shrink-0 w-full md:w-auto px-4 py-2 bg-slate-950 hover:bg-slate-850 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-150 text-white text-xs rounded-xl font-bold transition-all shadow-xs">
              Follow Creator
            </button>
          </div>

          {/* Grid Layout Row: Two column bento metrics block on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Bento block A: Sound Track spinning vinyl visualizer */}
            <div className="rounded-2xl bg-gradient-to-tr from-purple-50/40 to-pink-50/10 dark:from-purple-950/10 dark:to-pink-950/5 border border-purple-100/60 dark:border-purple-900/30 p-5 flex items-center gap-4 text-left shadow-xs overflow-hidden relative">
              <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 blur-2xl rounded-full" />
              
              {/* Rotating simulated vinyl cylinder */}
              <div className="relative w-14 h-14 rounded-full bg-slate-950 border-4 border-slate-800/80 shadow-md flex items-center justify-center flex-shrink-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-500/20 to-pink-500/20 select-none" />
                <div className="w-4 h-4 rounded-full bg-white dark:bg-slate-950 z-10 border border-slate-700/60" />
                <div className="absolute inset-[3px] border border-dashed border-slate-805/30 rounded-full animate-spin [animation-duration:8s]" />
              </div>
              
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-bold text-purple-600 dark:text-purple-400 tracking-wider uppercase block">CURRENT AUDIO</span>
                <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate mt-0.5">{currentReel.musicTrack}</p>
                <p className="text-[10px] text-slate-500 truncate leading-tight mt-0.2">by {currentReel.musicArtist}</p>
              </div>
            </div>

            {/* Bento block B: Quick Reels Stats Tracker */}
            <div className="rounded-2xl bg-[#E8F5E9]/45 dark:bg-emerald-950/20 border border-emerald-100/60 dark:border-emerald-900/30 p-5 flex items-center gap-4 text-left shadow-xs">
              <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 animate-pulse">
                <Eye size={18} />
              </div>
              <div className="flex-1">
                <span className="text-[9px] font-bold text-emerald-800 dark:text-emerald-400 tracking-wider uppercase block">REEL METRICS</span>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 leading-tight mt-0.5">{(currentReel.viewsCount).toLocaleString()} Views</p>
                <p className="text-[10px] text-slate-500 leading-none">Instant algorithmic indexing</p>
              </div>
            </div>

          </div>

          {/* Card 2: Interactive Comment Thread & Input bento box */}
          <div id="comments-card-anchor" className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs text-left flex flex-col h-[270px] justify-between">
            
            {/* Header info bar */}
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 dark:border-slate-900">
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                💬 Engagement Box ({currentReel.comments.length} Comments)
              </span>
              <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full border border-emerald-100 dark:border-emerald-900/30">
                LIVE SYNCED
              </span>
            </div>

            {/* Scroller area for comments list */}
            <div className="flex-1 overflow-y-auto pr-1 py-3 space-y-3.5 scrollbar-thin">
              {currentReel.comments.length === 0 ? (
                <div className="h-full flex items-center justify-center flex-col text-slate-400">
                  <p className="text-xs font-semibold">No comments yet.</p>
                  <p className="text-[10px] text-slate-500">Be the very first to leave a thought below!</p>
                </div>
              ) : (
                currentReel.comments.map((comment) => (
                  <div key={comment.id} className="flex gap-3 text-xs leading-normal">
                    <img
                      src={comment.avatarUrl}
                      alt={comment.username}
                      className="w-7 h-7 rounded-full object-cover border border-slate-150 dark:border-slate-800 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-bold text-slate-850 dark:text-slate-200 hover:underline cursor-pointer">
                          {comment.username}
                        </span>
                        <span className="text-[9px] text-slate-400 dark:text-slate-550 font-mono">
                          {comment.timestamp}
                        </span>
                      </div>
                      <p className="text-slate-600 dark:text-slate-400 mt-0.5 select-text">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Tags quick helper shelf above text field */}
            <div className="flex gap-1.5 flex-wrap py-2 border-t border-slate-100 dark:border-slate-900">
              <span className="text-[9px] text-slate-400 py-0.5 pr-1 font-bold">Quick add:</span>
              {["🔥 Amazing!", "😍 Beautiful!", "💯 Love this!", "✨ Magic!"].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTagShortcut(t)}
                  className="text-[9px] bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold px-2 py-0.5 border border-slate-200/80 dark:border-slate-850 rounded-md transition-all active:scale-95"
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Input Form container */}
            <form onSubmit={handleAddComment} className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="Leave a friendly comment on this reel..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  className="w-full text-xs bg-slate-100 dark:bg-slate-900 border border-transparent dark:border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-slate-800 dark:text-slate-100 outline-none focus:border-slate-350 dark:focus:border-slate-700 focus:bg-white dark:focus:bg-slate-950 transition-all font-sans"
                />
                <span className="absolute right-3 top-3 text-slate-400 cursor-pointer hover:text-slate-600">
                  <Smile size={14} />
                </span>
              </div>
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className={`p-2.5 rounded-xl flex items-center justify-center transition-all ${
                  commentInput.trim()
                    ? "bg-gradient-to-tr from-purple-600 to-pink-500 hover:brightness-105 text-white active:scale-95 cursor-pointer"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed border border-slate-200/40 dark:border-slate-800"
                }`}
              >
                <Send size={14} />
              </button>
            </form>

          </div>

          {/* Quick interactive Bento list of remaining Reels */}
          <div className="rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs text-left">
            <h4 className="text-xs font-bold text-slate-450 dark:text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5 select-none">
              <TrendingUp size={13} className="text-pink-500" /> Swipe Other Reels
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 select-none">
              {reels.map((reel, rIdx) => (
                <div
                  key={reel.id}
                  onClick={() => {
                    setCurrentIndex(rIdx);
                    setIsPlaying(true);
                  }}
                  className={`group relative aspect-[9/11] rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                    rIdx === currentIndex
                      ? "border-pink-500 scale-[0.98] ring-2 ring-pink-500/20"
                      : "border-transparent opacity-80 hover:opacity-100 hover:scale-[1.02]"
                  }`}
                >
                  {/* Real static cover of video using standard HTML cover or unsplash sample fallback */}
                  <div className="w-full h-full bg-slate-900 relative">
                    <video
                      src={reel.videoUrl}
                      muted
                      preload="metadata"
                      className="w-full h-full object-cover pointer-events-none"
                    />
                    <div className="absolute inset-0 bg-black/45 group-hover:bg-black/30 transition-all flex flex-col justify-between p-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] bg-black/50 text-white px-1.5 py-0.5 rounded-md font-bold tracking-wider">
                          REEL
                        </span>
                        <div className="flex items-center gap-0.5 text-white text-[8px] font-bold">
                          <Eye size={8} /> {reel.likesCount > 5000 ? "9k" : "3k"}
                        </div>
                      </div>
                      <div className="text-white">
                        <p className="text-[8px] font-bold tracking-tight truncate">@{reel.user.username}</p>
                        <p className="text-[7px] text-slate-300 truncate">{reel.caption}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
