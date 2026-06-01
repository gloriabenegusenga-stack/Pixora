/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";
import { User, Post, Story, Notification, ChatSession, Comment, Message } from "./types";
import { CURRENT_USER, MOCK_POSTS, MOCK_STORIES, INITIAL_CHATS, INITIAL_NOTIFICATIONS, MOCK_USERS } from "./mockData";

interface AppContextType {
  currentUser: User;
  posts: Post[];
  stories: Story[];
  chats: ChatSession[];
  notifications: Notification[];
  currentTab: string;
  theme: "light" | "dark";
  activeChatUser: User | null;
  selectedStoryIndex: number | null; // For the Story Viewer
  setTheme: (theme: "light" | "dark") => void;
  setCurrentTab: (tab: string) => void;
  setActiveChatUser: (user: User | null) => void;
  setSelectedStoryIndex: (index: number | null) => void;
  toggleLikePost: (postId: string) => void;
  addCommentToPost: (postId: string, text: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  createNewPost: (imageUrl: string, caption: string, location?: string) => void;
  markStoryAsSeen: (storyId: string) => void;
  sendDirectMessage: (receiverId: string, text: string, image?: string) => void;
  addStory: (imageUrls: string[]) => void;
  toggleFollowUser: (userId: string) => void;
  updateProfile: (name: string, bio: string, username: string, avatarUrl: string) => void;
  markNotificationsAsRead: () => void;
  addNotification: (type: "like" | "comment" | "follow", user: User, text: string, postImageUrl?: string) => void;
  isLoggedIn: boolean;
  logout: () => void;
  loginUser: (emailOrPhone: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Try loading from localStorage, otherwise fallback to mock constants
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem("pixora_current_user");
    return saved ? JSON.parse(saved) : CURRENT_USER;
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("pixora_logged_in") === "true";
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem("pixora_posts");
    return saved ? JSON.parse(saved) : MOCK_POSTS;
  });

  const [stories, setStories] = useState<Story[]>(() => {
    const saved = localStorage.getItem("pixora_stories");
    return saved ? JSON.parse(saved) : MOCK_STORIES;
  });

