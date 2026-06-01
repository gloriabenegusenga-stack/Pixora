/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { useApp } from "../AppContext";
import { Message, User } from "../types";
import { 
  Send, 
  Image, 
  Smile, 
  PhoneCall, 
  Video, 
  Info, 
  Inbox, 
  PlusCircle, 
  Search,
  CheckCheck,
  Phone,
  Radio,
  Tv,
  Users,
  Activity,
  Mic,
  Volume2,
  List,
  Sparkles,
  PhoneForwarded,
  X,
  Lock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import CallSimulator from "./CallSimulator";

export default function Messages() {
  const { 
    chats, 
    sendDirectMessage, 
    activeChatUser, 
    setActiveChatUser, 
    currentUser 
  } = useApp();

  const [messageInput, setMessageInput] = useState("");
  const [chatSearch, setChatSearch] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatFileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic Sidebar selector to isolate or swap calling interface
  const [sidebarTab, setSidebarTab] = useState<"chats" | "calls">("chats");
  
  // Dialer keypad state tracker
  const [dialedNumber, setDialedNumber] = useState("");
  const [activeCall, setActiveCall] = useState<{
    user: User;
    type: "audio" | "video";
  } | null>(null);

  // Filter conversations
  const filteredChats = chats.filter(chat => 
    chat.user.name.toLowerCase().includes(chatSearch.toLowerCase()) ||
    chat.user.username.toLowerCase().includes(chatSearch.toLowerCase())
  );

  const activeSession = chats.find(c => c.user.id === activeChatUser?.id);

  // Auto scroll to bottom when messages list change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeSession?.messages, isTyping]);

  // Simulate "Typing..." indicators on messages
  useEffect(() => {
    if (!activeSession) return;
    const msgLen = activeSession.messages.length;
    if (msgLen === 0) return;

    // If the last message was sent by the current user, show typing
    const lastMsg = activeSession.messages[msgLen - 1];
    if (lastMsg.senderId === "currentUser") {
      setIsTyping(true);
      
      // If of recipient is AI Assistant, keep typing status open longer (up to 12s safety timeout)
      // otherwise fallback to typical 1400ms for simulated human chats
      const typingTimeout = activeChatUser?.id === "pixora_ai" ? 12000 : 1400;
      const timer = setTimeout(() => {
        setIsTyping(false);
      }, typingTimeout);
      return () => clearTimeout(timer);
    } else {
      setIsTyping(false);
    }
  }, [activeSession?.messages?.length, activeChatUser?.id]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChatUser) return;

    sendDirectMessage(activeChatUser.id, messageInput.trim());
    setMessageInput("");
  };

  const handleMessageImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeChatUser) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          // Send photo inside chat conversation
          sendDirectMessage(activeChatUser.id, "Shared an attachment image", event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Keyboard dials event helper
  const handleDialPadPress = (key: string) => {
    if (dialedNumber.length < 15) {
      setDialedNumber(prev => prev + key);
    }
  };

  const handleStartDialerCall = (type: "audio" | "video") => {
    if (!dialedNumber.trim()) return;
    
    // Pick first available contact to simulate the receiver peer
    const targetUser = chats.length > 0 ? chats[0].user : activeChatUser;
    if (targetUser) {
      setActiveCall({
        user: {
          ...targetUser,
          name: `Simulated Line: ${dialedNumber}`,
          username: `line_${dialedNumber.replace(/\D/g, "")}`
        },
        type
      });
    }
  };

  const handleJoinBroadcastRoom = (roomName: string) => {
    // Pick random room contact creator
    const targetUser = chats[Math.floor(Math.random() * chats.length)]?.user || activeChatUser;
    if (targetUser) {
      setActiveCall({
        user: {
          ...targetUser,
          name: roomName,
          username: `${roomName.toLowerCase().replace(/\s+/g, "_")}`
        },
        type: "audio"
      });
    }
  };

  return (
    <div id="messages-tab-wrapper" className="max-w-5xl mx-auto h-[82vh] bg-white dark:bg-slate-950 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 relative">
      
      {/* LEFT SIDEBAR: Direct Messages or the Interactive Calling Center */}
      <div className="md:col-span-4 border-r border-slate-100 dark:border-slate-900 flex flex-col h-full bg-white/50 dark:bg-slate-950/50">
        
        {/* Tab switcher headers */}
        <header className="p-3.5 border-b border-slate-50 dark:border-slate-905 flex flex-col gap-2.5 bg-white dark:bg-slate-950">
          <div className="flex justify-between items-center">
            <span className="font-sans font-bold text-sm tracking-tight text-slate-900 dark:text-white">Communication Center</span>
            <PlusCircle size={15} className="text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer transition-colors" />
          </div>

          <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            <button
              onClick={() => setSidebarTab("chats")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-bold rounded-lg transition-all ${
                sidebarTab === "chats"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-450 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              💬 Chats
            </button>
            <button
              onClick={() => setSidebarTab("calls")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[11px] font-bold rounded-lg transition-all relative ${
                sidebarTab === "calls"
                  ? "bg-white dark:bg-slate-950 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-450 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              📞 Calling Place
              <span className="absolute top-1 right-2 w-1.5 h-1.5 rounded-full bg-pink-500 animate-ping" />
            </button>
          </div>
        </header>

        {/* CONTAINER SWITCH DEPENDING ON ACTIVE SIDEBAR TAB */}
        <div className="flex-1 overflow-y-auto min-h-0 flex flex-col">
          {sidebarTab === "chats" ? (
            <>
              {/* Contacts search input filter */}
              <div className="p-3 bg-white/40 dark:bg-slate-950/40 border-b border-slate-50 dark:border-slate-900">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search conversations..."
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    className="w-full text-xs bg-slate-50 dark:bg-slate-900 border border-slate-205/60 dark:border-slate-800 rounded-lg pl-8 pr-4 py-2 text-slate-800 dark:text-slate-100 outline-none"
                  />
                  <Search className="absolute left-2.5 top-2.5 text-slate-400" size={13} />
                </div>
              </div>

              {/* Chat Threads list */}
              <div className="flex-1 p-2 flex flex-col gap-1 overflow-y-auto">
                {filteredChats.length === 0 ? (
                  <div className="text-center py-10 text-slate-405 text-xs font-medium">
                    No active conversations
                  </div>
                ) : (
                  filteredChats.map((chat) => {
                    const lastMsg = chat.messages[chat.messages.length - 1];
                    const isSelected = activeChatUser?.id === chat.user.id;

                    return (
                      <div
                        key={chat.user.id}
                        onClick={() => {
                          setActiveChatUser(chat.user);
                          chat.unreadCount = 0;
                        }}
                        className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all border border-transparent select-none ${
                          isSelected 
                            ? "bg-slate-100/90 dark:bg-slate-800/80 text-slate-900 dark:text-white" 
                            : "hover:bg-slate-50 dark:hover:bg-slate-900/40 text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        <div className="relative flex-shrink-0">
                          <img
                            src={chat.user.avatarUrl}
                            alt={chat.user.name}
                            referrerPolicy="no-referrer"
                            className="w-9 h-9 rounded-full object-cover border border-slate-100 dark:border-slate-800"
                          />
                          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-white dark:border-slate-950 shadow-xs" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <span className="text-xs font-bold truncate">
                              {chat.user.username}
                            </span>
                            {lastMsg && (
                              <span className="text-[9px] text-slate-400 font-mono">
                                {lastMsg.timestamp}
                              </span>
                            )}
                          </div>
                          
                          <p className={`text-[10px] truncate ${chat.unreadCount > 0 ? "text-slate-950 dark:text-white font-semibold" : "text-slate-400 dark:text-slate-500"}`}>
                            {lastMsg ? lastMsg.text : "No messages yet"}
                          </p>
                        </div>

                        {chat.unreadCount > 0 && (
                          <span className="bg-rose-500 text-[9px] text-white font-bold rounded-full h-4 min-w-4 p-0.5 flex items-center justify-center flex-shrink-0">
                            {chat.unreadCount}
                          </span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          ) : (
            /* ONLINE CALL SPACE WIDGET DRAWER */
            <div className="p-3.5 flex flex-col gap-4.5 text-left h-full">
              
              {/* Part A: Simulated Dialer Pad */}
              <div className="rounded-xl border border-slate-200/80 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/10 p-3.5 flex flex-col items-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block self-start mb-2 flex items-center gap-1.5 select-none">
                  <Phone size={10} /> Instant Dial pad
                </span>
                
                {/* Dial screen view */}
                <div className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 p-2 py-2.5 rounded-xl text-center mb-3 text-slate-800 dark:text-white font-mono font-bold text-sm tracking-widest relative">
                  {dialedNumber || "Enter simulated address"}
                  {dialedNumber && (
                    <button 
                      onClick={() => setDialedNumber("")}
                      className="absolute right-2 top-2.5 text-slate-400 hover:text-red-500"
                    >
                      <X size={12} />
                    </button>
                  )}
                </div>

                {/* Dial buttons grids */}
                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[190px] mb-3">
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((btn) => (
                    <button
                      key={btn}
                      onClick={() => handleDialPadPress(btn)}
                      className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-201 dark:border-slate-850 flex items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all outline-none"
                    >
                      {btn}
                    </button>
                  ))}
                </div>

                {/* Dial call initiators */}
                <div className="flex gap-2 w-full max-w-[190px]">
                  <button
                    disabled={!dialedNumber}
                    onClick={() => handleStartDialerCall("audio")}
                    className={`flex-1 py-1.8 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                      dialedNumber 
                        ? "bg-slate-900 hover:bg-slate-850 text-white dark:bg-white dark:text-slate-950" 
                        : "bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    <Phone size={11} /> Voice
                  </button>
                  <button
                    disabled={!dialedNumber}
                    onClick={() => handleStartDialerCall("video")}
                    className={`flex-1 py-1.8 text-[10px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                      dialedNumber 
                        ? "bg-indigo-600 hover:bg-indigo-755 text-white" 
                        : "bg-slate-100 dark:bg-slate-900 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    <Video size={11} /> Video
                  </button>
                </div>
              </div>

              {/* Part B: Live Audio Broadcast Channels */}
              <div className="space-y-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block flex items-center gap-1.5 select-none">
                  <Radio size={11} className="text-pink-500 animate-pulse" /> Active Broadcast Rooms (Live)
                </span>

                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl border border-pink-100 dark:border-pink-950/20 bg-pink-50/20 dark:bg-pink-950/5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1">
                        🎨 Design Boardroom
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">3 active speakers • auto flow</p>
                    </div>
                    <button 
                      onClick={() => handleJoinBroadcastRoom("🎨 Design Boardroom")}
                      className="px-3 py-1 bg-pink-500 hover:bg-pink-600 text-white text-[9px] font-bold rounded-lg"
                    >
                      Join Space
                    </button>
                  </div>

                  <div className="p-3 rounded-xl border border-purple-100 dark:border-purple-950/20 bg-purple-50/20 dark:bg-purple-950/5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1">
                        🏔️ Alpine Shelter
                      </p>
                      <p className="text-[9px] text-slate-400 mt-0.5">2 slots free • high fidelity</p>
                    </div>
                    <button 
                      onClick={() => handleJoinBroadcastRoom("🏔️ Alpine Shelter")}
                      className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold rounded-lg"
                    >
                      Join Space
                    </button>
                  </div>
                </div>
              </div>

              {/* Part C: Quick Contact List Speed Dials */}
              <div className="space-y-2.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block select-none">
                  ⚡ Address Quick Dial contacts
                </span>
                
                <div className="grid grid-cols-1 gap-2">
                  {chats.slice(0, 3).map((chat) => (
                    <div 
                      key={chat.user.id} 
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800/60"
                    >
                      <div className="flex items-center gap-2">
                        <img src={chat.user.avatarUrl} alt={chat.user.name} className="w-6 h-6 rounded-full object-cover" />
                        <span className="text-[11px] font-bold text-slate-755 dark:text-slate-250 truncate w-24">@{chat.user.username}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => setActiveCall({ user: chat.user, type: "audio" })}
                          className="p-1 px-1.8 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-slate-600 dark:text-slate-350 cursor-pointer"
                        >
                          <PhoneCall size={11} />
                        </button>
                        <button 
                          onClick={() => setActiveCall({ user: chat.user, type: "video" })}
                          className="p-1 px-1.8 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-500 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-md cursor-pointer"
                        >
                          <Video size={11} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </div>
      </div>

      {/* RIGHT CHAT WINDOW AREA */}
      <div className="md:col-span-8 flex flex-col h-full bg-slate-50/50 dark:bg-slate-950/20">
        {activeChatUser && activeSession ? (
          <>
            {/* Active chat title header */}
            <header className="p-4 border-b border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-950 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={activeChatUser.avatarUrl}
                  alt={activeChatUser.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-slate-100 dark:border-slate-805"
                />
                <div className="flex flex-col text-left">
                  <span className="text-xs font-bold text-slate-900 dark:text-white leading-none mb-0.8">
                    {activeChatUser.name}
                  </span>
                  <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1 leading-none">
                    Active on Pixora
                  </span>
                </div>
              </div>

              {/* Calling tools action bar */}
              <div className="flex items-center gap-3 text-slate-500">
                <button 
                  onClick={() => setActiveCall({ user: activeChatUser, type: "audio" })}
                  title="Initiate Secure Voice Handshake"
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-full transition-colors cursor-pointer"
                >
                  <PhoneCall size={16} />
                </button>
                <button 
                  onClick={() => setActiveCall({ user: activeChatUser, type: "video" })}
                  title="Connect Real-Time Video Link"
                  className="p-2 hover:bg-slate-105 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 rounded-full transition-colors cursor-pointer"
                >
                  <Video size={16} />
                </button>
                <button className="p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-full transition-colors cursor-pointer">
                  <Info size={16} />
                </button>
              </div>
            </header>

            {/* Message bubbles body feeds */}
            <div 
              ref={scrollRef} 
              className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 scroll-smooth bg-slate-50/30 dark:bg-slate-900/10"
            >
              {activeSession.messages.length === 0 ? (
                <div className="flex-1 flex flex-col justify-center items-center text-center p-8 text-slate-400 gap-2">
                  <span className="text-3xl">👋</span>
                  <span className="text-xs font-semibold text-slate-650 dark:text-white">Say hello to {activeChatUser.name}!</span>
                  <p className="text-[10px] text-slate-400">Conversations are instant. Send feedback or photos.</p>
                </div>
              ) : (
                activeSession.messages.map((msg) => {
                  const isOwn = msg.senderId === "currentUser";
                  
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[80%] ${
                        isOwn ? "self-end items-end" : "self-start items-start"
                      }`}
                    >
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-xs text-left ${
                        isOwn 
                          ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 rounded-tr-none" 
                          : "bg-white text-slate-800 dark:bg-slate-905 dark:text-slate-100 rounded-tl-none border border-slate-150/80 dark:border-slate-850"
                      }`}>
                        {msg.text}

                        {msg.image && (
                          <div className="mt-2 text-center max-w-[200px] border border-white/10 rounded-lg overflow-hidden">
                            <img src={msg.image} alt="Attachment in DM" referrerPolicy="no-referrer" className="w-full object-cover max-h-[140px]" />
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mt-1 text-slate-400">
                        <span className="text-[8px] font-mono select-none uppercase tracking-wider">{msg.timestamp}</span>
                        {isOwn && <CheckCheck size={10} className="text-sky-500" />}
                      </div>
                    </div>
                  );
                })
              )}

              {/* Dynamic simulated typing indicator layout */}
              {isTyping && (
                <div className="self-start flex flex-col items-start gap-1">
                  <div className="bg-white dark:bg-slate-900 border border-slate-150/80 dark:border-slate-800 p-2.5 px-3 rounded-2xl rounded-tl-none flex items-center justify-center gap-1.5 shadow-xs">
                    <span className="text-[10px] text-slate-400 animate-pulse font-semibold">
                      {activeChatUser.username} is typing
                    </span>
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200" />
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-300" />
                  </div>
                </div>
              )}
            </div>

            {/* Input bar panel form */}
            <form 
              onSubmit={handleSendMessage}
              className="p-3 bg-white dark:bg-slate-950 border-t border-slate-100 dark:border-slate-900 flex items-center gap-3"
            >
              <button 
                type="button"
                onClick={() => chatFileInputRef.current?.click()}
                className="text-slate-400 hover:text-rose-500 p-2 hover:bg-slate-50 dark:hover:bg-slate-900 rounded-full transition-colors cursor-pointer"
              >
                <Image size={18} />
              </button>
              
              <input 
                type="file" 
                accept="image/*" 
                ref={chatFileInputRef} 
                onChange={handleMessageImageUpload} 
                className="hidden" 
              />

              <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 rounded-full px-4 py-2 flex items-center border border-slate-100 dark:border-slate-800">
                <input
                  type="text"
                  placeholder="Message..."
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  className="flex-1 text-xs bg-transparent outline-none text-slate-750 dark:text-slate-100 placeholder-slate-400"
                />
                <button type="button" className="text-slate-400 pr-1.5 hover:text-amber-500 transition-colors">
                  <Smile size={16} />
                </button>
              </div>

              <button
                type="submit"
                disabled={!messageInput.trim()}
                className={`p-2 rounded-full cursor-pointer transition-colors ${
                  messageInput.trim() 
                    ? "bg-rose-500 text-white shadow-md shadow-rose-500/20" 
                    : "bg-slate-150 text-slate-400 dark:bg-slate-900/40"
                }`}
              >
                <Send size={15} />
              </button>
            </form>
          </>
        ) : (
          /* EMPTY CHATS HUB FALLBACK */
          <div className="h-full flex flex-col justify-center items-center text-center p-8 text-slate-400 gap-4">
            <div className="p-4.5 bg-rose-50 dark:bg-slate-900 text-rose-500 rounded-full border border-dashed border-rose-100 dark:border-rose-900 relative">
              <Inbox size={32} />
              <div className="absolute top-0 right-0 w-3 h-3 rounded-full bg-indigo-500 animate-pulse" />
            </div>
            <div className="max-w-xs flex flex-col gap-1">
              <h3 className="font-bold text-slate-805 dark:text-white text-sm">Your Private Inbox</h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Connect and share media, custom photos, or use the interactive calling center to start voice and video chats with workspace peers.
              </p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  if (chats.length > 0) setActiveChatUser(chats[0].user);
                }}
                className="px-4 py-2 bg-slate-950 border border-transparent dark:bg-slate-100 text-white dark:text-slate-950 font-bold text-xs rounded-xl hover:bg-slate-850 shadow-xs cursor-pointer"
              >
                Choose Conversation
              </button>
              <button 
                onClick={() => setSidebarTab("calls")}
                className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 shadow-xs cursor-pointer"
              >
                Interactive Call Center
              </button>
            </div>
          </div>
        )}
      </div>

      {/* PERSISTENT FULL OVERLAY CALL SIMULATOR COMPONENT */}
      <AnimatePresence>
        {activeCall && (
          <CallSimulator 
            user={activeCall.user} 
            initialType={activeCall.type} 
            onClose={() => setActiveCall(null)} 
          />
        )}
      </AnimatePresence>

    </div>
  );
}

