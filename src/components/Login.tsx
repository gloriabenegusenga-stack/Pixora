/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useApp } from "../AppContext";
import { 
  Sparkles, 
  ShieldCheck, 
  Mail, 
  Phone, 
  ArrowRight, 
  Smartphone, 
  CheckCircle2, 
  RefreshCw, 
  Flame, 
  Clock,
  ArrowLeft,
  Copy,
  Lock,
  Chrome,
  Twitter,
  Gamepad2
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Login() {
  const { loginUser } = useApp();
  
  // Login form state
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [step, setStep] = useState<"input" | "verify">("input");
  
  // Verification code state
  const [generatedCode, setGeneratedCode] = useState("");
  const [verificationCodeInput, setVerificationCodeInput] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [copiedNotification, setCopiedNotification] = useState(false);
  
  // Live simulation banner state
  const [simulationMessage, setSimulationMessage] = useState<string | null>(null);

  // Social identity provider state
  const [connectingProvider, setConnectingProvider] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<string>("");

  // Clock state for the bento time widget
  const [timeStr, setTimeStr] = useState("");
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: false }));
      setDateStr(now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Cooldown countdown for resending
  useEffect(() => {
    if (step === "verify" && countdown > 0) {
      const timer = setTimeout(() => setCountdown(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [step, countdown]);

  const validateInput = () => {
    const trimmed = emailOrPhone.trim();
    if (!trimmed) {
      setErrorMessage("Please enter an email or phone number.");
      return false;
    }

    // Check if looks like email or simple phone number
    const isEmail = trimmed.includes("@") && trimmed.includes(".");
    const phoneNoLetters = /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s./0-9]*$/g.test(trimmed);
    const isPhone = phoneNoLetters && trimmed.replace(/\D/g, "").length >= 8;

    if (!isEmail && !isPhone) {
      setErrorMessage("Please enter a valid email address or phone number.");
      return false;
    }

    setErrorMessage("");
    return true;
  };

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateInput()) return;

    setIsSending(true);
    setErrorMessage("");

    // Simulate network delay
    setTimeout(() => {
      // Generate a realistic 6 digit credentials OTP
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      setGeneratedCode(code);
      setVerificationCodeInput("");
      setVerificationError("");
      setCountdown(60);
      setStep("verify");
      setIsSending(false);

      // Trigger the simulation notification
      const mode = emailOrPhone.includes("@") ? "Email" : "SMS";
      setSimulationMessage(
        `💬 Pixora Code: Your 6-digit OTP verification code is [ ${code} ]. It expires in 5 minutes.`
      );
    }, 1200);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedInput = verificationCodeInput.trim();
    
    if (!trimmedInput) {
      setVerificationError("Please type the verification code.");
      return;
    }

    if (trimmedInput === generatedCode) {
      // Success log user in
      loginUser(emailOrPhone.trim());
    } else {
      setVerificationError("Incorrect verification code. Please check the code and try again.");
    }
  };

  const handleResend = () => {
    if (countdown > 0) return;
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    setCountdown(60);
    setVerificationCodeInput("");
    setVerificationError("");
    
    const mode = emailOrPhone.includes("@") ? "Email" : "SMS";
    setSimulationMessage(
      `💬 Pixora Code: Your new OTP verification code is [ ${code} ].`
    );
  };

  const copyCodeToClipboard = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopiedNotification(true);
      setTimeout(() => setCopiedNotification(false), 2000);
    }
  };

  const handleAutofill = () => {
    if (generatedCode) {
      setVerificationCodeInput(generatedCode);
      setVerificationError("");
    }
  };

  const handleSocialLogin = (provider: string) => {
    setConnectingProvider(provider);
    setConnectionStatus(`Opening secure handshake with ${provider}...`);
    
    // Simulate secure decentralized OAuth flow callbacks
    setTimeout(() => {
      setConnectionStatus(`Validating security certificates with ${provider} API...`);
    }, 650);

    setTimeout(() => {
      const userEmail = "gloriabenegusenga@gmail.com";
      if (provider === "Google") {
        setConnectionStatus(`Access approved for ${userEmail}`);
      } else if (provider === "Discord") {
        setConnectionStatus(`Authorized as gloriya_discord#8894`);
      } else if (provider === "X") {
        setConnectionStatus(`Access granted for Twitter connection: @gloria_x`);
      } else if (provider === "Steam") {
        setConnectionStatus(`Authenticated via Steam Guard: GloriaPlay`);
      }
    }, 1300);

    setTimeout(() => {
      const userEmail = "gloriabenegusenga@gmail.com";
      let simulatedAccount = userEmail;
      if (provider === "Discord") simulatedAccount = "gloriya@discord.com";
      if (provider === "X") simulatedAccount = "gloria_x@x.com";
      if (provider === "Steam") simulatedAccount = "gloria_steam@steam.com";

      loginUser(simulatedAccount);
      setConnectingProvider(null);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex items-center justify-center py-8 px-4 md:px-8 font-sans transition-colors duration-300">
      <div className="w-full max-w-5xl flex flex-col gap-6">
        
        {/* Top welcome layout line */}
        <div className="flex justify-between items-center px-2">
          <div className="flex items-center gap-2">
            <span className="font-sans font-bold italic tracking-tighter text-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 bg-clip-text text-transparent select-none">
              Pixora
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono tracking-widest px-2 py-0.5 border border-slate-200 dark:border-slate-800 rounded-full">
              BENTO SECURE v2.1
            </span>
          </div>
          <p className="text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
            Passwordless OTP authentication
          </p>
        </div>

        {/* MAIN BENTO GRID */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 w-full">
          
          {/* Card 1: Brand Showcase Panel (Span 7, Row 1) */}
          <div className="md:col-span-8 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-8 flex flex-col justify-between shadow-xs select-none">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 p-2 rounded-xl">
                  <Sparkles size={20} className="animate-pulse" />
                </span>
                <span className="text-[11px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                  Welcome to the Grid Page
                </span>
              </div>
              <h1 className="text-3xl lg:text-4xl font-display font-bold text-slate-900 dark:text-white tracking-tight leading-none pt-2">
                A gorgeous passport to visual storytelling & inspiration
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
                A layout powered by bento elements to share ideas, moments, and projects beautifully. Skip passwords forever with secure codes.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <span className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-xl px-4 py-2 text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-medium shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                ⚡ Ultra-fast login
              </span>
              <span className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-xl px-4 py-2 text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-medium shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                🛡️ Zero passwords
              </span>
              <span className="text-xs bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-800/80 rounded-xl px-4 py-2 text-slate-600 dark:text-slate-300 flex items-center gap-1.5 font-medium shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                ✨ Responsive Bento Layout
              </span>
            </div>
          </div>

          {/* Card 2: Interactive Clock Card (Span 4, Row 1) */}
          <div className="md:col-span-4 rounded-2xl bg-slate-900 dark:bg-[#111827] text-white border border-slate-950 p-6 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-3xl rounded-full" />
            <div className="flex justify-between items-start">
              <span className="text-slate-400 dark:text-slate-500 text-xs font-mono uppercase tracking-widest flex items-center gap-1">
                <Clock size={12} /> Live Sync
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            
            <div className="py-4 select-none">
              <p className="text-3xl font-bold font-mono tracking-tight text-white leading-none">
                {timeStr || "14:08:10"}
              </p>
              <p className="text-xs text-slate-400 font-medium mt-1 uppercase tracking-wide">
                {dateStr || "Mon, Jun 1"}
              </p>
            </div>

            <p className="text-[10px] text-slate-400 uppercase tracking-widest leading-normal">
              UTC SERVER TIMESTAMP
            </p>
          </div>

          {/* Card 3: Interactive AUTH CARD (Span 7, Row 2) */}
          <div className="md:col-span-7 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-8 flex flex-col shadow-sm relative overflow-hidden transition-all duration-300 min-h-[460px]">
            
            {connectingProvider ? (
              <div className="flex flex-col items-center justify-center py-12 text-center h-full my-auto space-y-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                    {connectingProvider === "Google" && <Chrome className="text-red-500 animate-spin" size={28} />}
                    {connectingProvider === "Discord" && <Gamepad2 className="text-indigo-505 dark:text-indigo-400 animate-bounce" size={28} />}
                    {connectingProvider === "X" && <Twitter className="text-slate-900 dark:text-white animate-pulse" size={28} />}
                    {connectingProvider === "Steam" && <Gamepad2 className="text-blue-500 animate-pulse" size={28} />}
                  </div>
                  <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white rounded-full p-1 border-2 border-white dark:border-slate-950">
                    <ShieldCheck size={12} />
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Authorizing via {connectingProvider}</h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 font-mono bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800/60 max-w-sm mx-auto leading-relaxed h-14 flex items-center justify-center">
                    {connectionStatus}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-3 py-1 rounded-full font-bold">
                  <RefreshCw size={12} className="animate-spin" />
                  <span>SECURE CHANNEL ENCRYPTED</span>
                </div>
              </div>
            ) : (
              <>
                {/* Animated alert simulation at the top of card block if present */}
                <AnimatePresence>
                  {simulationMessage && (
                    <motion.div
                      initial={{ opacity: 0, y: -20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -20, scale: 0.95 }}
                      className="mb-6 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/35 p-3 rounded-xl text-left shadow-xs flex flex-col gap-2 relative"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Smartphone size={12} className="animate-bounce" /> Verification Simulator (Outgoing)
                        </span>
                        <button 
                          onClick={() => setSimulationMessage(null)}
                          className="text-xs text-amber-500 hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
                        >
                          Dismiss
                        </button>
                      </div>
                      <p className="text-xs text-amber-905 dark:text-amber-200 font-mono leading-relaxed bg-white/60 dark:bg-black/20 p-2 rounded-lg border border-amber-100 dark:border-amber-950 select-text">
                        {simulationMessage}
                      </p>
                      <div className="flex gap-2 justify-end">
                        <button 
                          onClick={copyCodeToClipboard}
                          className="text-[10px] font-bold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 hover:bg-amber-200 px-2.5 py-1 rounded-md flex items-center gap-1 transition-all"
                        >
                          <Copy size={10} /> {copiedNotification ? "Copied!" : "Copy Code"}
                        </button>
                        <button 
                          onClick={handleAutofill}
                          className="text-[10px] font-bold bg-amber-500 text-white hover:bg-amber-600 px-2.5 py-1 rounded-md flex items-center gap-1 transition-all"
                        >
                          <ArrowRight size={10} /> Autofill Code
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <AnimatePresence mode="wait">
                  {step === "input" ? (
                    <motion.div
                      key="email-phone-input"
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 15 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col h-full justify-between"
                    >
                      <form onSubmit={handleSendCode} className="space-y-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
                            Get Started
                          </span>
                          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                            Enter Email or Phone
                          </h2>
                        </div>

                        <div className="space-y-3 pt-2">
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="e.g. yourname@gmail.com or +1234567890"
                              value={emailOrPhone}
                              onChange={(e) => {
                                setEmailOrPhone(e.target.value);
                                setErrorMessage("");
                              }}
                              className="w-full text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-slate-800 dark:text-slate-100 outline-none focus:border-purple-400 dark:focus:border-purple-600 focus:ring-1 focus:ring-purple-400 focus:bg-white dark:focus:bg-slate-950 transition-all font-sans"
                            />
                            <div className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 flex items-center gap-1">
                              {emailOrPhone.includes("@") ? <Mail size={16} /> : <Phone size={16} />}
                            </div>
                          </div>

                          {errorMessage && (
                            <p className="text-xs text-red-500 font-medium text-left">
                              ⚠️ {errorMessage}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={isSending}
                          className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-150 text-white text-xs rounded-xl font-bold tracking-wider uppercase transition-colors flex items-center justify-center gap-2 relative shadow-xs cursor-pointer"
                        >
                          {isSending ? (
                            <>
                              <RefreshCw size={14} className="animate-spin" />
                              Sending Security Code...
                            </>
                          ) : (
                            <>
                              Send Verification Code
                              <ArrowRight size={14} />
                            </>
                          )}
                        </button>
                      </form>

                      {/* Social Identity Providers Section */}
                      <div className="relative flex py-4 items-center">
                        <div className="flex-grow border-t border-slate-150 dark:border-slate-800/60"></div>
                        <span className="flex-shrink mx-3 text-slate-400 dark:text-slate-500 text-[10px] font-bold uppercase tracking-widest font-sans">
                          Or connect instantly with
                        </span>
                        <div className="flex-grow border-t border-slate-150 dark:border-slate-800/60"></div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pb-3">
                        {/* Google */}
                        <button
                          type="button"
                          onClick={() => handleSocialLogin("Google")}
                          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-750 dark:text-slate-200 text-xs font-bold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          <Chrome size={14} className="text-red-500 animate-spin-slow" />
                          <span>Google</span>
                        </button>

                        {/* Discord */}
                        <button
                          type="button"
                          onClick={() => handleSocialLogin("Discord")}
                          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-750 dark:text-slate-200 text-xs font-bold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          <Gamepad2 size={14} className="text-indigo-500" />
                          <span>Discord</span>
                        </button>

                        {/* X */}
                        <button
                          type="button"
                          onClick={() => handleSocialLogin("X")}
                          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-750 dark:text-slate-200 text-xs font-bold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          <Twitter size={14} className="text-[#1DA1F2]" />
                          <span>X / Twitter</span>
                        </button>

                        {/* Steam */}
                        <button
                          type="button"
                          onClick={() => handleSocialLogin("Steam")}
                          className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800/80 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-750 dark:text-slate-200 text-xs font-bold transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
                        >
                          <Gamepad2 size={14} className="text-blue-500" />
                          <span>Steam</span>
                        </button>
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-900 text-left text-[11px] text-slate-400 dark:text-slate-500">
                        By signing in, you authorize Pixora to simulate secure third-party decentralized verification keys securely on current device storage.
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="code-prompt"
                      initial={{ opacity: 0, x: 15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -15 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col h-full justify-between"
                    >
                      <form onSubmit={handleVerifySubmit} className="space-y-4">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => {
                              setStep("input");
                              setSimulationMessage(null);
                            }}
                            className="text-slate-500 hover:text-slate-800 dark:hover:text-white transition-colors flex items-center gap-1 text-xs"
                          >
                            <ArrowLeft size={14} /> Back
                          </button>
                          <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 uppercase tracking-widest">
                            Verify Identity
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                            Enter Security Code
                          </h2>
                          <p className="text-xs text-slate-400 dark:text-slate-500">
                            Injected code delivered to <span className="font-semibold text-slate-600 dark:text-slate-300">{emailOrPhone}</span>
                          </p>
                        </div>

                        <div className="space-y-2 pt-2">
                          <div className="relative">
                            <input
                              type="text"
                              maxLength={6}
                              placeholder="Type 6-digit code"
                              value={verificationCodeInput}
                              onChange={(e) => {
                                setVerificationCodeInput(e.target.value.replace(/\D/g, ""));
                                setVerificationError("");
                              }}
                              className="w-full text-center text-lg tracking-[0.4em] font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl py-3 text-slate-800 dark:text-slate-100 outline-none focus:border-pink-400 dark:focus:border-pink-600 focus:ring-1 focus:ring-pink-400 focus:bg-white dark:focus:bg-slate-950 transition-all"
                            />
                            <div className="absolute left-4 top-3.5 text-slate-400 dark:text-slate-500 flex items-center">
                              <Lock size={15} />
                            </div>
                          </div>

                          {verificationError && (
                            <p className="text-xs text-red-500 font-medium text-left">
                              ⚠️ {verificationError}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 bg-gradient-to-tr from-purple-600 via-pink-500 to-orange-400 hover:brightness-105 text-white text-xs rounded-xl font-bold tracking-wider uppercase transition-all flex items-center justify-center gap-2 shadow-md shadow-pink-500/10"
                        >
                          <CheckCircle2 size={14} /> Submit & Log In
                        </button>
                      </form>

                      <div className="pt-6 border-t border-slate-100 dark:border-slate-900 flex justify-between items-center text-xs">
                        <span className="text-slate-450 dark:text-slate-500">Didn't receive the SMS/Email?</span>
                        <button
                          type="button"
                          disabled={countdown > 0}
                          onClick={handleResend}
                          className={`font-semibold hover:underline flex items-center gap-1 transition-all ${
                            countdown > 0 
                              ? "text-slate-405 dark:text-slate-600 cursor-not-allowed" 
                              : "text-purple-600 dark:text-purple-400 hover:text-purple-700"
                          }`}
                        >
                          <RefreshCw size={11} className={countdown > 0 ? "" : "animate-spin"} />
                          {countdown > 0 ? `Resend Code in ${countdown}s` : "Resend Security Code"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>

          {/* Card 4: Safe Security Credentials Indicator (Span 5, Row 2) */}
          <div className="md:col-span-5 rounded-2xl bg-[#E8F5E9]/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 p-6 flex flex-col justify-between shadow-xs select-none">
            <div className="flex items-center gap-1.5 text-emerald-800 dark:text-emerald-400">
              <ShieldCheck size={18} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Passwordless Security Protocol</span>
            </div>
            
            <div className="py-4 text-left">
              <p className="text-slate-850 dark:text-emerald-100 text-xs leading-relaxed font-medium">
                "Pixora relies entirely on zero-password authorization via instant authentication codes. No password leaks can compromise your database."
              </p>
            </div>

            <div className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase tracking-widest leading-none pt-2">
              SAFE & SECURE
            </div>
          </div>

          {/* Card 5: Grid Pulse Trends (Span 4, Row 3) */}
          <div className="md:col-span-4 rounded-2xl bg-gradient-to-tr from-purple-50/45 to-pink-50/15 dark:from-purple-950/10 dark:to-pink-900/5 border border-purple-100/60 dark:border-purple-900/30 p-6 flex flex-col justify-between shadow-xs select-none text-left">
            <div>
              <p className="text-[9px] text-purple-600 dark:text-purple-400 font-bold tracking-widest uppercase">Community Pulse</p>
              <h3 className="text-lg font-bold font-display text-slate-800 dark:text-purple-100 mt-2 tracking-tight">Active Online</h3>
            </div>
            <div className="py-2">
              <span className="text-3xl font-display font-black text-purple-600 dark:text-purple-400 tracking-tighter">14,284</span>
              <span className="text-xs text-slate-400 font-medium ml-1.5">creators</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              Fresh snapshots, story uploads and visual edits streaming live on the grid page.
            </p>
          </div>

          {/* Card 6: Interactive Micro Vibe Card (Span 8, Row 3) */}
          <div className="md:col-span-8 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 p-6 flex flex-col md:flex-row gap-5 items-center justify-between shadow-xs select-none">
            <div className="space-y-1.5 text-left flex-1">
              <span className="text-[9px] text-orange-600 dark:text-orange-400 font-bold tracking-widest uppercase flex items-center gap-1">
                <Flame size={11} className="animate-bounce" /> Weekly Grid Challenge
              </span>
              <h4 className="text-sm font-bold text-slate-850 dark:text-white font-display">"Geometric Shadows"</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Take high-contrast shots of structural silhouettes and bento margins. Submit inside Pixora!
              </p>
            </div>
            <div className="flex gap-2">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 dark:border-slate-800">
                <img src="https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=150&q=80" alt="vibe-1" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-300" />
              </div>
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 dark:border-slate-800">
                <img src="https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=150&q=80" alt="vibe-2" className="w-full h-full object-cover hover:scale-105 transition-all duration-300" />
              </div>
            </div>
          </div>

        </div>

        {/* Small footer branding credit line */}
        <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono text-center mt-4">
          CRAFTED UNDER SECURE BENTO SPECIFICATIONS • ALL RIGHTS RESERVED
        </p>

      </div>
    </div>
  );
}
