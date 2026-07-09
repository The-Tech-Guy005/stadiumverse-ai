"use client";

import { motion, AnimatePresence } from "framer-motion";
import { MapPin, X, AlertTriangle, Shield, Activity, Users, Clock } from "lucide-react";
import telemetryMock from "@/data/digitalTwinMock.json";

// Type definitions matching mock JSON structure
interface TelemetryData {
  status: string;
  emergencyStatus: string;
  capacity: string;
  capacityLabel: string;
  currentActivity: string;
  emergencyActivity: string;
  recommendation: string;
  emergencyRecommendation: string;
  confidence: number;
  emergencyConfidence: number;
}

// Access type safety helper
const telemetryData: Record<string, TelemetryData> = telemetryMock;

interface TelemetryInspectorProps {
  selectedEntity: string | null;
  emergencyActive: boolean;
  onClose: () => void;
}

export default function TelemetryInspector({
  selectedEntity,
  emergencyActive,
  onClose
}: TelemetryInspectorProps) {
  // If nothing is selected, display tactical search default state
  if (!selectedEntity || !telemetryData[selectedEntity]) {
    return (
      <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col items-center justify-center text-center h-full min-h-[350px]">
        <MapPin className="w-12 h-12 text-slate-500 mb-4 animate-pulse" />
        <h3 className="text-white font-display font-bold text-sm uppercase tracking-wider mb-2">Tactical Inspector</h3>
        <p className="text-xs text-slate-400 max-w-[240px] leading-relaxed">
          Select any Gate, Parking, Medical Bay, or Security hub on the Digital Twin Stadium map to view real-time AI telemetry.
        </p>
      </div>
    );
  }

  const data = telemetryData[selectedEntity];
  const activeStatus = emergencyActive ? data.emergencyStatus : data.status;
  const activeActivity = emergencyActive ? data.emergencyActivity : data.currentActivity;
  const activeRecommendation = emergencyActive ? data.emergencyRecommendation : data.recommendation;
  const activeConfidence = emergencyActive ? data.emergencyConfidence : data.confidence;

  // Determine status color theme
  const getStatusTheme = (status: string) => {
    if (status.includes("CRITICAL") || status.includes("DISPATCH") || status.includes("ALERT")) {
      return "bg-red-500/10 border-red-500/20 text-red-400 animate-pulse";
    }
    if (status.includes("WARNING") || status.includes("LIMIT") || status.includes("HIGH")) {
      return "bg-amber-500/10 border-amber-500/20 text-amber-400";
    }
    return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
  };

  return (
    <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col justify-between h-full min-h-[350px] relative overflow-hidden text-left">
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-600 to-purple-600 opacity-5 blur-2xl pointer-events-none"></div>

      <div>
        {/* Animated Banner Header */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedEntity + (emergencyActive ? "_emergency" : "_normal")}
            initial={{ opacity: 0, scale: 0.95, y: -5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -5 }}
            transition={{ duration: 0.3 }}
            className="flex items-center gap-1.5 text-[9px] text-cyan-400 font-mono tracking-widest uppercase mb-3 bg-cyan-950/20 border border-cyan-800/10 px-2 py-1 rounded w-fit"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
            <span>AI Analysis Updated</span>
          </motion.div>
        </AnimatePresence>

        {/* Section Title */}
        <div className="flex items-center justify-between border-b border-white/5 pb-3.5 mb-4">
          <span className="font-display font-black text-white text-base tracking-wide flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
            {selectedEntity}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Framer motion wrapper for content slides */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedEntity}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="space-y-4 text-xs sm:text-sm"
          >
            {/* Status card */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
              <span className="text-slate-400 font-semibold">Operational Status</span>
              <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusTheme(activeStatus)}`}>
                {activeStatus}
              </span>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider mb-1">
                  {data.capacityLabel}
                </span>
                <span className="text-white font-mono text-xs font-black">{data.capacity}</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider mb-1">
                  AI Confidence
                </span>
                <span className="text-cyan-400 font-mono text-xs font-black">{activeConfidence}%</span>
              </div>
            </div>

            {/* Current activity section */}
            <div className="bg-white/5 border border-white/5 rounded-xl p-3">
              <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider mb-1">
                Current Activity
              </span>
              <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
                {activeActivity}
              </p>
            </div>

            {/* AI Recommendation section */}
            <div className="space-y-1.5 bg-cyan-950/10 border border-cyan-800/10 rounded-xl p-4">
              <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-black block">
                AI Chief COO Recommendation
              </span>
              <p className="text-slate-300 text-xs leading-relaxed font-sans">
                {activeRecommendation}
              </p>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        onClick={onClose}
        className="mt-6 w-full py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer"
      >
        Clear Telemetry Focus
      </button>
    </div>
  );
}
