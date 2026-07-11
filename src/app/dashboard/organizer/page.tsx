"use client";

import { useState, useEffect, useRef } from "react";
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
  Terminal,
  MapPin,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Bot,
  MessageSquare,
  Send,
  FileText
} from "lucide-react";
import Link from "next/link";
import DigitalTwinStadium from "@/components/DigitalTwinStadium";
import TelemetryInspector from "@/components/TelemetryInspector";
import AutonomousMissionPlanner from "@/components/AutonomousMissionPlanner";
import RecommendationExplainer from "@/components/RecommendationExplainer";
import ExecutiveBriefingModal from "@/components/ExecutiveBriefingModal";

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
  expectedImpact: string;
  riskLevel: "LOW" | "MODERATE" | "HIGH" | "CRITICAL";
  recoveryTime: string;
}

export default function OrganizerDashboard() {
  const [isBooting, setIsBooting] = useState(true);
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [selectedRec, setSelectedRec] = useState<Recommendation | null>(null);
  const [currentTime, setCurrentTime] = useState("");
  const [simStage, setSimStage] = useState<"idle" | "stage1" | "stage2" | "stage3" | "stage4" | "stage5" | "stage6" | "stage2_3_4">("idle");
  const [activeActions, setActiveActions] = useState<{ id: string; label: string; status: "pending" | "dispatching" | "active" | "completed" }[]>([]);
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayProgress, setReplayProgress] = useState(0);
  const [replayPaused, setReplayPaused] = useState(false);
  const [isPredictiveMode, setIsPredictiveMode] = useState(false);
  const [predictOffset, setPredictOffset] = useState(0);
  const [predictPaused, setPredictPaused] = useState(false);
  const [liveKpiBackup, setLiveKpiBackup] = useState<any>(null);
  const [liveTimelineBackup, setLiveTimelineBackup] = useState<TimelineEvent[]>([]);
  const [isCoPilotOpen, setIsCoPilotOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isChatAnalyzing, setIsChatAnalyzing] = useState(false);
  const [lastTopic, setLastTopic] = useState<string | null>(null);
  const [isBriefingOpen, setIsBriefingOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<"organizer" | "security" | "medical" | "transport" | "executive">("organizer");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const roleParam = params.get("role");
      if (roleParam === "security" || roleParam === "medical" || roleParam === "transport" || roleParam === "executive") {
        setActiveRole(roleParam as any);
      } else {
        setActiveRole("organizer");
      }
    }
  }, []);
  const [coPilotMessages, setCoPilotMessages] = useState<Array<{
    id: string;
    sender: "user" | "ai";
    text: string;
    isAnalyzing?: boolean;
    thinkingSteps?: string[];
    progress?: number;
  }>>([
    {
      id: "welcome",
      sender: "ai",
      text: "Greetings. I am the StadiumVerse AI Chief Operating Officer. I monitor all real-time telemetry, crowd density feeds, bypass controls, and prediction metrics. How can I assist you with stadium operations today?"
    }
  ]);
  const [simSeconds, setSimSeconds] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simStartTime, setSimStartTime] = useState<string>("");

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat container to the bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [coPilotMessages, isChatAnalyzing, isCoPilotOpen]);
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

  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);
  const [selectedEntityType, setSelectedEntityType] = useState<"gate" | "station" | "general" | null>(null);

  // Replay Control Handlers
  const handleStartReplay = () => {
    setIsSimulating(false);
    setIsReplaying(true);
    setSimSeconds(0);
    setReplayProgress(0);
    setReplayPaused(false);
    setSimStage("stage1");
    setSimStartTime(new Date().toTimeString().split(" ")[0]);
    setEmergencyActive(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  const handleRestartReplay = () => {
    setSimSeconds(0);
    setReplayProgress(0);
    setReplayPaused(false);
    setSimStage("stage1");
    setSimStartTime(new Date().toTimeString().split(" ")[0]);
    setEmergencyActive(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  const handleExitReplay = () => {
    setIsReplaying(false);
    setSimStage("idle");
    handleResetSimulator();
  };

  // Predictive Timeline mock events mapping to simulated minutes offset (+0 to +10)
  const getPredictiveData = (offset: number) => {
    const baseTime = new Date();
    const formatTime = (minutesAdded: number) => {
      const d = new Date(baseTime.getTime() + minutesAdded * 60000);
      return d.toTimeString().split(" ")[0];
    };

    if (offset < 2) {
      return {
        kpis: { crowdDensity: 72, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: 98 },
        timeline: [
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 2 && offset < 4) {
      return {
        kpis: { crowdDensity: 78, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 86, activeVolunteers: 142, venueHealth: 96 },
        timeline: [
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 4 && offset < 6) {
      return {
        kpis: { crowdDensity: 82, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 94, activeVolunteers: 142, venueHealth: 92 },
        timeline: [
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 6 && offset < 8) {
      return {
        kpis: { crowdDensity: 85, securityStatus: "NORMAL", medicalIncidents: 1, parkingOccupancy: 94, activeVolunteers: 142, venueHealth: 85 },
        timeline: [
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else if (offset >= 8 && offset < 10) {
      return {
        kpis: { crowdDensity: 80, securityStatus: "NORMAL", medicalIncidents: 1, parkingOccupancy: 91, activeVolunteers: 150, venueHealth: 89 },
        timeline: [
          { time: formatTime(8), type: "success" as const, badge: "T+8M ROSTER", message: "AI dispatch of 8 reserve volunteers to Gate A check-in complete. Scan delay drops to 8s." },
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    } else {
      return {
        kpis: { crowdDensity: 71, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: 96 },
        timeline: [
          { time: formatTime(10), type: "success" as const, badge: "T+10M STABLE", message: "Stadium operations fully stabilized. Projected bottlenecks successfully mitigated." },
          { time: formatTime(8), type: "success" as const, badge: "T+8M ROSTER", message: "AI dispatch of 8 reserve volunteers to Gate A check-in complete. Scan delay drops to 8s." },
          { time: formatTime(6), type: "warning" as const, badge: "T+6M THERMAL", message: "Section 106 heat index warning. Localized dehydration anomalies flagged; dispatching Squad M-3." },
          { time: formatTime(4), type: "error" as const, badge: "T+4M PARKING", message: "West Parking Lot bottleneck predicted. Automated smart signage redirecting cars to East Lot." },
          { time: formatTime(2), type: "warning" as const, badge: "T+2M SURGE", message: "Fan bus shuttle arriving at Gate A. Local density projected to rise by 12%." },
          { time: formatTime(0), type: "info" as const, badge: "LIVE INFLOW", message: "Simulation initialized at baseline state. Gates monitoring incoming traffic." }
        ]
      };
    }
  };

  // Re-run simulation effect when offset changes
  useEffect(() => {
    if (!isPredictiveMode) return;
    const data = getPredictiveData(predictOffset);
    setKpis(data.kpis);
    setTimeline(data.timeline);
  }, [predictOffset, isPredictiveMode]);

  // Predictive interval progression loop
  useEffect(() => {
    if (!isPredictiveMode || predictPaused) return;

    const interval = setInterval(() => {
      setPredictOffset((prev) => {
        if (prev >= 10) {
          clearInterval(interval);
          setPredictPaused(true);
          return 10;
        }
        return prev + 1;
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isPredictiveMode, predictPaused]);

  const handleStartPredictive = () => {
    if (!isPredictiveMode) {
      setLiveKpiBackup(kpis);
      setLiveTimelineBackup(timeline);
    }
    setIsReplaying(false);
    setEmergencyActive(false);
    setSimStage("idle");
    setSelectedEntity(null);
    setSelectedEntityType(null);

    setIsPredictiveMode(true);
    setPredictOffset(0);
    setPredictPaused(false);
  };

  const handleResetPredictive = () => {
    setIsPredictiveMode(false);
    setPredictOffset(0);
    setPredictPaused(false);
    if (liveKpiBackup) {
      setKpis(liveKpiBackup);
    }
    if (liveTimelineBackup.length > 0) {
      setTimeline(liveTimelineBackup);
    }
  };



  // KPIs State
  const [kpis, setKpis] = useState({
    crowdDensity: 72,
    securityStatus: "NORMAL",
    medicalIncidents: 0,
    parkingOccupancy: 84,
    activeVolunteers: 142,
    venueHealth: 98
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
      color: "text-cyan-400",
      expectedImpact: "Reduces queue wait times by 75% at Gate B; balances concourse inflows.",
      riskLevel: "MODERATE",
      recoveryTime: "4.5 Minutes"
    },
    {
      title: "Deploy Medical Unit M-3 to Section 108",
      confidence: 87,
      reasoning: "Predictive thermal index points to local temperature rise and high packing density in Section 108. Deploying unit M-3 proactively mitigates dehydration anomalies.",
      icon: BrainCircuit,
      color: "text-purple-400",
      expectedImpact: "Limits projected heat exhaustion incidents; stabilizes overall field vitals index.",
      riskLevel: "LOW",
      recoveryTime: "2.0 Minutes"
    },
    {
      title: "Activate Standby Volunteer Roster R-2",
      confidence: 91,
      reasoning: "Concurrent surge in traffic detected in East Parking Lot and Gate A. Deploying 8 reserve volunteers prevents check-in queues from exceeding 12 seconds.",
      icon: BrainCircuit,
      color: "text-emerald-400",
      expectedImpact: "Increases check-in speed to 98% scan clearance; clears approach walkways.",
      riskLevel: "LOW",
      recoveryTime: "3.0 Minutes"
    }
  ];

  // Trigger simulated emergency
  const handleSimulateEmergency = () => {
    handleStartSimulation();
  };

  const handleStartSimulation = () => {
    setIsSimulating(true);
    setSimSeconds(0);
    setSimStage("stage1");
    setEmergencyActive(false);
    setShowSummary(false);
    setIsReplaying(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
  };

  // ONE Central Simulation / Replay Controller Timer
  useEffect(() => {
    if (!isSimulating && !isReplaying) return;
    if (isReplaying && replayPaused) return;

    const intervalTime = isReplaying ? 200 : 1000;

    const interval = setInterval(() => {
      setSimSeconds((prev) => {
        const next = prev + 1;

        if (isReplaying) {
          setReplayProgress(Math.min(100, Math.round((next / 45) * 100)));
        }

        if (next >= 45) {
          clearInterval(interval);
          if (isReplaying) {
            setIsReplaying(false);
            setSimStage("idle");
            handleResetSimulator();
          } else {
            setSimStage("stage6");
            setIsSimulating(false);
          }
          return 45;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(interval);
  }, [isSimulating, isReplaying, replayPaused]);

  // Map 45-second Simulation stages to gradual KPIs, dispatches, and timeline events
  useEffect(() => {
    if (!isSimulating && !isReplaying) return;

    // 1. Stage calculation
    if (simSeconds < 5) {
      setSimStage("stage1");
      setEmergencyActive(false);
    } else if (simSeconds >= 5 && simSeconds < 12) {
      setSimStage("stage2");
      setEmergencyActive(true);
    } else if (simSeconds >= 12 && simSeconds < 22) {
      setSimStage("stage3");
      setEmergencyActive(true);
    } else if (simSeconds >= 22 && simSeconds < 35) {
      setSimStage("stage4");
      setEmergencyActive(true);
    } else {
      setSimStage("stage5");
      setEmergencyActive(true);
    }

    // 2. Coordinated KPIs mapping
    const getSimulatedKpis = (seconds: number) => {
      if (seconds < 5) {
        return { crowdDensity: 72, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: 98 };
      } else if (seconds >= 5 && seconds < 12) {
        const vHealth = Math.round(98 - (seconds - 5) * (18 / 7));
        return { crowdDensity: 94, securityStatus: "NORMAL", medicalIncidents: 0, parkingOccupancy: 84, activeVolunteers: 142, venueHealth: vHealth };
      } else if (seconds >= 12 && seconds < 22) {
        const vHealth = Math.round(80 - (seconds - 12) * (38 / 10));
        return { crowdDensity: 94, securityStatus: "CRITICAL ALERT", medicalIncidents: 2, parkingOccupancy: 86, activeVolunteers: 142, venueHealth: vHealth };
      } else if (seconds >= 22 && seconds < 35) {
        const cDensity = Math.round(94 - (seconds - 22) * (12 / 13));
        const vHealth = Math.round(42 + (seconds - 22) * (33 / 13));
        return { crowdDensity: cDensity, securityStatus: "CRITICAL ALERT", medicalIncidents: 2, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: vHealth };
      } else {
        const cDensity = Math.round(82 - (seconds - 35) * (11 / 10));
        const vHealth = Math.round(75 + (seconds - 35) * (19 / 10));
        return { crowdDensity: cDensity, securityStatus: "STABILIZED", medicalIncidents: 0, parkingOccupancy: 88, activeVolunteers: 150, venueHealth: vHealth };
      }
    };

    // 3. Automated Response Checklist (single-state transition progression)
    const getSimulatedActions = (seconds: number) => {
      const getSecStatus = () => {
        if (seconds < 12) return "pending" as const;
        if (seconds < 22) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getMedStatus = () => {
        if (seconds < 16) return "pending" as const;
        if (seconds < 28) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getGateStatus = () => {
        if (seconds < 22) return "pending" as const;
        if (seconds < 28) return "dispatching" as const;
        if (seconds < 35) return "active" as const;
        return "completed" as const;
      };
      const getVolStatus = () => {
        if (seconds < 28) return "pending" as const;
        if (seconds < 35) return "dispatching" as const;
        return "completed" as const;
      };

      return [
        { id: "sec", label: "Dispatch Security Patrol S-3", status: getSecStatus() },
        { id: "med", label: "Dispatch Medical Unit M-2", status: getMedStatus() },
        { id: "gate", label: "Open Gate C Bypass Lanes", status: getGateStatus() },
        { id: "vol", label: "Deploy Field Volunteers", status: getVolStatus() }
      ];
    };

    // 4. Progressive Command Center Event Log
    const getSimulatedTimeline = (seconds: number) => {
      const baseTimeline: TimelineEvent[] = [
        { time: "15:42:01", type: "info", badge: "SYSTEM Initialized", message: "Telemetry sweep complete. CCTV and IoT channels operational." },
        { time: "15:43:12", type: "success", badge: "FLOW Normal", message: "Inflow rates stable across Gates A, B, and C. Average entry delay: 8s." },
        { time: "15:45:30", type: "info", badge: "DRONE Security", message: "Sector 4 drone completed thermal sweep. No perimeter anomalies detected." },
        { time: "15:46:18", type: "success", badge: "VOLUNTEERS Checked", message: "142 field personnel reporting active status. Shift rosters synced." }
      ];
      const list = [...baseTimeline];
      const timeStr = simStartTime || new Date().toTimeString().split(" ")[0];

      if (seconds >= 5) {
        list.unshift({ time: timeStr, type: "error", badge: "SURGE Detected", message: "Sensor anomaly: Gate B concourse congestion spike at 91% capacity." });
      }
      if (seconds >= 12) {
        list.unshift({ time: timeStr, type: "warning", badge: "SEC Dispatch", message: "AI COO dispatches Security Patrol Squad S-3 to Gate B." });
      }
      if (seconds >= 16) {
        list.unshift({ time: timeStr, type: "warning", badge: "MEDIC Dispatch", message: "AI COO dispatches Medical squad M-2 to Section 114." });
      }
      if (seconds >= 22) {
        list.unshift({ time: timeStr, type: "info", badge: "BYPASS Active", message: "Autonomous bypass active: Redirecting Gate B crowd to Gate C." });
      }
      if (seconds >= 28) {
        list.unshift({ time: timeStr, type: "info", badge: "VOLUNTEERS", message: "AI dispatches 18 field volunteers to Gate C bypass gates." });
      }
      if (seconds >= 35) {
        list.unshift({ time: timeStr, type: "success", badge: "STABILIZED", message: "Mitigation complete. Gate B crowding returned to safe levels." });
      }
      if (seconds >= 44) {
        list.unshift({ time: timeStr, type: "success", badge: "CLOSED", message: "Incident Closed: All response operations finalized successfully." });
      }

      return list;
    };

    setKpis(getSimulatedKpis(simSeconds));
    setActiveActions(getSimulatedActions(simSeconds));
    setTimeline(getSimulatedTimeline(simSeconds));
  }, [simSeconds, isSimulating, isReplaying, simStartTime]);

  // Predefined operations responses referencing live telemetry states and context memory
  const generateAIResponse = (text: string, prevTopic: string | null): { reply: string; topic: string } => {
    const query = text.toLowerCase();
    
    // Check if it's a follow-up query referencing previous topic context
    const isFollowUp = 
      query.includes("it") || 
      query.includes("that") || 
      query.includes("there") || 
      query.includes("this incident") || 
      query.includes("the crowd") || 
      query.includes("why") || 
      query.includes("explain") || 
      query.includes("more info") ||
      query.includes("tell me more");
      
    // Classify user intent into supported categories
    let intent: string | null = null;

    if (query.includes("executive") || query.includes("briefing") || query.includes("brief") || query.includes("executive briefing")) {
      intent = "executive_briefing";
    } else if (query.includes("summary") || query.includes("status") || query.includes("overview") || query.includes("situation") || query.includes("current state")) {
      intent = "operational_summary";
    } else if (query.includes("risk") || query.includes("danger") || query.includes("hazard") || query.includes("threat") || query.includes("vulnerable") || query.includes("warning")) {
      intent = "risk_analysis";
    } else if (query.includes("predict") || query.includes("bottleneck") || query.includes("forecast") || query.includes("future") || query.includes("projection")) {
      intent = "prediction";
    } else if (query.includes("staff") || query.includes("volunteer") || query.includes("personnel") || query.includes("supervisors") || query.includes("readiness") || query.includes("crew") || query.includes("resource")) {
      intent = "resource_readiness";
    } else if (query.includes("do next") || query.includes("next action") || query.includes("countermeasure") || query.includes("action plan") || query.includes("plan") || query.includes("protocol") || query.includes("steps")) {
      intent = "action_plan";
    } else if (query.includes("why did you recommend") || query.includes("recommend this") || query.includes("justification") || query.includes("reasoning") || query.includes("decision")) {
      intent = "recommendation_explanation";
    } else if (query.includes("gate b") || query.includes("gate_b")) {
      intent = "gateB";
    }

    // Resolve active intent topic to map
    const activeTopic = intent || (isFollowUp ? prevTopic : null);

    if (activeTopic === "executive_briefing") {
      if (emergencyActive) {
        return {
          reply: `Executive Briefing: Stadium status is Alert. Venue health stands at ${kpis.venueHealth}%. High-severity crowd surge at Gate B (density ${kpis.crowdDensity}%) is actively being mitigated via Gate C bypass. Medical incidents: ${kpis.medicalIncidents}. Security dispatches: S-3 active. Operational efficiency remains at 82%.`,
          topic: "executive_briefing"
        };
      }
      return {
        reply: `Executive Briefing: Operations are optimal. Overall venue health is at ${kpis.venueHealth}%, crowd density averages ${kpis.crowdDensity}%, and security status is Normal. Total entry processing time is stable under 8s. Personnel readiness is at 100%.`,
        topic: "executive_briefing"
      };
    }

    if (activeTopic === "operational_summary") {
      if (emergencyActive) {
        return {
          reply: `System Alert Summary: A localized crowd surge incident is active at Gate B concourse. Stadium is operating at ${kpis.crowdDensity}% density capacity with ${kpis.medicalIncidents} medical slips reported. Overall venue health is at ${kpis.venueHealth}% under a ${kpis.securityStatus} operating status. Redirection to Gate C is currently in progress.`,
          topic: "operational_summary"
        };
      }
      if (isPredictiveMode) {
        return {
          reply: `Predictive Operations Summary: Modeling stadium state at T+${predictOffset}m. Crowd density is projected at ${kpis.crowdDensity}% and venue health is at ${kpis.venueHealth}%. The system is monitoring check-in rates.`,
          topic: "operational_summary"
        };
      }
      return {
        reply: `Operations Summary: The stadium is operating normally. Average crowd density is at ${kpis.crowdDensity}%, security status is ${kpis.securityStatus}, and venue health is stable at ${kpis.venueHealth}%.`,
        topic: "operational_summary"
      };
    }

    if (activeTopic === "risk_analysis") {
      if (emergencyActive) {
        return {
          reply: `Risk Level: Critical. Gate B Concourse poses a localized crowd crush hazard due to a 91% surge bottleneck. Section 114 is flagged as a secondary slip-and-fall hazard (slips: ${kpis.medicalIncidents}) due to response flow cross-traffic.`,
          topic: "risk_analysis"
        };
      }
      if (isPredictiveMode) {
        return {
          reply: `Predictive Risk Profile: Projection at T+${predictOffset}m indicates a potential bottleneck near the West Parking Lot when shuttle arrivals spike. Current signage controls are set to active management.`,
          topic: "risk_analysis"
        };
      }
      return {
        reply: `Risk Profile: Minimal. All sectors are green. System monitors detect normal queues. The West Parking Lot (occupancy ${kpis.parkingOccupancy}%) is flagged for upcoming arrivals in 10 minutes.`,
        topic: "risk_analysis"
      };
    }

    if (activeTopic === "prediction") {
      if (emergencyActive) {
        return {
          reply: `Simulation Forecast: High-severity congestion at Gate B is projected to drop from 91% to 71% within 3 minutes once the Gate C bypass flow stabilizes. Secondary bottlenecks in Section 114 are expected to resolve as medical teams clear the area.`,
          topic: "prediction"
        };
      }
      if (isPredictiveMode) {
        return {
          reply: `Future Modeling: At offset T+${predictOffset}m, we project crowd density at ${kpis.crowdDensity}%, parking occupancy at ${kpis.parkingOccupancy}%, and entry delays stabilizing under 10 seconds due to smart signage lanes.`,
          topic: "prediction"
        };
      }
      return {
        reply: `Future Modeling: Forecast models project stable inflows for the next 10 minutes. A minor check-in spike is predicted at the West Parking Lot shuttles, but smart signage controls are configured to balance the load.`,
        topic: "prediction"
      };
    }

    if (activeTopic === "resource_readiness") {
      if (emergencyActive) {
        return {
          reply: `Resource Audit: We have ${kpis.activeVolunteers} safety personnel checked in. To handle the Gate B surge, the 18 safety volunteer reserves have been activated at the Gate C bypass gates. Security patrol units are sufficient with squad S-3 on site.`,
          topic: "resource_readiness"
        };
      }
      return {
        reply: `Resource Audit: Total checked-in personnel stands at ${kpis.activeVolunteers} safety supervisors. Shift schedules are fully synchronized and entry gates are fully staffed (scan delay avg: 8s).`,
        topic: "resource_readiness"
      };
    }

    if (activeTopic === "action_plan") {
      if (emergencyActive) {
        return {
          reply: `Active Response Protocol: 1. Confirm S-3 arrival at Gate B concourse. 2. Verify Gate C bypass gates are fully open. 3. Deploy reserve volunteers to coordinate redirect paths. 4. Standby medical squad M-2 for Section 114 check-in.`,
          topic: "action_plan"
        };
      }
      if (isPredictiveMode) {
        return {
          reply: `Predictive Action Plan: Stage smart signage controls at the West Parking Lot walkway to coordinate fan shuttle inflows beforehand.`,
          topic: "action_plan"
        };
      }
      return {
        reply: `Standard Action Plan: Maintain current layout. Drones are scheduled for thermal sweep in Sector 4 in 5 minutes. No manual intervention required.`,
        topic: "action_plan"
      };
    }

    if (activeTopic === "recommendation_explanation") {
      if (emergencyActive) {
        return {
          reply: `Recommendation Justification: Rerouting crowds to Gate C utilizes its high-clearance capacity (98%) to reduce Gate B congestion by 84% in 3 minutes, preserving crucial emergency access routes through Section 114.`,
          topic: "recommendation_explanation"
        };
      }
      return {
        reply: `Recommendation Justification: Current gate configurations are optimized for standard inflow rates, keeping entry delays under 8 seconds and preventing localized concourse density bottlenecks.`,
        topic: "recommendation_explanation"
      };
    }

    if (activeTopic === "gateB") {
      if (emergencyActive) {
        return {
          reply: `My telemetry indicates a localized crowd surge at Gate B concourse. Congestion is spiking at 91% capacity due to a sudden transit inflow bottleneck. Crowd rerouting has been triggered towards Gate C bypass lanes. Live health is at ${kpis.venueHealth}%.`,
          topic: "gateB"
        };
      }
      return {
        reply: `Gate B congestion is currently normal (${kpis.crowdDensity}% average local density) with entry scan speeds operating at a stable 8s clearance rate. No anomalies detected.`,
        topic: "gateB"
      };
    }

    // Unidentified Fallback Response
    return {
      reply: "What operational parameters would you like me to inspect?",
      topic: "general"
    };
  };

  const handleSendPrompt = (promptText: string) => {
    if (!promptText.trim()) return;

    // Add user message
    const userMsgId = `user-${Date.now()}`;
    const userMsg = { id: userMsgId, sender: "user" as const, text: promptText };
    
    // Add temp AI placeholder with thinking initial values
    const aiMsgId = `ai-${Date.now()}`;
    const tempAiMsg = { 
      id: aiMsgId, 
      sender: "ai" as const, 
      text: "", 
      isAnalyzing: true,
      thinkingSteps: [],
      progress: 0
    };

    setCoPilotMessages(prev => [...prev, userMsg, tempAiMsg]);
    setIsChatAnalyzing(true);

    // Predefined step list pools
    const generalSteps = [
      "Accessing live telemetry...",
      "Reading CCTV analytics...",
      "Checking IoT sensor network...",
      "Evaluating crowd movement...",
      "Comparing historical incidents..."
    ];
    const predictionSteps = [
      "Forecasting crowd flow...",
      "Running simulation...",
      "Computing confidence score...",
      "Analyzing transport schedules...",
      "Interpolating crowd density vectors..."
    ];
    const emergencySteps = [
      "Checking available responders...",
      "Assessing evacuation routes...",
      "Calculating response time...",
      "Mapping hazard zones...",
      "Checking resource dispatch latency..."
    ];

    // Determine query type
    const queryLower = promptText.toLowerCase();
    const isPredictionQuery = queryLower.includes("predict") || queryLower.includes("bottleneck") || queryLower.includes("forecast") || queryLower.includes("future") || queryLower.includes("projection");
    const isEmergencyQuery = emergencyActive || queryLower.includes("incident") || queryLower.includes("emergency") || queryLower.includes("risk") || queryLower.includes("danger") || queryLower.includes("hazard") || queryLower.includes("alert");

    let pool: string[] = [];
    if (isPredictionQuery) {
      pool = [...predictionSteps, ...generalSteps];
    } else if (isEmergencyQuery) {
      pool = [...emergencySteps, ...generalSteps];
    } else {
      pool = [...generalSteps];
    }

    // Shuffle pool and select 5 to 7 steps
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const count = 5 + Math.floor(Math.random() * 3); // 5, 6, or 7
    const chosenSteps = shuffled.slice(0, count - 1);
    chosenSteps.push("Generating operational recommendation...");

    let stepIndex = 0;
    
    const runStep = () => {
      if (stepIndex < chosenSteps.length) {
        const progressVal = Math.round(((stepIndex + 1) / chosenSteps.length) * 100);
        setCoPilotMessages(prev => 
          prev.map(m => m.id === aiMsgId ? { 
            ...m, 
            thinkingSteps: chosenSteps.slice(0, stepIndex + 1),
            progress: progressVal
          } : m)
        );
        stepIndex++;
        const nextDelay = 400 + Math.floor(Math.random() * 300); // 400-700ms
        setTimeout(runStep, nextDelay);
      } else {
        const responseObj = generateAIResponse(promptText, lastTopic);
        setLastTopic(responseObj.topic);
        setCoPilotMessages(prev => 
          prev.map(m => m.id === aiMsgId ? { 
            ...m, 
            text: responseObj.reply, 
            isAnalyzing: false,
            thinkingSteps: undefined,
            progress: undefined
          } : m)
        );
        setIsChatAnalyzing(false);
      }
    };

    // Trigger first step
    const firstDelay = 400 + Math.floor(Math.random() * 300);
    setTimeout(runStep, firstDelay);
  };

  const handleResetSimulator = () => {
    setEmergencyActive(false);
    setShowSummary(false);
    setSelectedEntity(null);
    setSelectedEntityType(null);
    setSimStage("idle");
    setIsSimulating(false);
    setSimSeconds(0);
    setKpis({
      crowdDensity: 72,
      securityStatus: "NORMAL",
      medicalIncidents: 0,
      parkingOccupancy: 84,
      activeVolunteers: 142,
      venueHealth: 98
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

            <div className="flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/5 rounded-lg select-none">
              <span className="text-slate-500 uppercase tracking-widest text-[9px] font-bold">ROLE:</span>
              <select
                value={activeRole}
                onChange={(e) => setActiveRole(e.target.value as any)}
                className="bg-transparent text-white text-xs font-semibold focus:outline-none font-mono cursor-pointer"
              >
                <option value="organizer" className="bg-[#030014] text-white">🏟 Organizer</option>
                <option value="security" className="bg-[#030014] text-white">🛡 Security Commander</option>
                <option value="medical" className="bg-[#030014] text-white">🚑 Medical Commander</option>
                <option value="transport" className="bg-[#030014] text-white">🚌 Transport Manager</option>
                <option value="executive" className="bg-[#030014] text-white">👔 Executive</option>
              </select>
            </div>
            <button 
              onClick={() => setIsCoPilotOpen(true)}
              className="px-4 py-1.5 bg-gradient-to-r from-purple-600/20 to-cyan-600/20 hover:from-purple-600/30 hover:to-cyan-600/30 border border-cyan-500/30 text-cyan-400 rounded-lg flex items-center gap-1.5 transition-all font-semibold cursor-pointer select-none"
            >
              <Bot className="w-3.5 h-3.5" />
              AI Co-Pilot
            </button>

            <button 
              onClick={() => setIsBriefingOpen(true)}
              className="px-4 py-1.5 bg-gradient-to-r from-cyan-600/20 to-purple-600/20 hover:from-cyan-600/30 hover:to-purple-600/30 border border-purple-500/30 text-purple-400 rounded-lg flex items-center gap-1.5 transition-all font-semibold cursor-pointer select-none"
            >
              <FileText className="w-3.5 h-3.5" />
              🎤 Generate Executive Briefing
            </button>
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

        {/* Row 2: Digital Twin Stadium Section */}
        <section className="max-w-7xl mx-auto w-full mb-10 z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Map visualization on Left (Span 8) */}
          <div className="lg:col-span-8 flex flex-col gap-3">
            <h2 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-1">
              <MapPin className="w-4 h-4 text-cyan-400 animate-pulse" />
              Digital Twin Stadium Map
            </h2>
            <DigitalTwinStadium 
              emergencyActive={emergencyActive}
              selectedEntity={selectedEntity}
              onSelectEntity={(name, type) => {
                setSelectedEntity(name);
                setSelectedEntityType(type);
              }}
              simStage={simStage}
              simSeconds={simSeconds}
            />
          </div>

          {/* Details Side Panel on Right (Span 4) */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h2 className="font-display font-black text-xs text-slate-400 uppercase tracking-widest mb-1">
              {!selectedEntity && (emergencyActive || isSimulating || isReplaying || isPredictiveMode)
                ? "Autonomous Plan"
                : "Telemetry Inspector"}
            </h2>
            {!selectedEntity && (emergencyActive || isSimulating || isReplaying || isPredictiveMode) ? (
              <AutonomousMissionPlanner
                emergencyActive={emergencyActive}
                isSimulating={isSimulating}
                isReplaying={isReplaying}
                simSeconds={simSeconds}
                isPredictiveMode={isPredictiveMode}
                predictOffset={predictOffset}
                simStage={simStage}
              />
            ) : (
              <TelemetryInspector 
                selectedEntity={selectedEntity}
                emergencyActive={emergencyActive}
                onClose={() => {
                  setSelectedEntity(null);
                  setSelectedEntityType(null);
                }}
              />
            )}
          </div>
        </section>

        {/* Main Grid: 3-column Layout */}
        <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-start flex-grow z-10">
          
          {activeRole === "organizer" && (
            <>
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

              {/* KPI 6: Venue Health */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    Venue Health
                  </span>
                  <motion.span 
                    key={kpis.venueHealth}
                    initial={{ scale: 1.2 }}
                    animate={{ scale: 1 }}
                    className={`font-mono text-xs font-bold ${kpis.venueHealth < 50 ? "text-red-400" : "text-emerald-400"}`}
                  >
                    {kpis.venueHealth}%
                  </motion.span>
                </div>
                <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                  <motion.div 
                    className={`h-full bg-gradient-to-r ${kpis.venueHealth < 50 ? "from-red-500 to-rose-600" : "from-emerald-500 to-teal-500"}`}
                    initial={{ width: "98%" }}
                    animate={{ width: `${kpis.venueHealth}%` }}
                    transition={{ type: "spring", stiffness: 80 }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Center Column: Operations Timeline (Span 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6 w-full">
            <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-6 h-full min-h-[400px]">
              <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3 flex items-center justify-between">
                AI Operations Timeline
                {isPredictiveMode ? (
                  <span className="text-[10px] text-purple-400 font-mono px-2 py-0.5 rounded bg-purple-950 border border-purple-800 animate-pulse flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-400" />
                    PREDICTIVE (10M PROJECTION)
                  </span>
                ) : (
                  <span className="text-[10px] text-cyan-400 font-mono px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 animate-pulse">
                    LIVE STREAMING
                  </span>
                )}
              </h3>

              {/* Predictive Timeline Simulator Controller Bar */}
              <div className="flex flex-col gap-3 p-3 rounded-xl bg-white/5 border border-white/5 text-xs font-mono text-slate-300">
                <div className="flex items-center justify-between gap-3">
                  {!isPredictiveMode ? (
                    <button 
                      onClick={handleStartPredictive}
                      className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-purple-200 animate-pulse" />
                      🔮 Run 10M Simulation
                    </button>
                  ) : (
                    <div className="flex items-center justify-between w-full gap-2">
                      <div className="flex items-center gap-2">
                        {predictPaused ? (
                          <button 
                            onClick={() => setPredictPaused(false)}
                            className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                            title="Play Simulation"
                          >
                            <Play className="w-3.5 h-3.5 fill-purple-400" />
                          </button>
                        ) : (
                          <button 
                            onClick={() => setPredictPaused(true)}
                            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                            title="Pause Simulation"
                          >
                            <Pause className="w-3.5 h-3.5 animate-pulse" />
                          </button>
                        )}
                        <button 
                          onClick={() => { setPredictOffset(0); setPredictPaused(false); }}
                          className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                          title="Restart Simulation"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button 
                        onClick={handleResetPredictive}
                        className="px-3 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors font-bold text-[10px]"
                      >
                        Reset to Live
                      </button>
                    </div>
                  )}
                </div>

                {isPredictiveMode && (
                  <div className="flex flex-col gap-1.5 pt-1.5 border-t border-white/5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span>SIMULATED TIME OFFSET:</span>
                      <span className="font-bold text-purple-400">+{predictOffset} MINUTES</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <input 
                        type="range" 
                        min="0" 
                        max="10" 
                        value={predictOffset} 
                        onChange={(e) => {
                          setPredictOffset(parseInt(e.target.value));
                          setPredictPaused(true);
                        }}
                        className="w-full accent-purple-500 cursor-pointer h-1 bg-slate-900 rounded-lg appearance-none"
                      />
                    </div>
                  </div>
                )}
              </div>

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
            </>
          )}

          {/* Security Commander View */}
          {activeRole === "security" && (
            <>
              {/* Security Left Column: Threat Level & Active Alerts (Span 4) */}
              <div className="lg:col-span-4 flex flex-col gap-6 w-full">
                {/* Threat Level */}
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Threat Level Indicator
                  </h3>
                  <div className="flex flex-col items-center justify-center p-4 py-6 bg-slate-950/40 rounded-2xl border border-white/5 relative overflow-hidden">
                    <div className="absolute inset-0 bg-radial-gradient from-red-500/5 to-transparent pointer-events-none" />
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mb-1">STADIUM LEVEL STATE</span>
                    <span className={`text-2xl font-black font-display tracking-tight uppercase ${
                      emergencyActive ? "text-red-500 animate-pulse" : "text-emerald-400"
                    }`}>
                      {emergencyActive ? "Severe // Code Red" : "Low // Safe"}
                    </span>
                    <div className="w-full bg-slate-900 rounded-full h-2 mt-4 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          emergencyActive ? "bg-red-500 w-full" : "bg-emerald-500 w-[15%]"
                        }`} 
                      />
                    </div>
                  </div>
                </div>

                {/* Active Security Alerts */}
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Active Security Alerts
                  </h3>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {emergencyActive ? (
                      <>
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left animate-pulse">
                          <div className="flex justify-between text-[9px] font-bold text-red-400 mb-1">
                            <span>ALERT // CROWD SURGE</span>
                            <span>ACTIVE</span>
                          </div>
                          <p className="text-[10px] text-slate-300 font-mono">
                            Severe crowd bottleneck detected at Gate B concourse. Density at 91%.
                          </p>
                        </div>
                        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-left">
                          <div className="flex justify-between text-[9px] font-bold text-amber-400 mb-1">
                            <span>WARNING // INGRESS</span>
                            <span>ONGOING</span>
                          </div>
                          <p className="text-[10px] text-slate-300 font-mono">
                            East Parking flow redirection active. Signage delay warnings activated.
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 text-center text-slate-500 text-xs py-8">
                        No active security threat alerts. System standing by...
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Security Center Column: CCTV Grid (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    CCTV Operations Grid
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { name: "CAM-01 Entrance Gate A", status: "ONLINE", feed: "Concourse Inflow Normal" },
                      { name: "CAM-02 Gate B Bypass", status: emergencyActive ? "OVERFLOW ALERT" : "ONLINE", feed: emergencyActive ? "Spiking Crowd Packing" : "Crowd Stream Stable" },
                      { name: "CAM-03 East Shuttle Hub", status: "ONLINE", feed: "Bus Arrivals Queueing" },
                      { name: "CAM-04 Section 108", status: "ONLINE", feed: "Thermal Vitals Nominal" }
                    ].map((cam, idx) => (
                      <div key={idx} className="bg-slate-950/60 border border-white/5 rounded-xl p-3 flex flex-col justify-between h-[120px] relative overflow-hidden group hover:border-cyan-500/30 transition-colors">
                        {/* Animated CCTV scanlines */}
                        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] pointer-events-none opacity-40 animate-pulse" />
                        <div className="flex justify-between items-center text-[8px] font-mono font-bold">
                          <span className="text-slate-400">{cam.name}</span>
                          <span className={cam.status.includes("ALERT") ? "text-red-400 animate-pulse" : "text-emerald-400"}>
                            ● {cam.status}
                          </span>
                        </div>
                        <div className="flex flex-col items-center justify-center flex-grow">
                          <span className="text-[10px] text-cyan-400/80 font-mono tracking-widest uppercase">
                            {cam.feed}
                          </span>
                        </div>
                        <div className="flex justify-between text-[7px] text-slate-500 font-mono">
                          <span>FPS: 30.0</span>
                          <span>HD FEED</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Security Right Column: Patrol Deployment (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Patrol Deployment
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      { id: "PATROL S-1", status: "STANDBY", location: "Sector 2 North Gate", color: "text-slate-400" },
                      { id: "PATROL S-2", status: "ACTIVE PATROL", location: "Concourse Sector 3", color: "text-cyan-400" },
                      { id: "PATROL S-3", status: emergencyActive ? "DISPATCHED" : "STANDBY", location: emergencyActive ? "Gate B Bottleneck" : "Sector 1 West", color: emergencyActive ? "text-red-400 animate-pulse" : "text-slate-400" }
                    ].map((squad, idx) => (
                      <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-start text-left">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block">{squad.id}</span>
                          <span className="text-[10px] text-white font-semibold">{squad.location}</span>
                        </div>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          squad.status === "DISPATCHED"
                            ? "bg-red-500/10 border-red-500/20 text-red-400"
                            : squad.status === "ACTIVE PATROL"
                            ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                            : "bg-white/5 border-white/10 text-slate-400"
                        }`}>
                          {squad.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Medical Commander View */}
          {activeRole === "medical" && (
            <>
              {/* Medical Left Column: KPIs & Active Cases (Span 4) */}
              <div className="lg:col-span-4 flex flex-col gap-6 w-full">
                {/* Medical Response latency */}
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Response Diagnostics
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3 text-left">
                      <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider mb-1">AVG RESPONSE TIME</span>
                      <span className="text-cyan-400 font-mono text-lg font-black">
                        {emergencyActive ? "28.5s" : "12.0s"}
                      </span>
                    </div>
                    <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3 text-left">
                      <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider mb-1">TRIAGE CASES ACTIVE</span>
                      <span className="text-white font-mono text-lg font-black">
                        {emergencyActive ? "2 Cases" : "0 Cases"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Active Cases */}
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Active Triage Cases
                  </h3>
                  <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
                    {emergencyActive ? (
                      <>
                        <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-left animate-pulse">
                          <div className="flex justify-between text-[9px] font-bold text-red-400 mb-1">
                            <span>CASE #142 // HEAT EXHAUSTION</span>
                            <span>DISPATCHED</span>
                          </div>
                          <p className="text-[10px] text-slate-300 font-mono">
                            Section 108: Fan reports dizziness. Heat index local 104F. Squad M-3 responding.
                          </p>
                        </div>
                        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-left">
                          <div className="flex justify-between text-[9px] font-bold text-amber-400 mb-1">
                            <span>CASE #143 // MINOR SPRAIN</span>
                            <span>DEPLOYING</span>
                          </div>
                           <p className="text-[10px] text-slate-300 font-mono">
                            Gate B Bypass Corridor: Fan slipped on pedestrian stairs. Squad M-2 deploying.
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="p-4 text-center text-slate-500 text-xs py-8">
                        All sectors cleared. No active medical triage incidents.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Medical Center Column: Medical Teams Board (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Medical Dispatch Board
                  </h3>
                  <div className="space-y-4">
                    {[
                      { id: "SQUAD M-1", status: "STANDBY", zone: "Central Medical Station", capacity: "100%" },
                      { id: "SQUAD M-2", status: emergencyActive ? "ACTIVE ON-SITE" : "STANDBY", zone: emergencyActive ? "Gate B Redirection Area" : "West Side First Aid Station", capacity: emergencyActive ? "75%" : "100%" },
                      { id: "SQUAD M-3", status: emergencyActive ? "RESPONDING" : "STANDBY", zone: emergencyActive ? "Section 108 Corridor" : "East Gate Medical post", capacity: emergencyActive ? "50%" : "100%" }
                    ].map((team, idx) => (
                      <div key={idx} className="p-4 bg-slate-950/30 border border-white/5 rounded-2xl flex justify-between items-center text-left hover:border-cyan-500/20 transition-colors">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block">{team.id}</span>
                          <span className="text-xs text-white font-bold block">{team.zone}</span>
                          <span className="text-[9px] text-slate-400 font-mono">Resource Load: {team.capacity}</span>
                        </div>
                        <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                          team.status === "RESPONDING"
                            ? "bg-red-500/10 border-red-500/20 text-red-400 animate-pulse"
                            : team.status.includes("ACTIVE")
                            ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400"
                            : "bg-white/5 border-white/10 text-slate-400"
                        }`}>
                          {team.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Medical Right Column: Ambulance Tracking (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Ambulance Tracker
                  </h3>
                  <div className="space-y-3">
                    {[
                      { id: "AMB-01 Emergency Squad", status: "STANDBY", eta: "0.0 min", location: "Central Hub" },
                      { id: "AMB-02 Rapid Transit", status: emergencyActive ? "DISPATCHED" : "STANDBY", eta: emergencyActive ? "3.2 min" : "0.0 min", location: emergencyActive ? "Section 108 Gate B" : "East Car Park Bay" }
                    ].map((amb, idx) => (
                      <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl text-left">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[9px] text-slate-500 font-bold">{amb.id}</span>
                          <span className={`text-[8px] font-bold px-1 rounded ${
                            amb.status === "DISPATCHED" ? "text-red-400 bg-red-950/20" : "text-slate-400 bg-white/5"
                          }`}>{amb.status}</span>
                        </div>
                        <p className="text-[10px] text-slate-300 font-semibold block">{amb.location}</p>
                        <span className="text-[9px] text-cyan-400 font-mono">ETA: {amb.eta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Transport Manager View */}
          {activeRole === "transport" && (
            <>
              {/* Transport Left Column: Parking Status (Span 4) */}
              <div className="lg:col-span-4 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Parking Status
                  </h3>
                  <div className="space-y-4">
                    {[
                      { name: "West Lot (Ingress Redirection)", occupancy: kpis.parkingOccupancy, color: "from-cyan-500 to-blue-500" },
                      { name: "East Lot (Priority Exit Access)", occupancy: Math.max(0, Math.min(kpis.parkingOccupancy - 12, 100)), color: "from-purple-500 to-pink-500" }
                    ].map((lot, idx) => (
                      <div key={idx} className="flex flex-col gap-2">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-slate-400">{lot.name}</span>
                          <span className="text-white font-mono">{lot.occupancy}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                          <div 
                            className={`h-full bg-gradient-to-r ${lot.color} rounded-full transition-all duration-500`}
                            style={{ width: `${lot.occupancy}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Transport Center Column: Flow Heatmaps (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Ingress & Flow Heatmaps
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { gate: "Gate A Ingress Velocity", rate: "4.8 fans/sec", status: "OPTIMAL" },
                      { gate: "Gate B Redirection Flow", rate: emergencyActive ? "0.2 fans/sec" : "5.1 fans/sec", status: emergencyActive ? "BLOCKED" : "OPTIMAL" },
                      { gate: "Gate C Redirection Flow", rate: emergencyActive ? "9.4 fans/sec" : "1.2 fans/sec", status: emergencyActive ? "PEAK LOAD" : "NOMINAL" },
                      { gate: "Parking Shuttle Inflow", rate: "+45 cars/min", status: "HIGH VELOCITY" }
                    ].map((flow, idx) => (
                      <div key={idx} className="bg-slate-950/40 border border-white/5 rounded-xl p-3 flex flex-col justify-between text-left h-[100px]">
                        <span className="text-[9px] text-slate-500 font-bold block">{flow.gate}</span>
                        <span className="text-xs text-white font-black font-mono">{flow.rate}</span>
                        <span className={`text-[8px] font-mono font-bold px-1 py-0.5 rounded border self-start ${
                          flow.status.includes("PEAK") || flow.status.includes("BLOCKED")
                            ? "bg-red-500/10 border-red-500/20 text-red-400"
                            : flow.status.includes("HIGH")
                            ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                            : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        }`}>
                          {flow.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Transport Right Column: Shuttle Coordinates (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Active Shuttles
                  </h3>
                  <div className="space-y-3.5">
                    {[
                      { id: "SHUTTLE ALPHA", status: "TRANSIT", load: "78%", eta: "2.0 min" },
                      { id: "SHUTTLE BETA", status: "LOADING", load: "92%", eta: "0.5 min" },
                      { id: "SHUTTLE GAMMA", status: "STANDBY", load: "0%", eta: "N/A" }
                    ].map((shuttle, idx) => (
                      <div key={idx} className="p-3 bg-white/5 border border-white/5 rounded-xl flex justify-between items-start text-left">
                        <div>
                          <span className="text-[9px] text-slate-500 font-bold block">{shuttle.id}</span>
                          <span className="text-[10px] text-white font-semibold">Load factor: {shuttle.load}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded border block mb-1 text-center bg-cyan-500/10 border-cyan-500/20 text-cyan-400">
                            {shuttle.status}
                          </span>
                          <span className="text-[8px] text-slate-500 font-mono">ETA: {shuttle.eta}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Executive View */}
          {activeRole === "executive" && (
            <>
              {/* Executive Left Column: Revenue & Venue Health (Span 4) */}
              <div className="lg:col-span-4 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Executive Diagnostics
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3 text-left">
                      <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider mb-1">REVENUE PROTECTED</span>
                      <span className="text-emerald-400 font-mono text-lg font-black">
                        $1,420,000
                      </span>
                    </div>
                    <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3 text-left">
                      <span className="text-[8px] text-slate-500 block uppercase font-bold tracking-wider mb-1">VENUE HEALTH SCORE</span>
                      <span className="text-cyan-400 font-mono text-lg font-black">
                        {kpis.venueHealth}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Risk Score */}
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    Calculated Risk Score
                  </h3>
                  <div className="flex flex-col items-center justify-center p-4 py-6 bg-slate-950/40 rounded-2xl border border-white/5 relative">
                    <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mb-1">AI COMBINED RISK</span>
                    <span className={`text-2xl font-black font-display tracking-tight uppercase ${
                      emergencyActive ? "text-red-500 animate-pulse" : "text-emerald-400"
                    }`}>
                      {emergencyActive ? "88% Spike" : "12% Optimal"}
                    </span>
                    <div className="w-full bg-slate-900 rounded-full h-2 mt-4 overflow-hidden border border-white/5">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          emergencyActive ? "bg-red-500 w-[88%]" : "bg-emerald-500 w-[12%]"
                        }`} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Executive Center Column: AI Accuracy (Span 5) */}
              <div className="lg:col-span-5 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4">
                  <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3">
                    AI Decision Quality
                  </h3>
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-950/30 border border-white/5 rounded-2xl flex justify-between items-center text-left">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold block">MODEL PREDICTIVE RATING</span>
                        <span className="text-xs text-white font-bold block">Telemetry Decision Engine v2.1</span>
                      </div>
                      <span className="text-cyan-400 font-mono text-sm font-black">99.0% ACCURACY</span>
                    </div>

                    <div className="p-4 bg-slate-950/30 border border-white/5 rounded-2xl flex justify-between items-center text-left">
                      <div>
                        <span className="text-[9px] text-slate-500 font-bold block">IOT SYNC FEED STATUS</span>
                        <span className="text-xs text-white font-bold block">1,240 Nodes reporting logs</span>
                      </div>
                      <span className="text-emerald-400 font-mono text-sm font-black">ACTIVE</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Executive Right Column: Executive Control Deck (Span 3) */}
              <div className="lg:col-span-3 flex flex-col gap-6 w-full">
                <div className="glassmorphism rounded-2xl border border-white/10 p-6 flex flex-col gap-4 h-full justify-between min-h-[220px]">
                  <div>
                    <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider border-b border-white/5 pb-3 mb-4">
                      Executive Control
                    </h3>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-sans mb-4">
                      Generate, inspect, and sign off on active operations executive briefings for board review.
                    </p>
                  </div>
                  <button
                    onClick={() => setIsBriefingOpen(true)}
                    className="w-full py-3 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <FileText className="w-4 h-4" />
                    🎤 Generate Briefing
                  </button>
                </div>
              </div>
            </>
          )}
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
            <RecommendationExplainer
              recommendation={selectedRec}
              onClose={() => setSelectedRec(null)}
            />
          )}
        </AnimatePresence>
        {/* Stage 1: Emergency Alert Scanning Modal */}
        <AnimatePresence>
          {simStage === "stage1" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-red-500/30 p-8 text-center flex flex-col items-center gap-6 shadow-[0_0_50px_rgba(239,68,68,0.25)] relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-600 to-purple-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center animate-pulse">
                  <AlertTriangle className="w-8 h-8 text-red-500 animate-bounce" />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="font-display font-black text-xl text-white tracking-wider uppercase text-red-500 animate-pulse">
                    CRITICAL ALERT DETECTED
                  </h3>
                  <p className="text-slate-400 text-xs font-mono uppercase tracking-widest">
                    AI COO TELEMETRY SCANNING STATUS
                  </p>
                </div>
                
                <div className="w-full bg-white/5 border border-white/5 rounded-xl p-4 text-left font-mono text-xs space-y-2.5">
                  <div className="flex justify-between"><span className="text-slate-500">EVENT:</span><span className="text-white font-bold">CROWD SURGE</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">LOCATION:</span><span className="text-red-400 font-bold">GATE B CONCOURSE</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">SEVERITY:</span><span className="text-red-500 font-bold">HIGH (91% density)</span></div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <div className="flex items-center gap-2.5 text-cyan-400 font-mono text-[10px] tracking-widest uppercase animate-pulse">
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>AI Analysis in Progress...</span>
                  </div>
                  <div className="px-3 py-1 bg-red-500/10 border border-red-500/20 rounded-full flex items-center gap-1.5 animate-pulse mt-1 select-none">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                    <span className="text-[9px] font-bold font-mono text-red-400">SPEED: 4× REAL TIME</span>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Stage 4: AI Response Actions console */}
        <AnimatePresence>
          {(simStage === "stage2" || simStage === "stage3" || simStage === "stage4" || simStage === "stage5" || simStage === "stage2_3_4") && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="fixed bottom-24 left-6 md:left-12 max-w-sm w-full glassmorphism rounded-2xl border border-cyan-500/30 p-5 shadow-2xl z-40 text-left"
            >
              <div className="flex items-center gap-2 border-b border-cyan-500/20 pb-3 mb-4">
                <BrainCircuit className="w-5 h-5 text-cyan-400 animate-pulse" />
                <h4 className="font-display font-black text-[10px] text-white uppercase tracking-widest">
                  AI Automated Response Actions
                </h4>
              </div>
              <div className="space-y-3 font-mono text-[10px]">
                {activeActions.map((action) => (
                  <div key={action.id} className="flex items-center justify-between gap-3">
                    <span className="text-slate-300">{action.label}</span>
                    <span className={`font-bold px-2 py-0.5 rounded text-[8px] tracking-wider transition-all duration-300 ${
                      action.status === "completed" 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                        : action.status === "active"
                        ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 animate-pulse"
                        : action.status === "dispatching"
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse"
                        : "bg-slate-900 text-slate-500 border border-white/5"
                    }`}>
                      {action.status.toUpperCase()}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 5: Incident Managed Summary Modal */}
        <AnimatePresence>
          {simStage === "stage5" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-emerald-500/30 p-8 text-left shadow-2xl relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-600 to-teal-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce animate-duration-1000" />
                    <h4 className="font-display font-bold text-white text-base">
                      Incident Successfully Managed
                    </h4>
                  </div>
                  <button 
                    onClick={() => setSimStage("idle")}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs sm:text-sm mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">Recovery Time</span>
                      <span className="text-white font-mono text-base font-bold text-cyan-400">12.4 Seconds</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3.5">
                      <span className="text-[10px] text-slate-500 block uppercase font-semibold">AI Confidence</span>
                      <span className="text-white font-mono text-base font-bold text-purple-400">99%</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block">RESOLUTION ACTION ANALYSIS</span>
                    <p className="text-slate-300 leading-relaxed text-xs">
                      The AI Chief Operating Officer successfully mitigated the concourse congestion at Gate B by opening Gate C bypass turnstiles, dispatching security patrol units, deploying medical squads M-2, and guiding crowd traffic through field volunteers. Crowd flow has stabilized.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={handleStartReplay}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer"
                  >
                    ▶ Replay Incident
                  </button>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Acknowledge & Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Speed Badge overlay shown during emergency simulation */}
        <AnimatePresence>
          {isSimulating && simStage !== "stage1" && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-6 right-6 z-40 bg-red-500/10 border border-red-500/20 px-3.5 py-1.5 rounded-full flex items-center gap-2 shadow-lg select-none"
            >
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
              <span className="font-mono text-[9px] text-red-400 font-black uppercase tracking-widest">
                Simulation Speed: 4× Real Time
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Stage 6: Simulator Realistic Incident Summary Modal */}
        <AnimatePresence>
          {simStage === "stage6" && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="max-w-md w-full glassmorphism rounded-2xl border border-emerald-500/30 p-8 text-left shadow-2xl relative"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-600 to-teal-600 opacity-5 blur-xl pointer-events-none"></div>

                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4 mb-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-400 animate-bounce" />
                    <h4 className="font-display font-bold text-white text-base">
                      Incident Summary Report
                    </h4>
                  </div>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-4 text-xs font-mono mb-6">
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">Total Response Time</span>
                      <span className="text-white text-xs font-black text-cyan-400">45.0s (Demo) / 3.0m (Real)</span>
                    </div>
                    <div className="bg-white/5 border border-white/5 rounded-xl p-3">
                      <span className="text-[9px] text-slate-500 block uppercase font-bold tracking-wider mb-1">AI Confidence</span>
                      <span className="text-white text-xs font-black text-purple-400">99.0% Accuracy</span>
                    </div>
                  </div>

                  <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Security Units Deployed:</span>
                      <span className="text-white font-bold">4 Patrol Squads</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Volunteers Activated:</span>
                      <span className="text-white font-bold">18 Safety Supervisors</span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1.5">
                      <span className="text-slate-400">Medical Teams Used:</span>
                      <span className="text-white font-bold">2 Medic Squads</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Estimated Congestion Reduced:</span>
                      <span className="text-emerald-400 font-bold">84% Reduction</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-[10px] font-bold">
                    <CheckCircle className="w-4 h-4 shrink-0 text-emerald-400 animate-pulse" />
                    <span>FINAL STATUS: SITUATION STABILIZED</span>
                  </div>
                </div>

                <div className="flex gap-3 justify-end">
                  <button 
                    onClick={handleStartReplay}
                    className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white rounded-xl text-xs font-semibold transition-all shadow-lg cursor-pointer"
                  >
                    ▶ Replay Incident
                  </button>
                  <button 
                    onClick={() => { setSimStage("idle"); handleResetSimulator(); }}
                    className="px-5 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Acknowledge & Close
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Playback Controls Console for Replay Mode */}
        <AnimatePresence>
          {isReplaying && (
            <motion.div
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 100, damping: 15 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 max-w-xl w-full glassmorphism rounded-2xl border border-cyan-500/40 p-4 shadow-[0_0_40px_rgba(6,182,212,0.2)] z-50 flex flex-col gap-3 text-left"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                  <span className="font-mono text-[10px] text-cyan-400 font-bold uppercase tracking-wider">
                    AI COO REPLAY SYSTEM // INCIDENT_LOG_B
                  </span>
                </div>
                <button
                  onClick={handleExitReplay}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden border border-white/5 relative">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full transition-all duration-100 ease-linear"
                  style={{ width: `${replayProgress}%` }}
                />
              </div>

              {/* Controls Grid */}
              <div className="flex items-center justify-between text-xs font-mono pt-1">
                <div className="flex items-center gap-3">
                  {replayPaused ? (
                    <button 
                      onClick={() => setReplayPaused(false)}
                      className="p-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Play className="w-4 h-4 fill-cyan-400" />
                    </button>
                  ) : (
                    <button 
                      onClick={() => setReplayPaused(true)}
                      className="p-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/20 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Pause className="w-4 h-4 fill-purple-400" />
                    </button>
                  )}
                  <button 
                    onClick={handleRestartReplay}
                    className="p-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono">
                  <span>PROGRESS: <strong className="text-white">{Math.round(replayProgress)}%</strong></span>
                  <span>STAGE: <strong className="text-cyan-400 uppercase">
                    {replayProgress < 20 ? "INIT" : replayProgress < 50 ? "ALERT" : replayProgress < 85 ? "MITIGATION" : "STABILIZED"}
                  </strong></span>
                </div>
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

      {/* Collapsible AI Co-Pilot Slide-out Drawer Panel */}
      <AnimatePresence>
        {isCoPilotOpen && (
          <>
            {/* Backdrop blur overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCoPilotOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[1.5px] cursor-pointer"
            />

            {/* Sidebar container */}
            <motion.div
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              className="fixed right-0 top-0 h-screen w-[380px] sm:w-[420px] bg-[#030014]/95 backdrop-blur-md border-l border-cyan-500/20 z-50 flex flex-col p-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] text-left select-none animate-border-glow"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-cyan-400 animate-pulse" />
                  <div>
                    <h3 className="font-display font-black text-sm text-white tracking-wider">
                      AI Co-Pilot
                    </h3>
                    <p className="text-[8px] text-slate-500 font-mono tracking-widest uppercase">
                      StadiumVerse Operating Officer
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsCoPilotOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Message Scroll Area */}
              <div className="flex-grow overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-white/10 mb-4">
                {coPilotMessages.map((msg) => (
                  <div 
                    key={msg.id} 
                    className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
                  >
                    <div className="flex items-center gap-1.5 mb-1">
                      {msg.sender === "ai" ? (
                        <>
                          <Bot className="w-3 h-3 text-cyan-400" />
                          <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">AI_COO</span>
                        </>
                      ) : (
                        <span className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">Operator</span>
                      )}
                    </div>

                    <div className={`p-3 rounded-xl border text-[11px] leading-relaxed font-mono ${
                      msg.sender === "user" 
                        ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-200 rounded-tr-none" 
                        : "bg-white/5 border-white/5 text-slate-200 rounded-tl-none"
                    }`}>
                      {msg.isAnalyzing ? (
                        <div className="flex flex-col gap-2.5 min-w-[200px] select-none text-left">
                          {/* Pulsing indicator */}
                          <div className="flex items-center gap-2 text-cyan-400 font-bold tracking-wider text-[10px] animate-pulse">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>CO-PILOT REASONING...</span>
                          </div>

                          {/* Reasoning steps logs list */}
                          <div className="space-y-1.5 border-l border-cyan-500/20 pl-2.5 py-1">
                            {msg.thinkingSteps && msg.thinkingSteps.map((step, idx) => (
                              <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: -5 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5"
                              >
                                <span className="text-cyan-500">▶</span> {step}
                              </motion.div>
                            ))}
                          </div>

                          {/* Cyberpunk Progress Bar */}
                          <div className="flex flex-col gap-1 mt-1">
                            <div className="w-full bg-slate-950/80 rounded-full h-1 border border-white/5 overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-cyan-500 to-purple-600 h-full rounded-full transition-all duration-300"
                                style={{ width: `${msg.progress || 0}%` }}
                              />
                            </div>
                            <div className="flex justify-between items-center text-[8px] text-slate-500 font-mono tracking-wider">
                              <span>PROCESSING</span>
                              <span>{msg.progress || 0}%</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        msg.text
                      )}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              {/* Suggested Prompts List */}
              <div className="border-t border-white/5 pt-4 mb-4 flex flex-col gap-2">
                <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest font-bold">Suggested Protocols</span>
                <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                  {[
                    "Provide an executive briefing",
                    "Give me an operational summary",
                    "Audit current stadium risks",
                    "Predict next operations bottleneck",
                    "Report on volunteer staffing",
                    "What is the action plan next?",
                    "Explain recommendation reasoning",
                    "Check weather forecast details"
                  ].map((prompt, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendPrompt(prompt)}
                      disabled={isChatAnalyzing}
                      className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-50 text-slate-400 hover:text-white border border-white/5 rounded-lg text-[9px] font-mono text-left transition-colors cursor-pointer select-none truncate max-w-full"
                    >
                      💡 {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Chat Text Input Field */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (chatInput.trim() && !isChatAnalyzing) {
                    handleSendPrompt(chatInput);
                    setChatInput("");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isChatAnalyzing}
                  placeholder={isChatAnalyzing ? "AI is reasoning..." : "Ask the AI Chief Operating Officer..."}
                  className="flex-grow bg-slate-900 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/30 font-mono disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isChatAnalyzing || !chatInput.trim()}
                  className="p-2.5 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* AI Executive Briefing Modal Overlay */}
      <ExecutiveBriefingModal
        isOpen={isBriefingOpen}
        onClose={() => setIsBriefingOpen(false)}
        kpis={kpis}
        emergencyActive={emergencyActive}
        isPredictiveMode={isPredictiveMode}
        predictOffset={predictOffset}
      />
    </div>
  );
}
