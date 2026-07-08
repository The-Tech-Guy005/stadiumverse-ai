"use client";

import { useEffect } from "react";
import { Terminal, Cpu } from "lucide-react";

interface BootScreenProps {
  onComplete: () => void;
}

export default function BootScreen({ onComplete }: BootScreenProps) {
  useEffect(() => {
    // Single timer to guarantee transition after exactly 4 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#02000d] z-50 flex items-center justify-center font-mono text-xs text-cyan-400 p-6 selection:bg-cyan-500/20">
      {/* Inline styles for self-contained, high-performance CSS animations */}
      <style>{`
        @keyframes progress-load {
          from { width: 0%; }
          to { width: 100%; }
        }
        @keyframes msg1 {
          0%, 25% { opacity: 1; visibility: visible; }
          25.01%, 100% { opacity: 0; visibility: hidden; }
        }
        @keyframes msg2 {
          0%, 25% { opacity: 0; visibility: hidden; }
          25.01%, 50% { opacity: 1; visibility: visible; }
          50.01%, 100% { opacity: 0; visibility: hidden; }
        }
        @keyframes msg3 {
          0%, 50% { opacity: 0; visibility: hidden; }
          50.01%, 75% { opacity: 1; visibility: visible; }
          75.01%, 100% { opacity: 0; visibility: hidden; }
        }
        @keyframes msg4 {
          0%, 75% { opacity: 0; visibility: hidden; }
          75.01%, 100% { opacity: 1; visibility: visible; }
        }
      `}</style>

      {/* Matrix-like scanline overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,182,212,0.03)_50%,rgba(0,0,0,0.15)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
      
      {/* Background glow spot */}
      <div className="absolute w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

      <div className="max-w-md w-full glassmorphism rounded-xl border border-cyan-500/20 p-6 relative overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.1)]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-8">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="font-semibold tracking-wider uppercase text-[10px]">SV_AI_OPERATING_SYSTEM</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
        </div>

        {/* Animated Status Message Box */}
        <div className="relative h-12 flex items-center justify-center text-center mb-6">
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-wide text-cyan-300 animate-[msg1_4s_linear_forwards]">
            Initializing StadiumVerse AI
          </span>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-wide text-cyan-300 animate-[msg2_4s_linear_forwards]">
            Connecting Stadium Systems
          </span>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tracking-wide text-cyan-300 animate-[msg3_4s_linear_forwards]">
            Loading AI Models
          </span>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold tracking-wide text-emerald-400 animate-[msg4_4s_linear_forwards]">
            Mission Control Ready
          </span>
        </div>

        {/* Smooth 4-second Progress Bar */}
        <div className="flex flex-col gap-2">
          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-[1px] border border-cyan-500/10">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 shadow-[0_0_12px_rgba(6,182,212,0.8)] rounded-full animate-[progress-load_4s_linear_forwards]" />
          </div>
          <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono tracking-widest mt-1">
            <span>SYS_INIT</span>
            <span>4.0s SECURE_BOOT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
