"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FileText, Clipboard, Download, RefreshCw, Check, BrainCircuit } from "lucide-react";

interface KPIs {
  crowdDensity: number;
  securityStatus: string;
  medicalIncidents: number;
  parkingOccupancy: number;
  activeVolunteers: number;
  venueHealth: number;
}

interface ExecutiveBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  kpis: KPIs;
  emergencyActive: boolean;
  isPredictiveMode: boolean;
  predictOffset: number;
}

export default function ExecutiveBriefingModal({
  isOpen,
  onClose,
  kpis,
  emergencyActive,
  isPredictiveMode,
  predictOffset
}: ExecutiveBriefingModalProps) {
  const [isGenerating, setIsGenerating] = useState(true);
  const [generationStep, setGenerationStep] = useState("Auditing IoT sensor logs...");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  // Animate reasoning loading stages
  useEffect(() => {
    if (!isOpen) return;

    setIsGenerating(true);
    setProgress(0);
    setGenerationStep("Auditing IoT sensor logs...");

    const steps = [
      { text: "Auditing IoT sensor logs...", delay: 400 },
      { text: "Reading CCTV crowd density index...", delay: 800 },
      { text: "Checking security squad rosters...", delay: 1200 },
      { text: "Compiling executive summary report...", delay: 1600 },
      { text: "Finalizing briefing deck...", delay: 2000 }
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setGenerationStep(step.text);
        setProgress(Math.round(((idx + 1) / steps.length) * 100));
        if (idx === steps.length - 1) {
          setTimeout(() => setIsGenerating(false), 300);
        }
      }, step.delay);
    });

  }, [isOpen]);

  if (!isOpen) return null;

  // Resolve telemetry values contextually
  const highestRiskArea = emergencyActive
    ? "Gate B Concourse (spiking crowd density at 91% capacity)"
    : "West Parking Lot (projected shuttle arrival queues)";

  const aiRecommendation = emergencyActive
    ? "Redirect Gate B Queue to Gate C; Dispatch Security Patrol S-3 & Medical M-2."
    : "Maintain baseline shift distribution; drone sweeps in Sector 4 standby.";

  const predictedRisk = emergencyActive
    ? "Secondary walkway friction at Section 114 intersection near medical bay path."
    : "Concourse ingress delays up to 14s near West Gate B check-in during shuttle arrivals.";

  const executiveSummary = emergencyActive
    ? `CRITICAL ALERT SUMMARY: Stadium operations are currently alert-degraded due to a localized crowd surge at Gate B concourse. Action plan deployed: Gate C bypass redirection active, Security Squad S-3 onsite, Medical Squad M-2 handling Section 114 slip-and-falls. Operational focus is returning venue health from ${kpis.venueHealth}% to standard baseline.`
    : `OPERATIONS SUMMARY: All sectors operating at normal baseline parameters. Entrance queue clearing times stable under 8s delays. Security drone sweeps reporting zero perimeter anomalies. Personnel checked-in levels are optimal at ${kpis.activeVolunteers} volunteers.`;

  // Generate plain text report
  const generateTextReport = () => {
    return `================================================
STADIUMVERSE AI // EXECUTIVE BRIEFING REPORT
DATE: ${new Date().toLocaleDateString()}
STATUS: ${emergencyActive ? "ALERT // MITIGATION ACTIVE" : "OPTIMAL // BASELINE"}
================================================

[Live Metrics Summary]
- Crowd Density: ${kpis.crowdDensity}% Capacity
- Venue Health: ${kpis.venueHealth}% Score
- Parking Occupancy: ${kpis.parkingOccupancy}% Occupied
- Security Status: ${kpis.securityStatus}
- Medical Incidents: ${kpis.medicalIncidents} Active
- Active Volunteers: ${kpis.activeVolunteers} Checked In

[Tactical Risks Profile]
- Highest Risk Area: ${highestRiskArea}
- AI COO Recommendation: ${aiRecommendation}
- Predicted Risk (15 Min): ${predictedRisk}

[Executive Summary]
${executiveSummary}

================================================
AI Model: Telemetry Decision Engine v2.1 (XAI Secured)
================================================`;
  };

  // Copy to clipboard
  const handleCopy = () => {
    navigator.clipboard.writeText(generateTextReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download plain-text brief representing PDF
  const handleDownload = () => {
    const text = generateTextReport();
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Executive_Briefing_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
      {/* Click outside to close container */}
      <div className="absolute inset-0" onClick={onClose} />

      <AnimatePresence mode="wait">
        {isGenerating ? (
          /* Thinking Animation Card */
          <motion.div
            key="generating"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative max-w-md w-full glassmorphism rounded-2xl border border-cyan-500/20 p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)] text-center font-mono z-10 text-left"
          >
            <div className="flex flex-col items-center gap-4 py-4 select-none">
              <RefreshCw className="w-10 h-10 text-cyan-400 animate-spin" />
              <div>
                <h4 className="text-white text-sm font-bold uppercase tracking-widest">
                  SYNTHESIZING BRIEFING
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 uppercase font-mono">
                  {generationStep}
                </p>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-white/5 mt-4 relative">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[10px] text-cyan-400 font-black">{progress}%</span>
            </div>
          </motion.div>
        ) : (
          /* Briefing Report Card */
          <motion.div
            key="briefing"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative max-w-2xl w-full glassmorphism rounded-2xl border border-white/10 p-6 shadow-2xl flex flex-col justify-between overflow-y-auto max-h-[90vh] text-left font-mono z-10"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan-600 to-purple-600 opacity-5 blur-2xl pointer-events-none"></div>

            <div>
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <div>
                    <h3 className="font-display font-black text-xs text-white tracking-widest uppercase">
                      AI Executive Briefing
                    </h3>
                    <span className="text-[8px] text-slate-500 tracking-wider">
                      SV_AI_OPERATING_SYSTEM // EXEC_DECK
                    </span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Report Body */}
              <div className="space-y-4 text-[11px] leading-relaxed">
                
                {/* Metric Summary Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Crowd Density</span>
                    <span className="text-white text-xs font-black">{kpis.crowdDensity}%</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Venue Health</span>
                    <span className="text-cyan-400 text-xs font-black">{kpis.venueHealth}%</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Parking Occupancy</span>
                    <span className="text-white text-xs font-black">{kpis.parkingOccupancy}%</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Security Status</span>
                    <span className={`text-xs font-black uppercase ${kpis.securityStatus === "NORMAL" ? "text-emerald-400" : "text-red-400 animate-pulse"}`}>
                      {kpis.securityStatus}
                    </span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Medical Incidents</span>
                    <span className="text-white text-xs font-black">{kpis.medicalIncidents} Active</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                    <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Active Volunteers</span>
                    <span className="text-white text-xs font-black">{kpis.activeVolunteers} Deployed</span>
                  </div>
                </div>

                {/* Tactical Risks Profiler */}
                <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-3">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block mb-0.5">Highest Risk Sector</span>
                    <span className="text-red-400 font-sans font-bold">{highestRiskArea}</span>
                  </div>
                  <div className="border-t border-white/5 pt-2.5">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block mb-0.5">AI Recommended Action</span>
                    <span className="text-slate-300 font-sans font-medium">{aiRecommendation}</span>
                  </div>
                  <div className="border-t border-white/5 pt-2.5">
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-black block mb-0.5">Predicted Risks (Next 15 Minutes)</span>
                    <span className="text-slate-300 font-sans font-medium">{predictedRisk}</span>
                  </div>
                </div>

                {/* Executive Summary Card */}
                <div className="bg-cyan-950/15 border border-cyan-800/10 rounded-xl p-4 space-y-1">
                  <span className="text-[9px] text-cyan-400 uppercase tracking-widest font-black block">Executive Summary</span>
                  <p className="text-slate-300 font-sans leading-relaxed text-xs">
                    {executiveSummary}
                  </p>
                </div>

              </div>
            </div>

            {/* Footer actions */}
            <div className="border-t border-white/10 pt-4 mt-6 flex flex-wrap gap-3 justify-end items-center text-xs">
              <button
                onClick={handleCopy}
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Clipboard className="w-4 h-4" />
                    Copy Briefing
                  </>
                )}
              </button>

              <button
                onClick={handleDownload}
                className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-500 hover:to-cyan-400 text-white rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Briefing
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
