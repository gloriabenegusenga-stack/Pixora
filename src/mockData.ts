/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Post, Story, Notification, ChatSession } from "./types";

// Dynamic dates/times relative to the current timestamp
export const CURRENT_USER: User = {
  id: "currentUser",
  username: "alex_creative",
  name: "Alex Sterling",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&h=400&q=80",
  bio: "Visual Storyteller & UX Enthusiast. Capturing micro-moments. Based in Switzerland 🌲✨",
  postsCount: 12,
  followersCount: 1420,
  followingCount: 382,
};

export const MOCK_USERS: User[] = [
  {
    id: "user1",
    username: "wanderlust_ sophie",
    name: "Sophie Dubois",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Always looking for the next hidden gem ✈️ | Travel photographer",
    postsCount: 145,
    followersCount: 12500,
    followingCount: 412,
    isFollowing: true,
  },
  {
    id: "user2",
    username: "chef_marcus",
    name: "Marcus Thorne",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Culinary explorer. Recreating grandma's secrets with a modern twist. 🍳",
    postsCount: 89,
    followersCount: 6300,
    followingCount: 825,
    isFollowing: false,
  },
  {
    id: "user3",
    username: "luna.design",
    name: "Luna Chen",
    avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Industrial designer turning thoughts into interactive plastic shapes. 🎨💡",
    postsCount: 204,
    followersCount: 8920,
    followingCount: 510,
    isFollowing: true,
  },
  {
    id: "user4",
    username: "outdoor_kai",
    name: "Kai Vance",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Alpine guide. Scaling mountains, sleeping under the stars. 🏔️⛺",
    postsCount: 56,
    followersCount: 3400,
    followingCount: 140,
    isFollowing: false,
  },
  {
    id: "user5",
    username: "nova_beams",
    name: "Maya Patel",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Neon enthusiast & street fashion maven. ✨ Tokyo / London.",
    postsCount: 132,
    followersCount: 15400,
    followingCount: 620,
    isFollowing: false,
  },
  {
    id: "pixora_ai",
    username: "pixora_ai",
    name: "Pixora AI",
    avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80",
    bio: "Sparkles of intelligence at your service! Ask me anything, or let me draft captions & critique photos! ✨🤖",
    postsCount: 154,
    followersCount: 842500,
    followingCount: 1,
    isFollowing: true,
  }
];

export const MOCK_STORIES: Story[] = [
  {
    id: "story_user_1",
    user: MOCK_USERS[0], // Sophie
    imageUrls: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&h=1000&q=80",
      "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=600&h=1000&q=80"
    ],
    isSeen: false,
    timestamp: "1h ago",
  },
  {
    id: "story_user_2",
    user: MOCK_USERS[1], // Marcus
    imageUrls: [
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&h=1000&q=80"
    ],
    isSeen: false,
    timestamp: "3h ago",
  },
  {
    id: "story_user_3",
    user: MOCK_USERS[2], // Luna
    imageUrls: [
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&h=1000&q=80",
      "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&h=1000&q=80"
    ],
    isSeen: false,
    timestamp: "4h ago",
  },
  {
    id: "story_user_4",
    user: MOCK_USERS[3], // Kai
    imageUrls: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&h=1000&q=80"
    ],
    isSeen: false,
    timestamp: "6h ago",
  },
];

