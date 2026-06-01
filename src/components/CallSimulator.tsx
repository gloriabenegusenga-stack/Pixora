/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  X, 
  PhoneOff, 
  Mic, 
  MicOff, 
  Video as VideoIcon, 
  VideoOff, 
  Volume2, 
  VolumeX, 
  Tv, 
  Maximize2, 
  Minimize2, 
  CircleDot, 
  ShieldCheck, 
  UserPlus, 
  Settings, 
  Compass, 
  Radio, 
  Activity, 
  Sparkles,
  PhoneCall,
  Flame,
  MessageSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { User } from "../types";

interface CallSimulatorProps {
  user: User;
  onClose: () => void;
  initialType: "audio" | "video";
}

export default function CallSimulator({ user, onClose, initialType }: CallSimulatorProps) {
  const [callType, setCallType] = useState<"audio" | "video">(initialType);
  const [callState, setCallState] = useState<"ringing" | "connected" | "ended">("ringing");
  const [duration, setDuration] = useState(0);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(initialType === "audio");
  const [isMinMode, setIsMinMode] = useState(false);
  const [connectionPing, setConnectionPing] = useState(24);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  // Local media stream references
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameId = useRef<number | null>(null);

  // Ringtone synthesizer reference using Web Audio API
  const oscillatorInterval = useRef<any>(null);

  // Call duration stopwatch counter
  useEffect(() => {
    let interval: any;
    if (callState === "connected") {
      interval = setInterval(() => {
        setDuration(prev => prev + 1);
        // Slowly change mock ping to simulate actual dynamic network bandwidth
        setConnectionPing(prev => Math.max(12, Math.min(110, prev + (Math.random() > 0.5 ? 4 : -4))));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [callState]);

  // Audio Context Ring Synth for Outgoing Dialer loop
  const startRingtone = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      let cycle = 0;
      const playDialTone = () => {
        if (ctx.state === "suspended") ctx.resume();
        
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.frequency.setValueAtTime(440, ctx.currentTime); // standard dial hz 1
        osc2.frequency.setValueAtTime(480, ctx.currentTime); // standard dial hz 2
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.12, ctx.currentTime + 1.2);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 1.5);
        osc2.stop(ctx.currentTime + 1.5);
      };

      // Periodic simulator cadence (2 seconds silent, 1.4 seconds ring)
      playDialTone();
      oscillatorInterval.current = setInterval(playDialTone, 3000);
    } catch (e) {
      console.warn("Failed web audio synth init: ", e);
    }
  };

  const stopRingtone = () => {
    if (oscillatorInterval.current) {
      clearInterval(oscillatorInterval.current);
      oscillatorInterval.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== "closed") {
      audioContextRef.current.close().catch(() => {});
    }
  };

  // Setup Web Media APIs (camera, microphone)
  useEffect(() => {
    // Start ringtone sound simulation immediately
    if (callState === "ringing") {
      startRingtone();
    }

    // Auto connect after 3.8 seconds to mimic answering
    const autoAcceptTimer = setTimeout(() => {
      setCallState("connected");
      stopRingtone();
    }, 4500);

    return () => {
      clearTimeout(autoAcceptTimer);
      stopRingtone();
      cleanupMediaDevices();
    };
  }, []);

  // Set up local user cameras when connected
  useEffect(() => {
    if (callState === "connected" && !isCamOff && callType === "video") {
      requestCameraStream();
    } else {
      stopCameraStreamOnly();
    }
  }, [callState, isCamOff, callType]);

  // Handle ambient visualizer updates inside Canvas
  useEffect(() => {
    if (callState === "connected") {
      setUpFrequencyCanvasVisualizer();
    }
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [callState, isMicMuted]);

  const requestCameraStream = async () => {
    try {
      // Prompt real video streams safely inside available sandboxes
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      setLocalStream(stream);
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.play().catch(() => {});
      }
    } catch (err) {
      console.warn("Camera access denied or unavailable: ", err);
      // Fail gracefully on blocks or non-supported containers
    }
  };

  const stopCameraStreamOnly = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => {
        if (track.kind === "video") track.stop();
      });
    }
  };

  const cleanupMediaDevices = () => {
    if (localStream) {
      localStream.getTracks().forEach(track => track.stop());
      setLocalStream(null);
    }
    if (animationFrameId.current) {
      cancelAnimationFrame(animationFrameId.current);
    }
  };

  const handleEndCall = () => {
    setCallState("ended");
    stopRingtone();
    cleanupMediaDevices();
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  // Standard procedural simulation for voice active feedback visualizer canvas
  const setUpFrequencyCanvasVisualizer = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let points: number[] = new Array(32).fill(0);
    let angle = 0;

    const renderWave = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const spacing = width / points.length;

      ctx.fillStyle = "transparent";
      ctx.fillRect(0, 0, width, height);

      // Gradient for gorgeous neon voice curves
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#F43F5E"); // rose-500
      gradient.addColorStop(0.5, "#D946EF"); // fuchsia-500
      gradient.addColorStop(1, "#8B5CF6"); // violet-500

      ctx.lineWidth = 3;
      ctx.strokeStyle = gradient;
      ctx.beginPath();
      
      angle += 0.08;

      for (let i = 0; i < points.length; i++) {
        // Random microphone peak values or continuous waves depending on mute status
        const noise = isMicMuted ? 0 : Math.sin(angle + i * 0.45) * 12 + Math.cos(angle * 0.8 + i * 0.15) * 6;
        const x = i * spacing;
        const y = height / 2 + (isMicMuted ? 0 : noise * (Math.random() * 0.5 + 0.8));

        if (i === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      ctx.stroke();
      animationFrameId.current = requestAnimationFrame(renderWave);
    };

    renderWave();
  };

  // Send interactive simulated email invite message
  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    alert(`Call link successfully generated and dispatched to ${inviteEmail}!`);
    setInviteEmail("");
    setShowInviteModal(false);
  };

  const formattedTime = () => {
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div 
      id="call-place-overlay" 
      className={`fixed ${
        isMinMode 
          ? "bottom-16 right-4 w-72 h-44 z-50 rounded-2xl shadow-2xl border-2 border-slate-900 overflow-hidden" 
          : "inset-0 z-40 bg-slate-950/95 flex items-center justify-center p-4 backdrop-blur-md select-none"
      } transition-all duration-300`}
    >
      <div className={`w-full h-full ${isMinMode ? "" : "max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between"} relative`}>
        
        {/* =======================================
            HEADER PANEL (Only shown in full view)
            ======================================= */}
        {!isMinMode && (
          <header className="p-4.5 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between z-10">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                SECURE END-TO-END PEER TUNNEL
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Ping network indicators */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-900 border border-slate-850 rounded-lg text-[9px] font-semibold text-slate-400 font-mono">
                <Activity size={10} className="text-purple-400" />
                <span>Latency: {connectionPing}ms</span>
              </div>

              {/* Minimize widget launcher */}
              <button 
                onClick={() => setIsMinMode(true)}
                title="Minimize stream panel"
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <Minimize2 size={14} />
              </button>
            </div>
          </header>
        )}

        {/* =======================================
            STREAM DISPLAY STAGE
            ======================================= */}
        <div className="flex-1 relative flex items-center justify-center bg-slate-950 p-4 min-h-[300px]">
          
          {callState === "ringing" ? (
            /* RINGING DIAL STATE */
            <div className="flex flex-col items-center justify-center text-center space-y-6">
              <div className="relative">
                {/* Expanding glow waves */}
                <span className="absolute inset-0 rounded-full bg-pink-500/20 scale-125 animate-ping" />
                <span className="absolute inset-0 rounded-full bg-purple-500/10 scale-150 animate-pulse" />
                
                <img 
                  src={user.avatarUrl} 
                  alt={user.name} 
                  className="w-24 h-24 rounded-full object-cover border-4 border-slate-800 shadow-2xl relative z-10"
                />
              </div>

              <div className="space-y-1 z-10">
                <h3 className="text-lg font-bold text-white tracking-tight">Calling @{user.username}</h3>
                <p className="text-xs text-pink-400 font-bold uppercase tracking-wider animate-pulse flex items-center justify-center gap-1.5">
                  <Flame size={12} /> Contacting peer stream...
                </p>
              </div>

              <p className="text-[10px] text-slate-500 font-mono italic max-w-xs leading-relaxed">
                Using Pixora Audio Synthesis handshakes. Connection establishes automatically in 4s.
              </p>
            </div>
          ) : callState === "connected" ? (
            /* CONNECTED ACTIVE CALL SCREEN */
            <div className="w-full h-full inset-0 absolute">
              
              {callType === "video" ? (
                /* VIDEO STREAM WORKSPACE */
                <div className="w-full h-full relative">
                  
                  {/* Remote user simulation image fallback background */}
                  <div className="w-full h-full bg-slate-905 relative overflow-hidden flex items-center justify-center">
                    
                    {/* Animated grid filter overlay to look like live video compression */}
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(18,24,38,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(18,24,38,0.2)_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none z-10 opacity-40" />

                    <img 
                      src={user.avatarUrl} 
                      alt={user.name} 
                      className="w-full h-full object-cover opacity-80 blur-xs brightness-90 animate-pulse [animation-duration:12s]"
                    />

                    {/* Remote active feed label metadata bottom left */}
                    <div className="absolute bottom-4 left-4 z-20 bg-slate-950/80 backdrop-blur-sm p-2 rounded-xl border border-white/5 flex items-center gap-2 text-left">
                      <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                      <div>
                        <p className="text-[10px] font-bold text-white">@{user.username} (Remote Peer)</p>
                        <p className="text-[8px] text-slate-400 font-mono">1080p stream • auto adjusted</p>
                      </div>
                    </div>
                  </div>

                  {/* Local camera miniature picture-in-picture stream */}
                  <div className="absolute top-4 right-4 w-32 aspect-[3/4] bg-slate-900 rounded-xl overflow-hidden border border-slate-700/65 shadow-xl group/local z-20">
                    {isCamOff ? (
                      <div className="w-full h-full flex flex-col justify-center items-center bg-slate-950 text-[9px] text-slate-500 gap-1 select-none">
                        <VideoOff size={14} />
                        <span>Camera Off</span>
                      </div>
                    ) : (
                      <>
                        <video
                          ref={localVideoRef}
                          muted
                          playsInline
                          className="w-full h-full object-cover scale-x-[-1]"
                        />
                        <span className="absolute bottom-1.5 left-1.5 text-[8px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm">
                          You (Local)
                        </span>
                      </>
                    )}
                  </div>

                </div>
              ) : (
                /* AUDIO CONNECTED VISUAL (Shows waveform visualizer) */
                <div className="w-full h-full flex flex-col items-center justify-center space-y-6 bg-slate-950/20 p-6">
                  
                  <div className="flex items-center gap-6">
                    {/* User profile with active halo rings */}
                    <div className="relative">
                      <span className={`absolute inset-0 rounded-full bg-purple-500/25 scale-110 ${isMicMuted ? "" : "animate-pulse"}`} />
                      <img 
                        src={user.avatarUrl} 
                        alt={user.name} 
                        className="w-20 h-20 rounded-full object-cover border-4 border-slate-800 shadow-xl"
                      />
                    </div>
                    
                    <div className="text-left space-y-1">
                      <h4 className="text-sm font-bold text-white">Talking to @{user.username}</h4>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-mono tracking-wider font-semibold text-emerald-400 px-1.5 py-0.5 bg-emerald-950/20 rounded border border-emerald-900/30">
                          HD AUDIO LINK
                        </span>
                        <span className="text-xs font-mono font-bold text-slate-350">{formattedTime()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Visualizer output canvas representing sine feedback peaks */}
                  <div className="w-full max-w-md h-24 bg-slate-900/40 relative rounded-xl border border-slate-850 overflow-hidden flex items-center justify-center p-2">
                    <canvas 
                      ref={canvasRef} 
                      className="w-full h-full object-cover"
                      width={400}
                      height={90}
                    />

                    {isMicMuted && (
                      <span className="absolute text-[10px] text-red-500 font-bold tracking-widest bg-slate-950/80 p-1.5 px-3 rounded-full border border-red-950/40 uppercase">
                        🎤 Microphone Silenced
                      </span>
                    )}
                  </div>
                </div>
              )}

            </div>
          ) : (
            /* ENDED STATE SCREEN fallback view */
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="p-4 bg-slate-900 text-red-500 border border-slate-800 rounded-full">
                <PhoneOff size={32} />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-white">Call Disconnected</h4>
                <p className="text-xs text-slate-400">Handshake terminated safely. Final duration: {formattedTime()}</p>
              </div>
            </div>
          )}

          {/* Top minimal status floating pill showing call timer/controls if minimized */}
          {isMinMode && (
            <div className="absolute inset-0 bg-slate-950/90 flex flex-col justify-between p-3 select-none">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <img src={user.avatarUrl} alt={user.name} className="w-6 h-6 rounded-full object-cover" />
                  <span className="text-[10px] text-white font-bold truncate max-w-[100px]">@{user.username}</span>
                </div>
                
                <span className="text-[10px] text-slate-400 font-mono font-bold">{formattedTime()}</span>
              </div>

              {/* Visual mini live waves */}
              <div className="flex-1 flex items-center justify-center text-[10px] text-purple-400 italic">
                <Activity size={12} className="animate-pulse text-pink-500 mr-1.5" />
                <span>Call active...</span>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-900 pt-1.5">
                <button 
                  onClick={() => setIsMinMode(false)}
                  className="p-1.5 bg-slate-900 text-slate-400 rounded-full hover:text-white"
                >
                  <Maximize2 size={11} />
                </button>

                <button 
                  onClick={handleEndCall}
                  className="p-1 px-3 bg-red-500 text-white rounded-lg text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                >
                  <PhoneOff size={10} /> Disconnect
                </button>
              </div>
            </div>
          )}

        </div>

        {/* =======================================
            FOOTER CONTROLS DRAWER
            ======================================= */}
        {!isMinMode && (
          <footer className="p-5 bg-slate-950/80 border-t border-slate-800/80 flex flex-col md:flex-row items-center justify-between gap-4 z-10">
            
            {/* Left controller: active counter */}
            <div>
              <p className="text-xs text-indigo-400 font-bold uppercase tracking-wider text-left leading-none">
                {callState === "ringing" ? "DIALING CHANNELS" : "CONNECTED STATUS"}
              </p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${callState === "connected" ? "bg-emerald-500 animate-ping" : "bg-purple-500"}`} />
                <span className="text-sm font-bold text-white font-mono select-none">
                  {callState === "ringing" ? "Dials starting..." : formattedTime()}
                </span>
              </div>
            </div>

            {/* Middle widgets: device muters */}
            <div className="flex items-center gap-4">
              
              {/* Audio mute trigger */}
              <button 
                onClick={() => setIsMicMuted(!isMicMuted)}
                className={`p-3.5 rounded-full transition-all border outline-none active:scale-95 cursor-pointer ${
                  isMicMuted 
                    ? "bg-red-500 border-red-650 text-white" 
                    : "bg-slate-900 border-slate-800 text-slate-350 hover:bg-slate-850 hover:text-white"
                }`}
                title={isMicMuted ? "Unmute microphone" : "Squelch microphone"}
              >
                {isMicMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>

              {/* Video track enabler toggle */}
              <button 
                onClick={() => {
                  const targetType = callType === "video" ? "audio" : "video";
                  setCallType(targetType);
                  setIsCamOff(targetType === "audio");
                }}
                className={`p-3.5 rounded-full transition-all border outline-none active:scale-95 cursor-pointer ${
                  callType === "video"
                    ? "bg-indigo-600 border-indigo-750 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-350 hover:bg-slate-850 hover:text-white"
                }`}
                title={callType === "video" ? "Switch to Voice only" : "Start Video feed"}
              >
                {callType === "video" ? <VideoIcon size={18} /> : <VideoOff size={18} />}
              </button>

              {/* Add peer overlay trigger */}
              <button 
                onClick={() => setShowInviteModal(true)}
                className="p-3.5 rounded-full bg-slate-900 border border-slate-800 text-slate-350 hover:bg-slate-850 hover:text-white transition-all outline-none active:scale-95 cursor-pointer"
                title="Create Group Bridge / Invite third party email"
              >
                <UserPlus size={18} />
              </button>

              {/* Recording trigger toggle */}
              <button 
                onClick={() => {
                  setIsRecording(!isRecording);
                  // Simulate system download trigger
                  if (!isRecording) {
                    alert("Real-time decentralized calling vault recording has started safely on local system sandbox.");
                  } else {
                    alert("Recording finished! Voice call record exported into your profile directory logs.");
                  }
                }}
                className={`p-3.5 rounded-full border transition-all outline-none active:scale-95 cursor-pointer ${
                  isRecording 
                    ? "bg-red-600 border-red-750 text-white animate-pulse" 
                    : "bg-slate-900 border-slate-800 text-slate-350 hover:bg-slate-850 hover:text-white"
                }`}
                title="Saves recording file local"
              >
                <CircleDot size={18} />
              </button>

            </div>

            {/* Right controller: hang up stream button */}
            <button 
              onClick={handleEndCall}
              className="w-full md:w-auto px-6 py-2.5 bg-red-500 hover:bg-red-600 active:scale-95 text-white rounded-xl text-xs font-bold tracking-widest uppercase transition-all flex items-center justify-center gap-2 border border-red-605 shadow-lg shadow-red-500/10 cursor-pointer"
            >
              <PhoneOff size={14} /> End Call
            </button>

          </footer>
        )}

      </div>

      {/* Group Invite Link Generation modal popup overlay */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl text-left"
            >
              <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Tv size={13} className="text-indigo-400" /> Share Meeting Bridge
                </span>
                <button onClick={() => setShowInviteModal(false)} className="text-slate-400 hover:text-white">
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleSendInvite} className="space-y-4 pt-4">
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Provide custom identity emails or Pixora usernames to invite a secure third participant peer into current meeting stream.
                </p>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Participant details</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. workspace_peer@gmail.com"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="w-full text-xs bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-white outline-none focus:border-indigo-500 transition-all"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowInviteModal(false)}
                    className="px-3.5 py-1.8 text-[11px] font-bold text-slate-450 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="px-4 py-1.8 bg-indigo-600 hover:bg-indigo-650 text-white rounded-xl text-[11px] font-bold"
                  >
                    Generate Invite
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
