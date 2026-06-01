/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { useApp } from "../AppContext";
import { X, Image, MapPin, Smile, Loader2, Sparkles, Send } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreatePostModal({ isOpen, onClose }: CreatePostModalProps) {
  const { createNewPost, setCurrentTab, currentUser } = useApp();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isGeneratingCaptions, setIsGeneratingCaptions] = useState(false);
  const [suggestedCaptions, setSuggestedCaptions] = useState<{ caption: string; shortReason: string }[]>([]);
  const [showAISuggestions, setShowAISuggestions] = useState(false);

  const handleAskAICaptions = async () => {
    setIsGeneratingCaptions(true);
    setShowAISuggestions(true);
    try {
      const response = await fetch("/api/gemini/generate-caption", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: imagePreview,
          topic: caption || undefined,
        }),
      });
      if (!response.ok) throw new Error("GenAI server response failed");
      const data = await response.json();
      if (data.captions && Array.isArray(data.captions)) {
        setSuggestedCaptions(data.captions);
      } else {
        throw new Error("Invalid captions format received");
      }
    } catch (err) {
      console.error(err);
      // Fallback captions
      setSuggestedCaptions([
        {
          caption: `Chasing adventures and capturing moments that take my breath away! ${location ? `Greetings from ${location}! 📸✨` : "✨🌅"}`,
          shortReason: "Adventure inspiration",
        },
        {
          caption: "Finding beauty in every simple layer. Trusting the timing of my craft. #inspired #creativemindset",
          shortReason: "Artistic reflection",
        },
        {
          caption: "Weekend snapshots or quiet mornings? Grateful for these small steps. 🥞☕ #scenery #vibe",
          shortReason: "Cozy daily lifestyle",
        },
      ]);
    } finally {
      setIsGeneratingCaptions(false);
    }
  };

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImagePreview(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSharePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imagePreview) return;

    setIsPublishing(true);
    
    // Simulate real database delays
    await new Promise((resolve) => setTimeout(resolve, 1200));

    createNewPost(imagePreview, caption, location || undefined);
    
    // Reset state
    setImagePreview(null);
    setCaption("");
    setLocation("");
    setIsPublishing(false);
    
    // Close & Route home
    onClose();
    setCurrentTab("home");
  };

  // Add emoji helper
  const handleAddEmoji = (emoji: string) => {
    setCaption((prev) => prev + emoji);
  };

  const commonEmojis = ["✨", "🌲", "🏔️", "🥞", "🌇", "🍕", "🔥", "📸", "🍳", "✈️"];

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div 
          className="bg-white dark:bg-slate-950 w-full max-w-3xl rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 max-h-[90vh] md:max-h-[80vh] auto-rows-min"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
        >
          {/* Header block */}
          <header className="col-span-12 p-4 border-b border-slate-100 dark:border-slate-900 flex justify-between items-center bg-slate-50/50 dark:bg-slate-950">
            <span className="font-extrabold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <Sparkles size={16} className="text-rose-500 animate-spin" style={{ animationDuration: '4s' }} />
              Create New Visual Post
            </span>
            <button 
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 hover:bg-slate-100 dark:hover:bg-slate-900 rounded-full transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </header>

          {/* LEFT FILE CHOOSE CANVAS: Grid col 7 */}
          <div 
            className={`md:col-span-7 bg-slate-50 dark:bg-slate-900/40 relative flex flex-col items-center justify-center min-h-[250px] md:min-h-[400px] border-b md:border-b-0 md:border-r border-slate-100 dark:border-slate-900 select-none ${
              dragActive ? "bg-rose-50/30 border-rose-400" : ""
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
          >
            {imagePreview ? (
              <div className="relative w-full h-full flex items-center justify-center bg-black">
                <img
                  src={imagePreview}
                  alt="Pre uploading preview"
                  referrerPolicy="no-referrer"
                  className="w-full h-full max-h-[250px] md:max-h-[400px] object-contain"
                />
                {/* Close/Remove button */}
                <button 
                  onClick={() => setImagePreview(null)}
                  className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-black/80 text-white rounded-full transition-colors cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="flex flex-col items-center gap-3 text-center p-6 cursor-pointer hover:opacity-80 group w-full"
              >
                <div className="p-4 bg-white dark:bg-slate-950 text-slate-400 rounded-full border border-dashed border-slate-200 dark:border-slate-800 group-hover:border-rose-400 dark:group-hover:border-rose-500 transition-colors">
                  <Image size={28} className="text-slate-400 group-hover:text-rose-500 transition-colors" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Drag photo here</span>
                  <span className="text-[10px] text-slate-400 block mt-1">Accepts standard images from files explorer</span>
                </div>
                <button 
                  type="button"
                  className="mt-2 text-[10px] font-bold text-white bg-rose-500 hover:bg-rose-600 px-4 py-2 rounded-xl scale-95 group-hover:scale-100 transition-transform cursor-pointer"
                >
                  Select from Computer
                </button>
              </div>
            )}

            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </div>

          {/* RIGHT POST DETAILS SHEET: Grid col 5 */}
          <form 
            onSubmit={handleSharePost}
            className="md:col-span-5 p-5 flex flex-col justify-between bg-white dark:bg-slate-950 h-full min-h-[300px]"
          >
            <div className="flex flex-col gap-4">
              {/* Creator display */}
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-full object-cover"
                />
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  {currentUser.username}
                </span>
              </div>

              {/* Text caption textarea */}
              <div className="flex flex-col gap-1.5">
                <textarea
                  placeholder="Write an inspirational caption... #travel #lifestyle"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value.substring(0, 1000))}
                  rows={4}
                  required
                  className="w-full text-xs text-slate-800 dark:text-slate-100 bg-transparent resize-none outline-none border-none placeholder-slate-400"
                />
                
                {/* Character limit counter & Ask AI Button */}
                <div className="flex justify-between items-center w-full">
                  <button
                    type="button"
                    onClick={handleAskAICaptions}
                    className="flex items-center gap-1.5 text-[10px] font-bold text-rose-500 hover:text-rose-600 bg-rose-50 hover:bg-rose-100/80 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 p-1.5 px-2.5 rounded-xl transition-all cursor-pointer select-none"
                  >
                    <Sparkles size={11} className="animate-pulse text-rose-550" />
                    Ask AI for Captions
                  </button>
                  <span className="text-[9px] font-mono text-slate-400">
                    {caption.length} / 1000 characters
                  </span>
                </div>
              </div>

              {/* AI Suggested capturing blocks */}
              {showAISuggestions && (
                <div className="flex flex-col gap-2 p-3 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-100 dark:border-slate-850">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                      <Sparkles size={12} className="text-rose-550" />
                      Gemini Suggestions
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAISuggestions(false)}
                      className="text-[9px] text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  
                  {isGeneratingCaptions ? (
                    <div className="flex flex-col items-center justify-center py-4 gap-2">
                      <Loader2 size={16} className="animate-spin text-rose-500" />
                      <span className="text-[10px] text-slate-400 font-mono">Analyzing with Gemini...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {suggestedCaptions.map((item, idx) => (
                        <div 
                          key={idx}
                          onClick={() => {
                            setCaption(item.caption);
                          }}
                          className="p-2 border border-slate-150/80 dark:border-slate-850 hover:border-rose-300 dark:hover:border-rose-800 bg-white dark:bg-slate-950 rounded-xl cursor-pointer hover:shadow-xs transition-all flex flex-col gap-1"
                        >
                          <span className="text-[10px] text-slate-700 dark:text-slate-350 line-clamp-2">
                            {item.caption}
                          </span>
                          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-tighter self-end bg-slate-50 dark:bg-slate-900 px-1 py-0.5 rounded-md">
                            {item.shortReason}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Emojis assistant strip */}
              <div className="flex gap-1.5 flex-wrap border-y border-slate-50 dark:border-slate-900 py-2">
                {commonEmojis.map((emoji) => (
                  <button 
                    key={emoji}
                    type="button"
                    onClick={() => handleAddEmoji(emoji)}
                    className="p-1 text-xs hover:bg-slate-50 dark:hover:bg-slate-900 rounded-lg transition-colors cursor-pointer select-none"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Location field */}
              <div className="flex items-center gap-2 border border-slate-100 dark:border-slate-850 p-2.5 rounded-xl bg-slate-5/40 dark:bg-slate-900/50">
                <MapPin size={14} className="text-rose-500" />
                <input
                  type="text"
                  placeholder="Add Location (e.g. Kyoto, Japan)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="flex-1 text-xs bg-transparent border-none outline-none text-slate-800 dark:text-slate-200 placeholder-slate-400"
                />
              </div>
            </div>

            {/* Submit layout */}
            <button
              type="submit"
              disabled={!imagePreview || isPublishing}
              className={`w-full font-bold text-xs p-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg transition-all ${
                imagePreview && !isPublishing
                  ? "bg-rose-500 hover:bg-rose-600 text-white cursor-pointer shadow-rose-500/10"
                  : "bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-default shadow-none"
              }`}
            >
              {isPublishing ? (
                <>
                  <Loader2 size={14} className="animate-spin text-white" />
                  Uploading Assets...
                </>
              ) : (
                <>
                  <Send size={13} className="rotate-45" />
                  Publish Post
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