export const MOCK_POSTS: Post[] = [
  {
    id: "post1",
    user: MOCK_USERS[0], // Sophie
    imageUrl: "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=1200&h=800&q=80",
    caption: "Lost in the blue alleys of Chefchaouen. Every corner is a postcard waiting to happen. 🗺️💙 #chefchaouen #morocco #travelphotography #wandering",
    likesCount: 1240,
    hasLiked: false,
    isBookmarked: false,
    timestamp: "2 hours ago",
    location: "Chefchaouen, Morocco",
    comments: [
      {
        id: "c1",
        username: "luna.design",
        avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=50&h=50&q=80",
        text: "The blue hues are absolutely stunning! Added to my travel bucket list.",
        timestamp: "1h ago",
        likes: 12,
      },
      {
        id: "c2",
        username: "outdoor_kai",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=50&h=50&q=80",
        text: "Amazing textures on those doors. High quality shot Sophie!",
        timestamp: "45m ago",
        likes: 4,
      }
    ],
  },
  {
    id: "post2",
    user: MOCK_USERS[1], // Marcus
    imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1200&h=800&q=80",
    caption: "Local garden-fresh salad with homemade avocado-cucumber dressing, toasted pine nuts, and micro-greens. 🥑🥗 Fueling up for a busy week in the test kitchen! #chefsofinstagram #eatclean #healthyeats #vibrant",
    likesCount: 842,
    hasLiked: true,
    isBookmarked: false,
    timestamp: "4 hours ago",
    location: "The Green Greenhouse",
    comments: [
      {
        id: "c3",
        username: "chef_marcus",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Let me know if you guys want the recipe! Standard vinaigrette upgraded.",
        timestamp: "4h ago",
        likes: 23,
      },
      {
        id: "c4",
        username: "alex_creative",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Yes please! That presentation looks like 5-star art.",
        timestamp: "3h ago",
        likes: 8,
      }
    ],
  },
  {
    id: "post3",
    user: MOCK_USERS[2], // Luna
    imageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&h=800&q=80",
    caption: "Early morning prototyping session. There is something magical about the quiet house before the design requests start coming in. 💻🏗️📐 #designerlife #uidesign #productdesign #minimalist #workstation",
    likesCount: 512,
    hasLiked: false,
    isBookmarked: true,
    timestamp: "1 day ago",
    location: "Studio Luna, Tokyo",
    comments: [
      {
        id: "c5",
        username: "wanderlust_sophie",
        avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Look at that clean setup. So inspired to declutter my workspace today!",
        timestamp: "18h ago",
        likes: 5,
      }
    ],
  },
  {
    id: "post4",
    user: MOCK_USERS[3], // Kai
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&h=800&q=80",
    caption: "Steep drops and pure adrenaline. The Matterhorn has a way of reminding us how small we truly are. 🏔️⛷️ Always respect the peak. #climbhigh #switzerland #matterhorn #alpinist #chasingadventure",
    likesCount: 2315,
    hasLiked: false,
    isBookmarked: false,
    timestamp: "2 days ago",
    location: "Zermatt, Switzerland",
    comments: [
      {
        id: "c6",
        username: "outdoor_kai",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Conditions were incredibly icy but visibility was 10/10.",
        timestamp: "2d ago",
        likes: 34,
      },
      {
        id: "c7",
        username: "chef_marcus",
        avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80",
        text: "Insane photo buddy! Stay safe up there.",
        timestamp: "1d ago",
        likes: 12,
      }
    ],
  },
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "notif1",
    type: "like",
    user: MOCK_USERS[0], // Sophie
    text: "liked your photo.",
    timestamp: "2m ago",
    read: false,
    postImageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=150&h=150&q=80",
  },
  {
    id: "notif2",
    type: "comment",
    user: MOCK_USERS[2], // Luna
    text: "commented: 'Wow, absolutely love this vibe! 😍'",
    timestamp: "12m ago",
    read: false,
    postImageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=150&h=150&q=80",
  },
  {
    id: "notif3",
    type: "follow",
    user: MOCK_USERS[4], // Maya
    text: "started following you.",
    timestamp: "1h ago",
    read: true,
  },
];

export const INITIAL_CHATS: ChatSession[] = [
  {
    user: {
      id: "pixora_ai",
      username: "pixora_ai",
      name: "Pixora AI",
      avatarUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&h=150&q=80",
      bio: "Sparkles of intelligence at your service! Ask me anything, or let me draft captions & critique photos! ✨🤖",
      postsCount: 154,
      followersCount: 842500,
      followingCount: 1,
      isFollowing: true,
    },
    unreadCount: 1,
    messages: [
      {
        id: "m_ai_1",
        senderId: "pixora_ai",
        receiverId: "currentUser",
        text: "Hey! I'm Pixora AI, your personal creative co-pilot. Want help drafting eye-catching captions, brainstorming a story, critiquing your photographs, or writing witty comments? Just send me a message or a photo to get started! 🎨✨",
        timestamp: "10:00 AM",
      },
    ],
  },
  {
    user: MOCK_USERS[0], // Sophie
    unreadCount: 1,
    messages: [
      {
        id: "m1",
        senderId: "user1",
        receiverId: "currentUser",
        text: "Hey! Are you free to catch up tomorrow morning?",
        timestamp: "9:32 AM",
      },
      {
        id: "m2",
        senderId: "currentUser",
        receiverId: "user1",
        text: "Hey Sophie! Yes, I should be free around 10 AM. Matcha latte?",
        timestamp: "9:35 AM",
      },
      {
        id: "m3",
        senderId: "user1",
        receiverId: "currentUser",
        text: "Perfect! Let's meet at that blue floral cafe we talked about. See you then! ☕",
        timestamp: "9:38 AM",
      },
    ],
  },
  {
    user: MOCK_USERS[1], // Marcus
    unreadCount: 0,
    messages: [
      {
        id: "m4",
        senderId: "currentUser",
        receiverId: "user2",
        text: "Hey chef! That fresh salad post looked incredible.",
        timestamp: "Yesterday",
      },
      {
        id: "m5",
        senderId: "user2",
        receiverId: "currentUser",
        text: "Thanks mate! I'm testing some plating styles for the weekend pop-up. Glad you liked it!",
        timestamp: "Yesterday",
      },
    ],
  },
  {
    user: MOCK_USERS[2], // Luna
    unreadCount: 0,
    messages: [
      {
        id: "m6",
        senderId: "user3",
        receiverId: "currentUser",
        text: "Did you finish the layout guidelines document yet?",
        timestamp: "2 days ago",
      },
      {
        id: "m7",
        senderId: "currentUser",
        receiverId: "user3",
        text: "Uploading the draft tonight! I will ping you when it's in the shared drive.",
        timestamp: "2 days ago",
      }
    ],
  },
];

export const MOCK_EXPLORE_IMAGES = [
  "https://images.unsplash.com/photo-1511556532299-8f662fc26c06?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1493612276216-ee3925520721?auto=format&fit=crop&w=600&h=1200&q=80", // portrait
  "https://images.unsplash.com/photo-1500485035595-cbe6f645feb1?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=600&h=1200&q=80", // portrait
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=600&h=600&q=80",
  "https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=600&h=600&q=80",
];