  const [chats, setChats] = useState<ChatSession[]>(() => {
    const saved = localStorage.getItem("pixora_chats");
    return saved ? JSON.parse(saved) : INITIAL_CHATS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem("pixora_notifications");
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [currentTab, setCurrentTab] = useState<string>(() => {
    return localStorage.getItem("pixora_current_tab") || "home";
  });

  const [theme, setThemeState] = useState<"light" | "dark">(() => {
    const saved = localStorage.getItem("pixora_theme");
    if (saved === "light" || saved === "dark") return saved;
    return "light";
  });

  const [activeChatUser, setActiveChatUser] = useState<User | null>(null);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem("pixora_current_user", JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("pixora_logged_in", String(isLoggedIn));
  }, [isLoggedIn]);

  useEffect(() => {
    localStorage.setItem("pixora_posts", JSON.stringify(posts));
  }, [posts]);

  useEffect(() => {
    localStorage.setItem("pixora_stories", JSON.stringify(stories));
  }, [stories]);

  useEffect(() => {
    localStorage.setItem("pixora_chats", JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem("pixora_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("pixora_current_tab", currentTab);
  }, [currentTab]);

  useEffect(() => {
    localStorage.setItem("pixora_theme", theme);
    // Apply theme class to document element
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme]);

  const setTheme = (newTheme: "light" | "dark") => {
    setThemeState(newTheme);
  };

  const toggleLikePost = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          const hasLikedNow = !post.hasLiked;
          const updatedLikes = hasLikedNow ? post.likesCount + 1 : post.likesCount - 1;

          // Trigger a notification if liked (and not liked by current user previously)
          if (hasLikedNow && post.user.id !== "currentUser") {
            addNotification("like", currentUser, "liked your photo", post.imageUrl);
          }

          return {
            ...post,
            hasLiked: hasLikedNow,
            likesCount: updatedLikes,
          };
        }
        return post;
      })
    );
  };

  const addCommentToPost = (postId: string, text: string) => {
    if (!text.trim()) return;

    const newComment: Comment = {
      id: "comment_" + Date.now(),
      username: currentUser.username,
      avatarUrl: currentUser.avatarUrl,
      text: text.trim(),
      timestamp: "Just now",
      likes: 0,
    };

    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          // Trigger notification
          if (post.user.id !== "currentUser") {
            addNotification(
              "comment",
              currentUser,
              `commented: "${text.length > 30 ? text.substring(0, 30) + "..." : text}"`,
              post.imageUrl
            );
          }
          return {
            ...post,
            comments: [...post.comments, newComment],
          };
        }
        return post;
      })
    );
  };

  const toggleBookmarkPost = (postId: string) => {
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.id === postId) {
          return {
            ...post,
            isBookmarked: !post.isBookmarked,
          };
        }
        return post;
      })
    );
  };

  const createNewPost = (imageUrl: string, caption: string, location?: string) => {
    const newPost: Post = {
      id: "post_" + Date.now(),
      user: {
        id: currentUser.id,
        username: currentUser.username,
        name: currentUser.name,
        avatarUrl: currentUser.avatarUrl,
      },
      imageUrl,
      caption,
      likesCount: 0,
      hasLiked: false,
      isBookmarked: false,
      timestamp: "Just now",
      comments: [],
      location,
    };

    setPosts((prevPosts) => [newPost, ...prevPosts]);
    // Increment post count in profile
    setCurrentUser((prevUser) => ({
      ...prevUser,
      postsCount: (prevUser.postsCount || 0) + 1,
    }));
  };

  const markStoryAsSeen = (storyId: string) => {
    setStories((prevStories) =>
      prevStories.map((story) => (story.id === storyId ? { ...story, isSeen: true } : story))
    );
  };

  const sendDirectMessage = (receiverId: string, text: string, image?: string) => {
    if (!text.trim() && !image) return;

    const newMessage: Message = {
      id: "msg_" + Date.now(),
      senderId: "currentUser",
      receiverId,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      image,
    };

    // Update chats state
    setChats((prevChats) => {
      const chatIndex = prevChats.findIndex((chat) => chat.user.id === receiverId);
      let updatedChats = [...prevChats];

      if (chatIndex > -1) {
        // Exists, append message
        const targetChat = { ...updatedChats[chatIndex] };
        targetChat.messages = [...targetChat.messages, newMessage];
        updatedChats[chatIndex] = targetChat;
      } else {
        // Find user from mock list or posts
        const associatedUser = MOCK_USERS.find((u) => u.id === receiverId) || {
          id: receiverId,
          username: "unknown_user",
          name: "Unknown User",
          avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80",
        };

        updatedChats.unshift({
          user: associatedUser,
          messages: [newMessage],
          unreadCount: 0,
        });
      }

      return updatedChats;
    });

    // If the recipient is Pixora AI, invoke our backend Gemini chat endpoint instead
    if (receiverId === "pixora_ai") {
      const targetChat = chats.find((chat) => chat.user.id === "pixora_ai");
      const conversationHistory = targetChat ? [...targetChat.messages, newMessage] : [newMessage];

      fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messages: conversationHistory }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("GenAI server response failed");
          return res.json();
        })
        .then((data) => {
          const aiReply: Message = {
            id: "msg_ai_" + Date.now(),
            senderId: "pixora_ai",
            receiverId: "currentUser",
            text: data.text || "I apologize, but I am having trouble connecting to my creative spark right now! Let's try again in a moment.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };

          setChats((prev) => {
            return prev.map((chat) => {
              if (chat.user.id === "pixora_ai") {
                return {
                  ...chat,
                  messages: [...chat.messages, aiReply],
                  unreadCount: chat.unreadCount + 1,
                };
              }
              return chat;
            });
          });

          // Trigger standard system notification
          setNotifications((prev) => [
            {
              id: "notif_" + Date.now(),
              type: "comment",
              user: {
                id: "pixora_ai",
                username: "pixora_ai",
                name: "Pixora AI",
                avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80",
              },
              text: `sent you a direct message`,
              timestamp: "Just now",
              read: false,
            },
            ...prev,
          ]);
        })
        .catch((err) => {
          console.error("AI Assistant reply error:", err);
          const errorReply: Message = {
            id: "msg_ai_err_" + Date.now(),
            senderId: "pixora_ai",
            receiverId: "currentUser",
            text: "Oops, I encountered a communication problem with the server. Please check the `GEMINI_API_KEY` on your backend.",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setChats((prev) => {
            return prev.map((chat) => {
              if (chat.user.id === "pixora_ai") {
                return {
                  ...chat,
                  messages: [...chat.messages, errorReply],
                };
              }
              return chat;
            });
          });
        });
      return;
    }

    // Simulate an automated smart/witty reply from the recipient to look extremely alive!
    setTimeout(() => {
      const replies = [
        "Oh wow, that's awesome! thanks for sharing! 😊",
        "Haha totally agree! By the way, have you seen Luna's latest post?",
        "Beautiful captures! Let's definitely catch up soon.",
        "Hey! Thanks for messaging. I'm a bit busy now, but I'll write back in a bit! 🙌",
        "Love this! Let me send you a playlist, hold on...",
        "That is hilarious! 😂"
      ];
      const randomReply = replies[Math.floor(Math.random() * replies.length)];

      const automatedReply: Message = {
        id: "msg_reply_" + Date.now(),
        senderId: receiverId,
        receiverId: "currentUser",
        text: randomReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setChats((prevChats) => {
        return prevChats.map((chat) => {
          if (chat.user.id === receiverId) {
            return {
              ...chat,
              messages: [...chat.messages, automatedReply],
              unreadCount: chat.unreadCount + 1,
            };
          }
          return chat;
        });
      });

      // Add notification for message in background
      const senderObj = MOCK_USERS.find((u) => u.id === receiverId) || currentUser;
      setNotifications((prev) => [
        {
          id: "notif_" + Date.now(),
          type: "comment",
          user: senderObj,
          text: `sent you a direct message: "${randomReply}"`,
          timestamp: "Just now",
          read: false,
        },
        ...prev,
      ]);
    }, 1500);
  };

  const addStory = (imageUrls: string[]) => {
    const newStory: Story = {
      id: "story_curr_" + Date.now(),
      user: {
        id: currentUser.id,
        username: currentUser.username,
        name: currentUser.name,
        avatarUrl: currentUser.avatarUrl,
      },
      imageUrls,
      isSeen: false,
      timestamp: "Just now",
    };

    setStories((prevStories) => [newStory, ...prevStories]);
  };

  const toggleFollowUser = (userId: string) => {
    // 1. Update in mock users lists or posts
    setPosts((prevPosts) =>
      prevPosts.map((post) => {
        if (post.user.id === userId) {
          return {
            ...post,
            user: {
              ...post.user,
              isFollowing: !post.user.isFollowing,
            },
          };
        }
        return post;
      })
    );

    // Update following indicators on comments
    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.user.id === userId) {
          return {
            ...chat,
            user: {
              ...chat.user,
              isFollowing: !chat.user.isFollowing,
            },
          };
        }
        return chat;
      })
    );

    // Toggle local state count
    const followedUser = MOCK_USERS.find((u) => u.id === userId);
    if (followedUser) {
      if (!followedUser.isFollowing) {
        // Trigger follow notification
        addNotification("follow", currentUser, "started following you");
      }
      followedUser.isFollowing = !followedUser.isFollowing;
    }

    // Toggle current user following count
    setCurrentUser((prev) => {
      const wasFollowing = followedUser?.isFollowing; // this shows the *new* state
      const currentFollowingCount = prev.followingCount || 382;
      return {
        ...prev,
        followingCount: wasFollowing ? currentFollowingCount + 1 : currentFollowingCount - 1,
      };
    });
  };

  const updateProfile = (name: string, bio: string, username: string, avatarUrl: string) => {
    setCurrentUser((prev) => ({
      ...prev,
      name,
      bio,
      username: username.replace(/\s+/g, "_").toLowerCase(), // clean format
      avatarUrl: avatarUrl || prev.avatarUrl,
    }));
  };

  const markNotificationsAsRead = () => {
    setNotifications((prevNotif) =>
      prevNotif.map((n) => ({ ...n, read: true }))
    );
  };

  const addNotification = (type: "like" | "comment" | "follow", user: User, text: string, postImageUrl?: string) => {
    const newNotif: Notification = {
      id: "notification_" + Date.now(),
      type,
      user,
      text,
      timestamp: "Just now",
      read: false,
      postImageUrl,
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const logout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem("pixora_logged_in");
  };

  const loginUser = (emailOrPhone: string) => {
    setIsLoggedIn(true);
    localStorage.setItem("pixora_logged_in", "true");

    // Smoothly update personal credentials to reflect their phone/email if possible
    setCurrentUser((prev) => {
      let newName = prev.name;
      let newUsername = prev.username;

      if (emailOrPhone.includes("@")) {
        const parts = emailOrPhone.split("@");
        newName = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
        newUsername = parts[0].toLowerCase().replace(/[^a-z0-9_]/g, "");
      } else {
        // Phone number, keep only last 4 digits
        const cleaned = emailOrPhone.replace(/\D/g, "");
        const suffix = cleaned.length > 4 ? cleaned.slice(-4) : cleaned;
        newName = `User ${suffix}`;
        newUsername = `user_${suffix || "1234"}`;
      }

      return {
        ...prev,
        name: newName,
        username: newUsername,
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        posts,
        stories,
        chats,
        notifications,
        currentTab,
        theme,
        activeChatUser,
        selectedStoryIndex,
        setTheme,
        setCurrentTab,
        setActiveChatUser,
        setSelectedStoryIndex,
        toggleLikePost,
        addCommentToPost,
        toggleBookmarkPost,
        createNewPost,
        markStoryAsSeen,
        sendDirectMessage,
        addStory,
        toggleFollowUser,
        updateProfile,
        markNotificationsAsRead,
        addNotification,
        isLoggedIn,
        logout,
        loginUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
