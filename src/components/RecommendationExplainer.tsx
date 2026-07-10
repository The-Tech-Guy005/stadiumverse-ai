"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, BrainCircuit, ShieldAlert, CheckCircle, Activity, Info } from "lucide-react";

interface Recommendation {
  title: string;
  confidence: number;
  reasoning: string;
  expectedImpact: string;
  riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  recoveryTime: string;
}

interface RecommendationExplainerProps {
  recommendation: Recommendation;
  onClose: () => void;
}

interface ExplainerData {
  reasoning: string[];
  riskIfIgnored: string;
  expectedOutcome: string[];
  telemetrySources: string[];
  aiModel: string;
}

const explanationDataset: Record<string, ExplainerData> = {
  "Redirect Gate B Queue to Gate C": {
    reasoning: [
      "Gate B crowd density: 91%",
      "Gate C crowd density: 48%",
      "Predicted congestion reduction: 28%",
      "Average walking increase: 45 meters",
      "Estimated clearance time: 2 min 40 sec"
    ],
    riskIfIgnored: "Crowd density could exceed the safe threshold (95%) resulting in slower evacuation and increased response time.",
    expectedOutcome: [
      "Reduced congestion",
      "Faster emergency access",
      "Better crowd distribution"
    ],
    telemetrySources: [
      "CCTV Analytics",
      "IoT Crowd Sensors",
      "Entry Gate Scanners",
      "Drone Monitoring"
    ],
    aiModel: "Telemetry Decision Engine v2.1"
  },
  "Deploy Medical Unit M-3 to Section 108": {
    reasoning: [
      "Section 108 thermal index: 104°F",
      "Local packing density: 4.2 fans/m²",
      "Reported dehydration flags: 3 instances",
      "Response team availability: M-3 on standby (150m away)",
      "Estimated arrival time: 1 min 15 sec"
    ],
    riskIfIgnored: "Heat exhaustion symptoms could escalate, leading to multiple triage requirements and medical evacuation route congestion.",
    expectedOutcome: [
      "Immediate localized temperature mitigation",
      "Proactive dehydration care delivery",
      "Stabilized sector vitals index"
    ],
    telemetrySources: [
      "Thermal IoT Sensors",
      "Concourse Wearable Telemetry",
      "Drone Infrared Imaging",
      "Medical Dispatch Roster"
    ],
    aiModel: "Biosense Predictive Engine v1.8"
  },
  "Activate Standby Volunteer Roster R-2": {
    reasoning: [
      "East Parking Lot inflow rate: +45 vehicles/min",
      "Gate A scan delay: 14 seconds average",
      "Active volunteers: 142 (capacity limit reached)",
      "Roster R-2 volunteers: 8 supervisors checked in",
      "Estimated deployment delay: 3 min 30 sec"
    ],
    riskIfIgnored: "Walkways near Gate A could experience severe pedestrian gridlock, delaying stadium ingress and blocking fire truck lanes.",
    expectedOutcome: [
      "Reduced scan queue delay to < 8 seconds",
      "Cleared approach pathway corridors",
      "Ingress flow rate balance stabilization"
    ],
    telemetrySources: [
      "Parking RFID Scanners",
      "RFID Entry Gate Readers",
      "Concourse Flow Velocity Sensors",
      "Volunteer Deployment DB"
    ],
    aiModel: "Workflow Ingress Dispatcher v4.0"
  }
};

export default function RecommendationExplainer({
  recommendation,
  onClose
}: RecommendationExplainerProps) {
  
  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Find explanation details in mock data or use generic values
  const defaultExplanation: ExplainerData = {
    reasoning: [
      `Confidence index: ${recommendation.confidence}%`,
      `Estimated recovery time: ${recommendation.recoveryTime}`,
      recommendation.reasoning
    ],
    riskIfIgnored: `Concourse health could decline, leading to increased risk level of ${recommendation.riskLevel}.`,
    expectedOutcome: [
      recommendation.expectedImpact,
      "Stable operations state"
    ],
    telemetrySources: [
      "IoT Sensors Grid",
      "CCTV Feeds"
    ],
    aiModel: "Telemetry Decision Engine v2.1"
  };

  const details = explanationDataset[recommendation.title] || defaultExplanation;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm">
      {/* Click outside backdrop container */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Glassmorphic Side Panel sliding from Right */}
      <motion.div
        initial={{ x: "100%", opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
        className="relative h-screen w-full max-w-md bg-[#030014]/95 backdrop-blur-md border-l border-cyan-500/20 p-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] flex flex-col justify-between overflow-y-auto text-left font-mono z-10 animate-border-glow"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-cyan-600 to-purple-600 opacity-5 blur-xl pointer-events-none"></div>

        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-cyan-400 animate-pulse" />
              <div>
                <h3 className="font-display font-black text-xs text-white tracking-widest uppercase">
                  AI Decision Explanation
                </h3>
                <span className="text-[8px] text-slate-500 font-mono tracking-wider">
                  XAI // TRANSPARENCY DECK
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {/* Recommendation Name */}
            <div>
              <span className="text-[9px] text-slate-500 uppercase tracking-widest font-black block mb-1">Proposed Recommendation</span>
              <p className="text-white font-bold text-sm font-sans leading-snug">{recommendation.title}</p>
            </div>

            {/* Confidence & Risk parameters row */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Decision Confidence</span>
                <span className="text-cyan-400 text-xs font-black">{recommendation.confidence}% Accuracy</span>
              </div>
              <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Risk Level</span>
                <span className={`text-xs font-black uppercase ${
                  recommendation.riskLevel === "CRITICAL" || recommendation.riskLevel === "HIGH" 
                    ? "text-red-400 animate-pulse" 
                    : recommendation.riskLevel === "MODERATE"
                    ? "text-amber-400"
                    : "text-emerald-400"
                }`}>{recommendation.riskLevel}</span>
              </div>
            </div>

            {/* Reasoning bullet points */}
            <div className="space-y-1.5 bg-white/5 border border-white/5 rounded-xl p-4">
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block">Reasoning</span>
              <ul className="space-y-1 text-slate-300 font-mono text-[10px]">
                {details.reasoning.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-cyan-400 shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk if ignored */}
            <div className="space-y-1.5 bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400">
              <span className="text-[9px] uppercase tracking-widest font-black block flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                Risk If Ignored
              </span>
              <p className="text-[10px] leading-relaxed text-slate-300">
                {details.riskIfIgnored}
              </p>
            </div>

            {/* Expected outcomes */}
            <div className="space-y-1.5 bg-white/5 border border-white/5 rounded-xl p-4">
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Expected Outcome
              </span>
              <ul className="space-y-1 text-slate-300 font-mono text-[10px]">
                {details.expectedOutcome.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-400 shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Telemetry sources used */}
            <div className="space-y-1.5 bg-white/5 border border-white/5 rounded-xl p-4">
              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                Telemetry Sources Used
              </span>
              <ul className="space-y-1 text-slate-300 font-mono text-[10px]">
                {details.telemetrySources.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-purple-400 shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Footer info stating Model */}
        <div className="border-t border-white/10 pt-4 mt-6 flex justify-between items-center text-[8px] text-slate-500 font-mono tracking-wider">
          <span>AI MODEL</span>
          <span className="text-slate-400 font-bold">{details.aiModel}</span>
        </div>
      </motion.div>
    </div>
  );
}
