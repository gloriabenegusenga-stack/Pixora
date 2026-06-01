/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  username: string;
  name: string;
  avatarUrl: string;
  bio?: string;
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
  isFollowing?: boolean;
}

export interface Comment {
  id: string;
  username: string;
  avatarUrl: string;
  text: string;
  timestamp: string;
  likes: number;
  hasLiked?: boolean;
}

export interface Post {
  id: string;
  user: User;
  imageUrl: string;
  caption: string;
  likesCount: number;
  hasLiked?: boolean;
  isBookmarked?: boolean;
  timestamp: string;
  comments: Comment[];
  location?: string;
}

export interface Story {
  id: string;
  user: User;
  imageUrls: string[];
  isSeen: boolean;
  timestamp: string;
}

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  image?: string;
}

export interface ChatSession {
  user: User;
  messages: Message[];
  unreadCount: number;
}

export interface Notification {
  id: string;
  type: "like" | "comment" | "follow";
  user: User;
  text: string;
  timestamp: string;
  read: boolean;
  postImageUrl?: string;
}
