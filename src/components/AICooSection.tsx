"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Cpu, 
  Users, 
  Shield, 
  HeartHandshake, 
  Activity, 
  Sliders,
  AlertCircle,
  CheckCircle,
  ArrowRight
} from "lucide-react";

interface Incident {
  time: string;
  type: "warning" | "success" | "info";
  message: string;
}

export default function AICooSection() {
  const [activeTab, setActiveTab] = useState<"security" | "crowd" | "medical">("security");
  const [incidents, setIncidents] = useState<Incident[]>([
    { time: "14:32:01", type: "info", message: "StadiumVerse AI COO initiated stadium sweep." },
    { time: "14:32:08", type: "success", message: "Ticketing system loads synchronized." }
  ]);
  const [incidentStep, setIncidentStep] = useState(0);

  // Simulated operational loop depending on activeTab
  useEffect(() => {
    setIncidents([
      { time: "00:00:01", type: "info", message: "System sweeping and checking telemetry..." }
    ]);
    setIncidentStep(0);
  }, [activeTab]);

  useEffect(() => {
    const timer = setInterval(() => {
      setIncidentStep((prev) => {
        const next = prev + 1;
        
        let newIncidents: Incident[] = [];
        const timeStr = new Date().toTimeString().split(" ")[0];

        if (activeTab === "security") {
          if (next === 1) {
            newIncidents = [
              { time: timeStr, type: "warning", message: "Anomaly: Unattended package detected in Gate B concourse." }
            ];
          } else if (next === 2) {
            newIncidents = [
              { time: timeStr, type: "info", message: "AI COO dispatches Security Patrol Sector 3. Route optimized." }
            ];
          } else if (next === 3) {
            newIncidents = [
              { time: timeStr, type: "info", message: "Volunteers at Gate B notified to re-direct entry traffic." }
            ];
          } else if (next === 4) {
            newIncidents = [
              { time: timeStr, type: "success", message: "Package resolved. Security reports clear. Re-routing cancelled." }
            ];
          }
        } else if (activeTab === "crowd") {
          if (next === 1) {
            newIncidents = [
              { time: timeStr, type: "warning", message: "Alert: Gate A flow rate exceeding 120 passengers/min. Bottleneck forming." }
            ];
          } else if (next === 2) {
            newIncidents = [
              { time: timeStr, type: "info", message: "AI COO updates Fan Assistant app: Recommended path shifted to Gate D." }
            ];
          } else if (next === 3) {
            newIncidents = [
              { time: timeStr, type: "info", message: "Volunteers mobilized to route 15% of inbound flow to Gate B." }
            ];
          } else if (next === 4) {
            newIncidents = [
              { time: timeStr, type: "success", message: "Gate A flow reduced to 85/min. Operations normal." }
            ];
          }
        } else if (activeTab === "medical") {
          if (next === 1) {
            newIncidents = [
              { time: timeStr, type: "warning", message: "Sensor Trip: Fall detected in Sector 114, Row F." }
            ];
          } else if (next === 2) {
            newIncidents = [
              { time: timeStr, type: "info", message: "AI COO locates closest medical team M-2 (50 meters away)." }
            ];
          } else if (next === 3) {
            newIncidents = [
              { time: timeStr, type: "info", message: "Dispatched M-2. Volunteer V-12 routed to provide immediate aid." }
            ];
          } else if (next === 4) {
            newIncidents = [
              { time: timeStr, type: "success", message: "Medical reports attendee stabilized. Escorted safely to care station." }
            ];
          }
        }

        if (newIncidents.length > 0) {
          setIncidents((current) => [...current, ...newIncidents].slice(-4)); // keep last 4
        }

        // Reset loop after step 4
        if (next >= 4) {
          return 0;
        }
        return next;
      });
    }, 4500);

    return () => clearInterval(timer);
  }, [activeTab]);

  const stakeholders = [
    { name: "Fans", icon: Users, desc: "Receive optimal routes, gate alerts, and instant FAQ assistance.", color: "text-blue-400" },
    { name: "Security Teams", icon: Shield, desc: "Direct GPS dispatches, camera overlays, and threat logs.", color: "text-red-400" },
    { name: "Volunteers", icon: HeartHandshake, desc: "Real-time task queues, section assignments, and live alerts.", color: "text-emerald-400" },
    { name: "Medical Staff", icon: Activity, desc: "Automatic fall alarms, pathfinding, and direct incident tags.", color: "text-cyan-400" },
    { name: "Organizers", icon: Sliders, desc: "Revenue dials, heatmaps, resource analytics, and safety compliance.", color: "text-purple-400" }
  ];

  return (
    <section id="technology" className="py-24 relative bg-[#030014] overflow-hidden border-t border-b border-white/5">
      {/* Background radial glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[100px] -z-10"></div>
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-cyan-600/5 rounded-full blur-[100px] -z-10"></div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* Left Column: Descriptions */}
        <div className="lg:col-span-6 flex flex-col justify-center text-left">
          <div className="inline-block self-start px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-cyan-400 uppercase tracking-widest mb-4">
            Unified Ecosystem
          </div>
          <h2 className="font-display font-bold text-4xl md:text-5xl text-white tracking-tight mb-6">
            One AI System. <br />Every Stakeholder Synced.
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed mb-8">
            Traditionally, stadium control rooms are fragmented. Organizers, security, medics, and volunteers operate on separate radio channels and spreadsheets.
          </p>

          <div className="space-y-4">
            <div className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
              <div className="w-8 h-8 rounded-full bg-cyan-400/10 text-cyan-400 flex items-center justify-center font-bold">1</div>
              <div>
                <h4 className="text-white font-semibold mb-1">Ingests Millions of Points</h4>
                <p className="text-slate-400 text-sm">Aggregates IoT cameras, gates, attendee devices, and weather feeds continuously.</p>
              </div>
            </div>
            <div className="flex gap-4 p-4 rounded-xl bg-white/5 border border-white/5 backdrop-blur-md">
              <div className="w-8 h-8 rounded-full bg-purple-400/10 text-purple-400 flex items-center justify-center font-bold">2</div>
              <div>
                <h4 className="text-white font-semibold mb-1">Autonomous Coordination</h4>
                <p className="text-slate-400 text-sm">Coordinates responders, security, and fans without manual control room dispatch delays.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Visual Dashboard Simulator */}
        <div className="lg:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-xl glassmorphism rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative">
            
            {/* Window bar */}
            <div className="bg-slate-950/80 px-6 py-4 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500"></span>
                <span className="w-3 h-3 rounded-full bg-yellow-500"></span>
                <span className="w-3 h-3 rounded-full bg-green-500"></span>
                <span className="text-xs text-slate-500 font-mono ml-2">STAD_AI_COO_SIMULATOR.exe</span>
              </div>
              <div className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-[10px] text-cyan-400 font-mono uppercase tracking-wider animate-pulse">
                SIM LIVE
              </div>
            </div>

            {/* Tab Selection */}
            <div className="grid grid-cols-3 bg-slate-950/50 border-b border-white/5 text-center text-xs font-semibold">
              <button 
                onClick={() => setActiveTab("security")}
                className={`py-3 transition-colors ${activeTab === "security" ? "text-cyan-400 border-b-2 border-cyan-400 bg-white/[0.02]" : "text-slate-400 hover:text-white"}`}
              >
                Security Drill
              </button>
              <button 
                onClick={() => setActiveTab("crowd")}
                className={`py-3 transition-colors ${activeTab === "crowd" ? "text-cyan-400 border-b-2 border-cyan-400 bg-white/[0.02]" : "text-slate-400 hover:text-white"}`}
              >
                Crowd Bottleneck
              </button>
              <button 
                onClick={() => setActiveTab("medical")}
                className={`py-3 transition-colors ${activeTab === "medical" ? "text-cyan-400 border-b-2 border-cyan-400 bg-white/[0.02]" : "text-slate-400 hover:text-white"}`}
              >
                Medical Alert
              </button>
            </div>

            {/* Simulation Interface */}
            <div className="p-6">
              
              {/* Central Graph & Satellites Simulation */}
              <div className="relative h-48 w-full flex items-center justify-center bg-slate-950/40 rounded-xl border border-white/5 mb-6 overflow-hidden">
                <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>

                {/* Central brain node */}
                <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-400 to-purple-600 p-[1px] shadow-[0_0_35px_rgba(6,182,212,0.3)] animate-float">
                  <div className="w-full h-full bg-[#030014] rounded-full flex items-center justify-center">
                    <Cpu className="w-7 h-7 text-cyan-400 animate-pulse" />
                  </div>
                </div>

                {/* Satellite Nodes layout in a circle */}
                <div className="absolute inset-0 flex items-center justify-center">
                  
                  {/* Satellites */}
                  {/* Node 1: Fans */}
                  <div className="absolute -translate-y-16 -translate-x-24 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400 flex items-center justify-center shadow-lg">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold font-display">Fans</span>
                  </div>

                  {/* Node 2: Security */}
                  <div className="absolute -translate-y-16 translate-x-24 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shadow-lg">
                      <Shield className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold font-display">Security</span>
                  </div>

                  {/* Node 3: Volunteers */}
                  <div className="absolute translate-y-16 -translate-x-24 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg">
                      <HeartHandshake className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold font-display">Volunteers</span>
                  </div>

                  {/* Node 4: Medical */}
                  <div className="absolute translate-y-16 translate-x-24 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center shadow-lg">
                      <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold font-display">Medics</span>
                  </div>

                  {/* Node 5: Organizers */}
                  <div className="absolute -translate-y-20 flex flex-col items-center gap-1">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center shadow-lg">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <span className="text-[9px] text-slate-400 font-semibold font-display">Organizers</span>
                  </div>
                </div>

                {/* Simulated Laser lines / dispatches using SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ transform: "none" }}>
                  {/* Lines from center to satellites */}
                  <line x1="50%" y1="50%" x2="29%" y2="22%" stroke="rgba(6,182,212,0.2)" strokeWidth="1.5" />
                  <line x1="50%" y1="50%" x2="71%" y2="22%" stroke="rgba(6,182,212,0.2)" strokeWidth="1.5" />
                  <line x1="50%" y1="50%" x2="29%" y2="78%" stroke="rgba(6,182,212,0.2)" strokeWidth="1.5" />
                  <line x1="50%" y1="50%" x2="71%" y2="78%" stroke="rgba(6,182,212,0.2)" strokeWidth="1.5" />
                  <line x1="50%" y1="50%" x2="50%" y2="12%" stroke="rgba(6,182,212,0.2)" strokeWidth="1.5" />

                  {/* Interactive traveling dots during dispatches */}
                  {incidentStep > 0 && (
                    <>
                      {activeTab === "security" && (
                        <>
                          <circle r="4" fill="#a855f7" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 285 45 L 140 100" />
                          </circle>
                          <circle r="4" fill="#ef4444" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2s" repeatCount="indefinite" path="M 285 45 L 420 100" />
                          </circle>
                        </>
                      )}
                      {activeTab === "crowd" && (
                        <>
                          <circle r="4" fill="#3b82f6" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 285 100 L 140 45" />
                          </circle>
                          <circle r="4" fill="#10b981" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2s" repeatCount="indefinite" path="M 285 100 L 140 155" />
                          </circle>
                        </>
                      )}
                      {activeTab === "medical" && (
                        <>
                          <circle r="4" fill="#06b6d4" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2s" repeatCount="indefinite" path="M 285 100 L 420 155" />
                          </circle>
                          <circle r="4" fill="#10b981" className="animate-[ping_1.5s_infinite]">
                            <animateMotion dur="2.5s" repeatCount="indefinite" path="M 285 100 L 140 155" />
                          </circle>
                        </>
                      )}
                    </>
                  )}
                </svg>
              </div>

              {/* Live Incident Log Terminal */}
              <div className="bg-slate-950 border border-white/5 rounded-xl p-4 font-mono text-xs flex flex-col gap-2 min-h-36">
                <div className="flex items-center justify-between text-slate-500 border-b border-white/5 pb-2 mb-1">
                  <span>LIVE CONSOLE STREAM</span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                    ACTIVE FEED
                  </span>
                </div>
                
                <div className="flex flex-col gap-2">
                  <AnimatePresence>
                    {incidents.map((incident, index) => (
                      <motion.div
                        key={incident.time + index}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="flex items-start gap-2.5"
                      >
                        <span className="text-cyan-400/70 font-semibold">{incident.time}</span>
                        <span className="text-slate-600 font-bold">[COO]</span>
                        
                        <span className="flex-1 text-slate-300 flex items-center gap-1.5">
                          {incident.type === "warning" && (
                            <AlertCircle className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                          )}
                          {incident.type === "success" && (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          )}
                          <span className={`${incident.type === "warning" ? "text-yellow-400 font-bold" : incident.type === "success" ? "text-emerald-300" : "text-slate-300"}`}>
                            {incident.message}
                          </span>
                        </span>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
