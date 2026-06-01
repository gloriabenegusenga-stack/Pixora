/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useApp } from "../AppContext";
import { 
  Home, 
  Compass, 
  PlusSquare, 
  MessageSquare, 
  User as UserIcon,
  Film 
} from "lucide-react";

interface BottomNavProps {
  onCreateClick: () => void;
}

export default function BottomNav({ onCreateClick }: BottomNavProps) {
  const { currentTab, setCurrentTab, currentUser, chats } = useApp();

  const unreadMessages = chats.reduce((acc, chat) => acc + chat.unreadCount, 0);

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "explore", label: "Explore", icon: Compass },
    { id: "reels", label: "Reels", icon: Film },
    { id: "create", label: "Create", icon: PlusSquare, action: onCreateClick },
    { id: "messages", label: "Messages", icon: MessageSquare, badge: unreadMessages },
    { id: "profile", label: "Profile", icon: UserIcon, overrideAvatar: currentUser.avatarUrl },
  ];

  return (
    <nav id="mobile-nav" className="fixed bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-t border-slate-100 dark:border-slate-900 flex items-center justify-around px-2 z-30 md:hidden pb-safe-bottom">
      {navItems.map((item) => {
        const isActive = currentTab === item.id;
        const IconComponent = item.icon;

        return (
          <button
            key={item.id}
            onClick={() => {
              if (item.action) {
                item.action();
              } else {
                setCurrentTab(item.id);
              }
            }}
            className="flex flex-col items-center justify-center w-12 h-12 relative rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900/40 transition-colors"
          >
            <div className="relative">
              {item.overrideAvatar ? (
                <img
                  src={item.overrideAvatar}
                  alt="Profile"
                  referrerPolicy="no-referrer"
                  className={`w-5.5 h-5.5 rounded-full object-cover border-2 ${
                    isActive ? "border-rose-500" : "border-transparent"
                  }`}
                />
              ) : (
                <IconComponent
                  size={20}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={isActive ? "text-slate-900 dark:text-white" : "text-slate-500 dark:text-slate-400"}
                />
              )}

              {/* Badge */}
              {item.badge && item.badge > 0 ? (
                <span className="absolute -top-1.5 -right-2 bg-rose-600 text-[9px] text-white font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white dark:border-slate-950">
                  {item.badge}
                </span>
              ) : null}
            </div>
          </button>
        );
      })}
    </nav>
  );
}
