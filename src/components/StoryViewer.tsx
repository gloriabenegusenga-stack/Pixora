/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../AppContext";
import { X, ChevronLeft, ChevronRight, Send, Volume2, Play, Pause } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function StoryViewer() {
  const { 
    stories, 
    selectedStoryIndex, 
    setSelectedStoryIndex, 
    markStoryAsSeen, 
    sendDirectMessage 
  } = useApp();

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [justReplied, setJustReplied] = useState(false);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  const duration = 4000; // 4 seconds per slide
  const [progress, setProgress] = useState(0);

  if (selectedStoryIndex === null || !stories[selectedStoryIndex]) {
    return null;
  }

  const currentStoryUser = stories[selectedStoryIndex];
  const images = currentStoryUser.imageUrls;
  const currentImage = images[activeSlideIndex];

  // Auto-mark story as seen
  useEffect(() => {
    markStoryAsSeen(currentStoryUser.id);
  }, [selectedStoryIndex, currentStoryUser.id]);

  // Reset slide index when opening a new user's stories
  useEffect(() => {
    setActiveSlideIndex(0);
    setProgress(0);
  }, [selectedStoryIndex]);

  // Tick progress every 100ms
  useEffect(() => {
    if (isPaused) {
      if (progressInterval.current) clearInterval(progressInterval.current);
      return;
    }

    const start = Date.now();
    const tickTime = 100;
    const step = (tickTime / duration) * 100;

    progressInterval.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + step;
      });
    }, tickTime);

    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current);
    };
  }, [activeSlideIndex, selectedStoryIndex, isPaused]);

  const handleNext = () => {
    if (activeSlideIndex < images.length - 1) {
      setActiveSlideIndex((prev) => prev + 1);
      setProgress(0);
    } else {
      // Go to next user's story
      if (selectedStoryIndex < stories.length - 1) {
        setSelectedStoryIndex(selectedStoryIndex + 1);
      } else {
        // Wrap up/close
        handleClose();
      }
    }
  };

  const handlePrev = () => {
    if (activeSlideIndex > 0) {
      setActiveSlideIndex((prev) => prev - 1);
      setProgress(0);
    } else {
      // Go to previous user's story
      if (selectedStoryIndex > 0) {
        setSelectedStoryIndex(selectedStoryIndex - 1);
      } else {
        // At the absolute start, reset progress
        setProgress(0);
      }
    }
  };

  const handleClose = () => {
    setSelectedStoryIndex(null);
    setActiveSlideIndex(0);
    setProgress(0);
    setIsPaused(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    // Send DM to this user
    sendDirectMessage(currentStoryUser.user.id, `Replied to your story: "${replyText}"`);
    setReplyText("");
    setJustReplied(true);

    // Briefly pause slide for reply confirmation
    setIsPaused(true);
    setTimeout(() => {
      setJustReplied(false);
      setIsPaused(false);
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div 
        id="story-viewer-overlay" 
        className="fixed inset-0 bg-slate-950/98 backdrop-blur-md flex items-center justify-center z-50 select-none pb-safe-bottom"
        onClick={handleClose}
      >
        {/* Navigation - Click zones */}
        <div className="absolute inset-0 flex">
          <div 
            className="w-1/3 h-full cursor-west-resize" 
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
          />
          <div 
            className="w-1/3 h-full cursor-pointer" 
            onClick={(e) => {
              e.stopPropagation();
              setIsPaused(!isPaused);
            }}
          />
          <div 
            className="w-1/3 h-full cursor-east-resize" 
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
          />
        </div>

        {/* Story Viewer Frame Card */}
        <div 
          className="relative w-full max-w-md aspect-[9/16] bg-slate-900 rounded-2xl overflow-hidden flex flex-col justify-between p-4 shadow-2xl border border-slate-900/50 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Top Info HUD */}
          <div className="w-full flex flex-col gap-3 z-20">
            {/* Multi-story slide lines */}
            <div className="flex gap-1.5 w-full">
              {images.map((_, i) => {
                let widthPercent = 0;
                if (i < activeSlideIndex) widthPercent = 100;
                else if (i === activeSlideIndex) widthPercent = progress;

                return (
                  <div key={i} className="h-1 flex-1 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-white transition-all ease-linear"
                      style={{ 
                        width: `${widthPercent}%`,
                        transitionDuration: i === activeSlideIndex ? '100ms' : '0ms'
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* User credentials */}
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <img
                  src={currentStoryUser.user.avatarUrl}
                  alt={currentStoryUser.user.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover border-2 border-rose-500"
                />
                <div className="flex flex-col">
                  <span className="text-sm font-semibold text-white drop-shadow">
                    {currentStoryUser.user.username}
                  </span>
                  <span className="text-[10px] text-white/70 drop-shadow">
                    {currentStoryUser.timestamp}
                  </span>
                </div>
              </div>

              {/* Action utilities */}
              <div className="flex items-center gap-3 text-white">
                <button 
                  onClick={() => setIsPaused(!isPaused)} 
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  {isPaused ? <Play size={18} /> : <Pause size={18} />}
                </button>
                <button 
                  onClick={handleClose} 
                  className="p-1 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          </div>

          {/* Active Story Image with smooth entry transitions */}
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950">
            <motion.img
              key={currentImage}
              src={currentImage}
              alt="Story Content"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-2xl"
              initial={{ opacity: 0.8, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            />
          </div>

          {/* Overlay text message confirmations */}
          <AnimatePresence>
            {justReplied && (
              <motion.div 
                className="absolute inset-0 bg-slate-950/70 flex flex-col gap-2 items-center justify-center z-30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="bg-white/10 border border-white/20 px-4 py-2.5 rounded-full backdrop-blur text-white font-medium text-sm flex items-center gap-2">
                  <Send size={14} className="text-emerald-400 rotate-45" />
                  Message sent successfully!
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Custom Interaction Reply Box */}
          <div className="w-full flex items-center gap-2 z-20">
            <form 
              onSubmit={handleSendMessage} 
              className="flex-1 flex items-center bg-slate-900/60 hover:bg-slate-900/80 focus-within:bg-slate-900/95 border border-white/10 focus-within:border-white/30 backdrop-blur rounded-full px-4 py-2 transition-colors duration-200"
            >
              <input
                type="text"
                placeholder={`Replying to ${currentStoryUser.user.username}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                className="flex-1 bg-transparent text-sm text-white placeholder-white/50 border-none outline-none pr-2"
                id="story-reply-input"
              />
              <button 
                type="submit" 
                disabled={!replyText.trim()}
                className={`text-white transition-opacity ${replyText.trim() ? "opacity-100 cursor-pointer" : "opacity-30 cursor-default"}`}
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* Absolute Left & Right Manual Arrows (Desktop assistance) */}
        {selectedStoryIndex > 0 && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }} 
            className="absolute left-4 lg:left-24 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all hidden md:flex items-center justify-center border border-white/5 cursor-pointer hover:scale-105"
          >
            <ChevronLeft size={24} />
          </button>
        )}

        {selectedStoryIndex < stories.length - 1 && (
          <button 
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }} 
            className="absolute right-4 lg:right-24 p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all hidden md:flex items-center justify-center border border-white/5 cursor-pointer hover:scale-105"
          >
            <ChevronRight size={24} />
          </button>
        )}
      </div>
    </AnimatePresence>
  );
}
