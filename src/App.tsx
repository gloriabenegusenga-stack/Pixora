/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AppProvider, useApp } from "./AppContext";
import Sidebar from "./components/Sidebar";
import BottomNav from "./components/BottomNav";
import Feed from "./components/Feed";
import Explore from "./components/Explore";
import Messages from "./components/Messages";
import Profile from "./components/Profile";
import Reels from "./components/Reels";
import CreatePostModal from "./components/CreatePostModal";
import StoryViewer from "./components/StoryViewer";
import Login from "./components/Login";
import { motion, AnimatePresence } from "motion/react";

function MainApp() {
  const { currentTab, theme, isLoggedIn } = useApp();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  // If user is not logged in, show the bento-designed Login gate
  if (!isLoggedIn) {
    return <Login />;
  }

  // Render view corresponding to current active tab
  const renderTabContent = () => {
    switch (currentTab) {
      case "home":
        return <Feed />;
      case "explore":
        return <Explore />;
      case "reels":
        return <Reels />;
      case "messages":
        return <Messages />;
      case "profile":
        return <Profile />;
      default:
        return <Feed />;
    }
  };

  return (
    <div id="pixora-container" className="min-h-screen bg-[#FAFAFA] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {/* 1. SIDE NAVIGATION (Desktop visible sidebar) */}
      <Sidebar 
        onCreateClick={() => setIsCreateOpen(true)} 
        onSearchOpen={() => {}} 
      />

      {/* 2. CHOSEN CONTENT GRID CONTAINER (Offsets margins dynamically matching sideload sizes) */}
      <div id="content-boundary" className="pl-0 md:pl-18 lg:pl-64 pb-20 md:pb-6 min-h-screen">
        <div className="max-w-7xl mx-auto py-2 md:py-6 px-4">
          
          {/* Smooth animated tab transition containers using motion */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {renderTabContent()}
            </motion.div>
          </AnimatePresence>

        </div>
      </div>

      {/* 3. MOBILE BOTTOM NAVIGATION (Mobile visible bar) */}
      <BottomNav onCreateClick={() => setIsCreateOpen(true)} />

      {/* 4. CONTENT CREATOR DIALOG OVERLAY */}
      <CreatePostModal 
        isOpen={isCreateOpen} 
        onClose={() => setIsCreateOpen(false)} 
      />

      {/* 5. STORY LIGHTBOX SLIDESHOW OVERLAY (Root layer) */}
      <StoryViewer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}
