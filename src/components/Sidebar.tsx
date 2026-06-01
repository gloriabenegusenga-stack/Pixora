/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useApp } from "../AppContext";
import { 
  Home, 
  Search, 
  Compass, 
  MessageSquare, 
  Heart, 
  PlusSquare, 
  User as UserIcon, 
  Sun, 
  Moon,
  Sparkles,
  LogOut,
  Film
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface SidebarProps {
  onCreateClick: () => void;
  onSearchOpen: () => void;
}

export default function Sidebar({ onCreateClick, onSearchOpen }: SidebarProps) {
  const { currentTab, setCurrentTab, theme, setTheme, currentUser, chats, notifications, logout } = useApp();

  const unreadMessages = chats.reduce((acc, chat) => acc + chat.unreadCount, 0);
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const navItems = [
    { id: "home", label: "Home", icon: Home, badge: 0 },
    { id: "search", label: "Search", icon: Search, badge: 0, action: onSearchOpen },
    { id: "explore", label: "Explore", icon: Compass, badge: 0 },
    { id: "reels", label: "Reels", icon: Film, badge: 0 },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: unreadMessages },
    { id: "notifications", label: "Notifications", icon: Heart, badge: unreadNotifications },
    { id: "create", label: "Create", icon: PlusSquare, action: onCreateClick, badge: 0 },
    { id: "profile", label: "Profile", icon: UserIcon, badge: 0, overrideAvatar: currentUser.avatarUrl },
  ];

  const handleItemClick = (item: typeof navItems[0]) => {
    if (item.action) {
      item.action();
    } else {
      setCurrentTab(item.id);
    }
  };

  return (
    <aside id="app-sidebar" className="fixed top-0 left-0 h-screen w-18 lg:w-64 border-r border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-950 flex flex-col justify-between py-6 px-3 lg:px-6 transition-all duration-300 z-30 hidden md:flex shadow-[-1px_0_0_0_rgba(0,0,0,0.05)_inset]">
      {/* Upper Brand Section */}
      <div className="flex flex-col gap-8">
        <div 
          onClick={() => setCurrentTab("home")} 
          className="cursor-pointer flex items-center gap-3 px-3 py-1"
        >
          <div className="bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 p-1.5 rounded-xl text-white shadow-md shadow-pink-500/10">
            <Sparkles size={20} className="animate-pulse" />
          </div>
          <span className="font-sans font-bold italic tracking-tighter text-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent hidden lg:block select-none">
            Pixora
          </span>
        </div>

        {/* Navigation list */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            const IconComponent = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`group outline-none w-full flex items-center gap-4 p-3 rounded-xl transition-all duration-200 relative ${
                  isActive
                    ? "bg-slate-100/80 dark:bg-slate-800/80 font-semibold text-slate-900 dark:text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {/* Active Indicator Bar */}
                {isActive && (
                  <motion.div
                    layoutId="active-sidebar-indicator"
                    className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-gradient-to-b from-rose-500 to-violet-600 rounded-r-md"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}

                {/* Main Icon */}
                <div className="relative flex items-center justify-center">
                  {item.overrideAvatar ? (
                    <img
                      src={item.overrideAvatar}
                      alt="Avatar"
                      referrerPolicy="no-referrer"
                      className={`w-6 h-6 rounded-full object-cover border-2 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? "border-rose-500" : "border-transparent"
                      }`}
                    />
                  ) : (
                    <IconComponent
                      size={22}
                      strokeWidth={isActive ? 2.5 : 2}
                      className="transition-transform duration-200 group-hover:scale-105"
                    />
                  )}

                  {/* Badge Counter */}
                  {item.badge > 0 && (
                    <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-red-500 to-rose-600 text-[10px] text-white font-bold px-1.5 py-0.5 rounded-full min-w-4 h-4 flex items-center justify-center border border-white dark:border-slate-950">
                      {item.badge}
                    </span>
                  )}
                </div>

                {/* Item Label (Hidden on small screens) */}
                <span className="hidden lg:block text-sm font-medium tracking-wide leading-none select-none">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Profile / Quick Info & Theme Selector */}
      <div className="flex flex-col gap-4">
        {/* Theme Toggle Controller */}
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:text-slate-900 dark:hover:text-white transition-all duration-200"
        >
          <div className="relative w-6 h-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              {theme === "light" ? (
                <motion.div
                  key="moon"
                  initial={{ opacity: 0, rotate: -45, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 45, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <Moon size={22} />
                </motion.div>
              ) : (
                <motion.div
                  key="sun"
                  initial={{ opacity: 0, rotate: 45, scale: 0.8 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: -45, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                >
                  <Sun size={22} className="text-amber-400" />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <span className="hidden lg:block text-sm font-medium tracking-wide">
            {theme === "light" ? "Night Mode" : "Day Light"}
          </span>
        </button>


        {/* Log Out Button */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-4 p-3 rounded-xl text-slate-550 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 hover:text-rose-600 dark:hover:text-rose-400 transition-all duration-200"
        >
          <div className="relative w-6 h-6 flex items-center justify-center">
            <LogOut size={22} className="rotate-180" />
          </div>
          <span className="hidden lg:block text-sm font-medium tracking-wide">
            Log Out
          </span>
        </button>

        {/* Small Personal branding card */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-gradient-to-tr from-slate-50 to-white dark:from-slate-900/40 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800/50 hidden lg:flex">
          <img
            src={currentUser.avatarUrl}
            alt={currentUser.name}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {currentUser.name}
            </span>
            <span className="text-[10px] text-slate-500 truncate">
              @{currentUser.username}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
