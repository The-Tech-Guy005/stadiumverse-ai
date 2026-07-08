"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sliders, 
  ArrowLeft, 
  Users, 
  Shield, 
  Activity, 
  Car, 
  HeartHandshake, 
  AlertTriangle, 
  BrainCircuit, 
  X, 
  CheckCircle,
  HelpCircle,
  RefreshCw,
  Clock,
  Terminal
} from "lucide-react";
import Link from "next/link";

interface TimelineEvent {
  time: string;
  type: "info" | "warning" | "error" | "success";
  badge: string;
  message: string;
}

interface Recommendation {
  title: string;
  confidence: number;
  reasoning: string;
  icon: typeof BrainCircuit;
  color: string;
}

export default function OrganizerDashboard() {
  const [isBooting, setIsBooting] = useState(true);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [currentTime, setCurrentTime] = useState("");

  // Live time indicator
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTime(date.toTimeString().split(" ")[0]);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 1.5s Boot timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBooting(false);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // KPIs State
  const [kpis, setKpis] = useState({
    crowdDensity: 72,
    securityStatus: "NORMAL",
    medicalIncidents: 0,
    parkingOccupancy: 84,
    activeVolunteers: 142
  });

  // Timeline events
  const [timeline, setTimeline] = useState<TimelineEvent[]>([
    { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
    { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
    { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
    { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
  ]);

  const recommendations: Recommendation[] = [
    {
      title: "Redirect Gate B Queue to Gate C",
      confidence: 94,
      reasoning: "CCTV analysis reports ticket-scanner validation slowdown at Gate B. Re-routing 30% of approaching queues to Gate C avoids a predicted 18-minute queue bottleneck.",
      icon: BrainCircuit,
      color: "text-cyan-400"
    },
    {
      title: "Deploy Medical Unit M-3 to Section 108",
      confidence: 87,
      reasoning: "Predictive thermal index points to local temperature rise and high packing density in Section 108. Deploying unit M-3 proactively mitigates dehydration anomalies.",
      icon: BrainCircuit,
      color: "text-purple-400"
    },
    {
      title: "Activate Standby Volunteer Roster R-2",
      confidence: 91,
      reasoning: "Concurrent surge in traffic detected in East Parking Lot and Gate A. Deploying 8 reserve volunteers prevents check-in queues from exceeding 12 seconds.",
      icon: BrainCircuit,
      color: "text-emerald-400"
    }
  ];

  // Trigger simulated emergency
  const handleSimulateEmergency = () => {
    setIsAnalyzing(true);

    setTimeout(() => {
      setIsAnalyzing(false);
      setEmergencyActive(true);
      setShowSummary(true);

      // Animate KPIs to emergency values
      setKpis({
        crowdDensity: 91,
        securityStatus: "CRITICAL ALERT",
        medicalIncidents: 2,
        parkingOccupancy: 88,
        activeVolunteers: 150
      });

      // Inject new events in timeline
      const timeStr = new Date().toTimeString().split(" ")[0];
      setTimeline((current) => [
        {
          time: timeStr,
          type: "error",
          badge: "EMERGENCY Triggered",
          message: "Sensor anomaly: Gate B concourse congestion spike at 91% capacity."
        },
        {
          time: timeStr,
          type: "warning",
          badge: "MEDIC Dispatch",
          message: "AI COO dispatches medical unit M-2 to Gate B. Slip & fall incident registered."
        },
        {
          time: timeStr,
          type: "info",
          badge: "RE-ROUTING Roster",
          message: "Autonomous bypass active: Redirecting approaching Gate B crowds to Gate C."
        },
        {
          time: timeStr,
          type: "success",
          badge: "AI Action Safe",
          message: "Emergency response deployed. All standby volunteers initialized."
        },
        ...current
      ]);
    }, 3000);
  };

  const handleResetSimulator = () => {
    setEmergencyActive(false);
    setShowSummary(false);
    setKpis({
      crowdDensity: 72,
      securityStatus: "NORMAL",
      medicalIncidents: 0,
      parkingOccupancy: 84,
      activeVolunteers: 142
    });
    setTimeline([
      { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
      { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
      { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
      { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
    ]);
  };

  return (
    <div className="relative min-h-screen bg-[#030014]">
      {/* Pre-rendered Dashboard Content */}
      <motion.div 
        initial={{ opacity: 1 }}
        className="min-h-screen text-slate-100 flex flex-col justify-between relative overflow-hidden bg-grid-pattern py-8 px-6 md:px-12"
      >
        {/* Background decoration */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[130px] -z-10 animate-pulse-slow"></div>
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] bg-cyan-600/5 rounded-full blur-[130px] -z-10 animate-pulse-slow" style={{ animationDelay: "2s" }}></div>

        {/* Top Header */}
        <header className="max-w-7xl mx-auto w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/5 pb-6 mb-10 z-10">
          <div className="flex flex-col gap-2">
            <Link 
              href="/demo" 
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors font-medium group mb-1"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              Back to Simulator Entry
            </Link>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gradient-to-tr from-purple-600 to-cyan-400 p-[1px] flex items-center justify-center">
                <div className="bg-[#030014] rounded-lg p-1.5 flex items-center justify-center">
                  <Sliders className="w-5 h-5 text-cyan-400" />
                </div>
              </div>
              <div>
                <h1 className="font-display font-black text-2xl tracking-wider text-white">
                  Mission Control
                </h1>
                <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">
                  STADIUMVERSE AI // MAIN OPERATING ROOM
                </p>
              </div>
            </div>
          </div>

          {/* Status indicators */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-mono">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{currentTime || "15:46:18"}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>LATENCY: 12ms</span>
            </div>
            {emergencyActive && (
              <button 
                onClick={handleResetSimulator}
                className="px-4 py-1.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white rounded-lg flex items-center gap-1.5 transition-all font-semibold"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Dashboard
              </button>
            )}
          </div>
        </header>

        {/* Main Grid: 3-column Layout */}
        <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow z-10">
          
          {/* Left Column: KPI metrics (Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-6">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                Telemetry & KPIs
              </h3>

              {/* KPI 1: Crowd Density */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Users className="w-4 h-4 text-cyan-400" />
                    Crowd Density
                  </span>
                  <motion.span 
                    key={kpis.crowdDensity}
                    initial={{ scale: 1.2, color: "#22c55e" }}
                    animate={{ scale: 1, color: kpis.crowdDensity > 85 ? "#ef4444" : "#22c55e" }}
                    className="font-mono font-bold"
                  >
                    {kpis.crowdDensity}%
                  </motion.span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full bg-gradient-to-r ${kpis.crowdDensity > 85 ? "from-red-500 to-rose-600" : "from-cyan-500 to-blue-500"}`}
                    initial={{ width: "72%" }}
                    animate={{ width: `${kpis.crowdDensity}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

              {/* KPI 2: Security Status */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Shield className="w-4 h-4 text-purple-400" />
                  Security Status
                </span>
                <motion.span 
                  key={kpis.securityStatus}
                  initial={{ y: -5, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md border ${
                    kpis.securityStatus === "NORMAL" 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : "bg-red-500/10 border-red-500/20 text-red-400 animate-pulse"
                  }`}
                >
                  {kpis.securityStatus}
                </motion.span>
              </div>

              {/* KPI 3: Medical Incidents */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Medical Incidents
                </span>
                <motion.span 
                  key={kpis.medicalIncidents}
                  initial={{ scale: 1.3 }}
                  animate={{ scale: 1 }}
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md border ${
                    kpis.medicalIncidents === 0 
                      ? "bg-slate-900 border-white/5 text-slate-400" 
                      : "bg-red-500/10 border-red-500/20 text-red-400 animate-bounce"
                  }`}
                >
                  {kpis.medicalIncidents} ACTIVE
                </motion.span>
              </div>

              {/* KPI 4: Parking Occupancy */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Car className="w-4 h-4 text-purple-400" />
                    Parking Occupancy
                  </span>
                  <span className="font-mono font-bold text-slate-300">{kpis.parkingOccupancy}%</span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                    initial={{ width: "84%" }}
                    animate={{ width: `${kpis.parkingOccupancy}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

              {/* KPI 5: Active Volunteers */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-white/5 border border-white/5">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                  <HeartHandshake className="w-4 h-4 text-emerald-400" />
                  Active Volunteers
                </span>
                <motion.span 
                  key={kpis.activeVolunteers}
                  className="font-mono text-xs font-bold text-white"
                >
                  {kpis.activeVolunteers} / 150
                </motion.span>
              </div>

            </div>
          </div>

          {/* Center Column: Operations Timeline (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-6 h-full min-h-[400px]">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3 flex items-center justify-between">
                AI Operations Timeline
                <span className="text-[10px] text-cyan-400 font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 animate-pulse">
                  LIVE STREAMING
                </span>
              </h3>

              <div className="flex flex-col gap-4 overflow-y-auto max-h-[350px] pr-2 scrollbar">
                <AnimatePresence initial={false}>
                  {timeline.map((event, idx) => (
                    <motion.div
                      key={event.time + idx}
                      initial={{ opacity: 0, x: -20, height: 0 }}
                      animate={{ opacity: 1, x: 0, height: "auto" }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="relative flex items-start gap-4 pb-2 border-l border-white/5 pl-4 ml-2"
                    >
                      {/* Bullet node */}
                      <div className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border border-[#030014] ${
                        event.type === "error" 
                          ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]" 
                          : event.type === "warning" 
                          ? "bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.8)]"
                          : event.type === "success"
                          ? "bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]"
                          : "bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]"
                      }`} />

                      <div className="flex flex-col gap-1.5 text-left w-full">
                        <div className="flex items-center justify-between gap-4">
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                            event.type === "error"
                              ? "bg-red-500/10 text-red-400 border border-red-500/20"
                              : event.type === "warning"
                              ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                              : event.type === "success"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                          }`}>
                            {event.badge}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">{event.time}</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {event.message}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: AI Recommendations (Span 3) */}
          <div className="lg:col-span-3 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                AI Recommendations
              </h3>

              <div className="flex flex-col gap-4">
                {recommendations.map((rec, index) => {
                  const RecIcon = rec.icon;
                  return (
                    <div 
                      key={index}
                      className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col gap-3 text-left relative hover:border-cyan-400/30 transition-all duration-300 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs text-slate-300 font-bold group-hover:text-cyan-300 transition-colors">
                          {rec.title}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-cyan-400 bg-cyan-950 border border-cyan-800 px-1.5 py-0.5 rounded">
                          {rec.confidence}%
                        </span>
                      </div>
                      
                      <button
                        onClick={() => setSelectedRec(rec)}
                        className="text-[10px] font-semibold text-slate-400 hover:text-cyan-400 transition-colors inline-flex items-center gap-1 cursor-pointer self-start"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        Explain Why
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

        </main>

        {/* Bottom Simulate Emergency Button Area */}
        <div className="max-w-7xl mx-auto w-full mt-10 mb-6 flex flex-col items-center justify-center z-10">
          <button
            onClick={handleSimulateEmergency}
            disabled={isAnalyzing || emergencyActive}
            className={`w-full max-w-lg py-5 px-8 text-center text-sm font-semibold rounded-xl tracking-wider uppercase border border-red-500/20 transition-all duration-500 cursor-pointer ${
              emergencyActive
                ? "bg-red-950/20 text-red-500/50 cursor-not-allowed border-red-950/10 shadow-none"
                : isAnalyzing
                ? "bg-slate-900 text-yellow-400 cursor-wait shadow-none border-yellow-500/20"
                : "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-[0_0_30px_rgba(239,68,68,0.25)] hover:shadow-[0_0_40px_rgba(244,63,94,0.4)] hover:scale-[1.02] active:scale-[0.98]"
            }`}
          >
            {isAnalyzing 
              ? "AI Operations Analysing Sensor Feeds..." 
              : emergencyActive 
              ? "🚨 Simulated Emergency In Progress" 
              : "🚨 Simulate Emergency Incident"}
          </button>
        </div>

        {/* AI Reasoning Explain Modal */}
        <AnimatePresence>
          {selectedRec && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: "spring", stiffness: 100, damping: 15 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-white/10 p-6 relative shadow-2xl text-left"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-cyan-400" />
                    <h4 className="font-display font-bold text-white text-base">
                      AI Reasoning Analysis
                    </h4>
                  </div>
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block mb-1">RECOMMENDED ACTION</span>
                    <p className="text-white font-bold text-sm leading-relaxed">{selectedRec.title}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block mb-1">DECISION LOGIC & telemetry EXPLANATION</span>
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
                      {selectedRec.reasoning}
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-cyan-950/20 border border-cyan-800/20 flex items-center gap-2.5 text-xs text-cyan-300">
                    <CheckCircle className="w-4 h-4 shrink-0 text-cyan-400" />
                    <span>Recommended with confidence index of {selectedRec.confidence}%.</span>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button 
                    onClick={() => setSelectedRec(null)}
                    className="px-4 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Acknowledge Recommendation
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* AI Analyzing Overlay Scanner */}
        <AnimatePresence>
          {isAnalyzing && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-xs w-full glassmorphism rounded-2xl border border-cyan-500/20 p-8 text-center flex flex-col items-center justify-center gap-4 relative shadow-[0_0_50px_rgba(6,182,212,0.15)]"
              >
                <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-red-500/30 flex items-center justify-center animate-spin-slow">
                  <BrainCircuit className="w-8 h-8 text-red-500" />
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <h4 className="font-display font-black text-white text-sm uppercase tracking-widest text-red-400 animate-pulse">
                    ALERT IN PROGRESS
                  </h4>
                  <p className="text-slate-400 text-xs font-mono">
                    Running crowd flow simulation...
                  </p>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Successful Emergency Response Summary Card */}
        <AnimatePresence>
          {showSummary && (
            <motion.div
              initial={{ opacity: 0, x: 100, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="fixed bottom-24 right-6 md:right-12 max-w-md w-full glassmorphism rounded-2xl border border-red-500/30 p-6 text-left shadow-2xl z-40"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-600 to-rose-600 opacity-5 blur-xl"></div>

              <div className="flex items-center justify-between border-b border-red-500/20 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 animate-bounce" />
                  <h4 className="font-display font-bold text-white text-base">
                    AI Emergency Mitigation Complete
                  </h4>
                </div>
                <button 
                  onClick={() => setShowSummary(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                    <span className="text-[10px] text-slate-500 block uppercase font-semibold">Response Speed</span>
                    <span className="text-white font-mono text-base font-bold text-cyan-400">12.4 Seconds</span>
                  </div>
                  <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                    <span className="text-[10px] text-slate-500 block uppercase font-semibold">Redirection Index</span>
                    <span className="text-white font-mono text-base font-bold text-purple-400">2,400 Attendees</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block">MITIGATION ANALYSIS SUMMARY</span>
                  <p className="text-slate-300 leading-relaxed text-xs">
                    The AI Chief Operating Officer detected an anomaly at Gate B concourse. By routing 2,400 inbound attendees to the underutilized Gate C, dispatching Medical Squad M-2 to Sec 114, and initializing 8 standby safety supervisors, a structural crowd crushing event was averted autonomously.
                  </p>
                </div>

                <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl text-red-400 flex items-center gap-2.5 text-xs">
                  <CheckCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>Security status escalated to Critical Alert. Stabilization projected in 8 minutes.</span>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button 
                  onClick={() => setShowSummary(false)}
                  className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white rounded-xl text-xs font-semibold transition-colors shadow-lg cursor-pointer"
                >
                  Acknowledge Mitigation Report
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer copyright */}
        <footer className="max-w-7xl mx-auto w-full text-center text-xs text-slate-600 border-t border-white/5 pt-6 mt-12 z-10">
          <span>© {new Date().getFullYear()} StadiumVerse AI. Simulated Mission Control console.</span>
        </footer>
      </motion.div>

      {/* Fullscreen Loading Overlay overlaying the pre-rendered Dashboard */}
      <AnimatePresence>
        {isBooting && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="fixed inset-0 bg-[#02000d] z-50 flex flex-col items-center justify-center p-6 select-none pointer-events-auto"
          >
            {/* Scanline overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(6,182,212,0.03)_50%,rgba(0,0,0,0.15)_50%)] bg-[length:100%_4px] pointer-events-none"></div>
            
            {/* Background glow spot */}
            <div className="absolute w-[400px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

            <style>{`
              @keyframes loader-progress {
                from { width: 0%; }
                to { width: 100%; }
              }
            `}</style>

            <div className="max-w-md w-full glassmorphism rounded-xl border border-cyan-500/20 p-6 relative overflow-hidden shadow-[0_0_50px_rgba(6,182,212,0.1)] text-left">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4 mb-8">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
                  <span className="font-semibold tracking-wider uppercase text-[10px] text-cyan-400">SV_AI_OPERATING_SYSTEM</span>
                </div>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></div>
              </div>

              {/* Status */}
              <div className="flex flex-col gap-2 mb-6 text-center">
                <span className="text-sm font-semibold tracking-wide text-cyan-300">
                  Initializing StadiumVerse AI
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Loading Mission Control Telemetry...
                </span>
              </div>

              {/* Progress bar */}
              <div className="flex flex-col gap-2">
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden p-[1px] border border-cyan-500/10">
                  <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full animate-[loader-progress_1.5s_linear_forwards]" />
                </div>
                <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono tracking-widest mt-1">
                  <span>SYS_INIT</span>
                  <span>1.5s SECURE_BOOT</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
