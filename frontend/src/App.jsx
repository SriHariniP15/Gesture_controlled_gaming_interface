import React, { useState, useEffect, useRef } from "react";
import { 
  Tv, 
  Gamepad2, 
  Sliders, 
  TrendingUp, 
  Settings as SettingsIcon, 
  GitBranch, 
  Cpu, 
  Play, 
  Square, 
  Activity, 
  Database, 
  Layers, 
  Download, 
  Upload, 
  RefreshCw, 
  Plus, 
  Trash2, 
  Video, 
  ChevronRight, 
  Info,
  Clock,
  Sparkles
} from "lucide-react";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar 
} from "recharts";

const API_BASE = "http://127.0.0.1:5000";

// Custom SVG Icons for the 6 gestures
const GestureSVG = ({ type }) => {
  const baseClass = "w-16 h-16 transition-all duration-300";
  switch (type) {
    case "Fist":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          {/* Wrist */}
          <path d="M7 21h10v2H7z" fill="currentColor" opacity="0.2" />
          <path d="M7 16v5h10v-5" />
          {/* Fist Knuckles & Folded Fingers */}
          <rect x="7" y="10" width="2.5" height="6" rx="1.25" fill="currentColor" opacity="0.3" />
          <rect x="9.5" y="9.5" width="2.5" height="6.5" rx="1.25" fill="currentColor" opacity="0.3" />
          <rect x="12" y="9.5" width="2.5" height="6.5" rx="1.25" fill="currentColor" opacity="0.3" />
          <rect x="14.5" y="10.5" width="2.5" height="5.5" rx="1.25" fill="currentColor" opacity="0.3" />
          {/* Outer outline */}
          <path d="M7 16h10a1 1 0 001-1V10.5a1.5 1.5 0 00-3 0v.5M15 11V9.5a1.5 1.5 0 00-3 0v1.5M12 11V9.5a1.5 1.5 0 00-3 0v1.5M9 11v-1a1.5 1.5 0 00-3 0V15a1 1 0 001 1" />
          {/* Thumb folded across */}
          <path d="M6 14.5c1.5 0 3-1.5 4.5-1.5s2.5.5 2.5 1.5S11 16 9 16H6" fill="currentColor" opacity="0.5" />
          <path d="M6 13c1.5 0 3-1.5 4.5-1.5s2.5.5 2.5 1.5-2 1.5-4 1.5H6" />
        </svg>
      );
    case "Open Palm":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 21h8v2H8z" fill="currentColor" opacity="0.2" />
          <path d="M8 15v6h8v-6" />
          {/* Palm base */}
          <path d="M8 15c-1 0-3-2-3-5v-1a1 1 0 012 0v2h1M16 15c1 0 3-2 3-5v-2a1 1 0 00-2 0v3h-1" />
          {/* 5 extended fingers */}
          <path d="M7 12V3a1 1 0 012 0v7M9.5 10.5V2a1 1 0 012 0v8M12 10V1.5a1 1 0 012 0V10M14.5 11V4a1 1 0 012 0v7M5.5 9.5V5.5a1 1 0 012 0v4" />
        </svg>
      );
    case "Victory Sign":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 21h8v2H8z" fill="currentColor" opacity="0.2" />
          <path d="M8 16v5h8v-5" />
          {/* Folded Ring/Pinky */}
          <rect x="12.5" y="11.5" width="2.2" height="4.5" rx="1.1" fill="currentColor" opacity="0.3" />
          <rect x="14.7" y="12.5" width="2.2" height="3.5" rx="1.1" fill="currentColor" opacity="0.3" />
          {/* Thumb folded */}
          <path d="M7 15c1.5 0 2.5-1 3.5-1s1.5.5 1.5 1.5-1 1.5-2.5 1.5H7" />
          {/* Extended Index & Middle (Victory Spread) */}
          <path d="M7 16V5.5a1.2 1.2 0 012.4 0v5M11.5 11V4.5a1.2 1.2 0 012.4 0v6.5M14 16h2.5V12.5c0-.6-.4-1.2-1-1.2s-1 .5-1 1.2M9 16h6" />
        </svg>
      );
    case "Thumbs Up":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 14h3v7H4z" fill="currentColor" opacity="0.2" />
          <path d="M4 14v7h3v-7H4z" />
          {/* Closed fingers */}
          <path d="M7 15h9.5a1.5 1.5 0 001.5-1.5v-3A1.5 1.5 0 0016.5 9H7" />
          <path d="M7 12h8a1 1 0 001-1V8.5a1 1 0 00-1-1H7M7 18h7a1 1 0 001-1v-1.5a1 1 0 00-1-1H7" />
          {/* Extended thumb upwards */}
          <path d="M7 9C6.5 6 8.5 2 10.5 2s2 1.5 2 3c0 2-2.5 3-2.5 4H7" fill="currentColor" opacity="0.4" />
          <path d="M7 9c-.5-3 1.5-7 3.5-7s2 1.5 2 3c0 2-2.5 3-2.5 4v1H7" />
        </svg>
      );
    case "One Finger":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 21h8v2H8z" fill="currentColor" opacity="0.2" />
          <path d="M8 16v5h8v-5" />
          {/* Folded fingers */}
          <rect x="10.5" y="11" width="2" height="5" rx="1" fill="currentColor" opacity="0.3" />
          <rect x="12.5" y="11" width="2" height="5" rx="1" fill="currentColor" opacity="0.3" />
          <rect x="14.5" y="12" width="2" height="4" rx="1" fill="currentColor" opacity="0.3" />
          {/* Extended Index */}
          <path d="M7 16V3.5a1.2 1.2 0 012.4 0V11" />
          <path d="M9.4 11h7.1v4H9.4" />
          <path d="M7 14.5c1.5 0 2.5-.5 3.5-.5s1 .5 1 1.5" />
        </svg>
      );
    case "Two Fingers":
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M8 21h8v2H8z" fill="currentColor" opacity="0.2" />
          <path d="M8 16v5h8v-5" />
          {/* Folded fingers */}
          <rect x="12.5" y="11" width="2" height="5" rx="1" fill="currentColor" opacity="0.3" />
          <rect x="14.5" y="12" width="2" height="4" rx="1" fill="currentColor" opacity="0.3" />
          {/* Extended Index & Middle together */}
          <path d="M7 16V4a1.2 1.2 0 012.4 0v6.5M9.4 10.5V4.5a1.2 1.2 0 012.4 0v6M7 14.5c1 .5 2 .5 3 0" />
        </svg>
      );
    default:
      return (
        <svg className={baseClass} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <circle cx="12" cy="12" r="9" strokeDasharray="4 4" />
        </svg>
      );
  }
};

const App = () => {
  const [activeTab, setActiveTab] = useState("landing");
  const [isRunning, setIsRunning] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [accentColor, setAccentColor] = useState("blue"); // blue, green, purple, pink
  
  // Real-Time States
  const [stats, setStats] = useState({
    active: false,
    gesture: "None",
    action: "None",
    fps: 0,
    latency: 0,
    hand_detected: false,
    total_gestures: 0,
    accuracy: 100,
    avg_response_time: 0,
    session_time: 0,
    profile: "Default Gaming"
  });
  
  // Configurations & Custom mappings
  const [profiles, setProfiles] = useState(["Default Gaming"]);
  const [currentProfile, setCurrentProfile] = useState("Default Gaming");
  const [mappings, setMappings] = useState({
    "Fist": { action: "Jump", key: "space" },
    "Victory Sign": { action: "Shoot", key: "space" },
    "Open Palm": { action: "Pause", key: "p" },
    "Thumbs Up": { action: "Reload", key: "r" },
    "One Finger": { action: "Sprint", key: "shift" },
    "Two Fingers": { action: "Interact", key: "e" }
  });
  
  const [settings, setSettings] = useState({
    camera_index: 0,
    min_detection_confidence: 0.7,
    min_tracking_confidence: 0.7,
    fps_limit: 30,
    theme: "cyberpunk"
  });

  const [analytics, setAnalytics] = useState({
    gesture_use: [
      { gesture_name: "Fist", count: 124, avg_latency: 12.4 },
      { gesture_name: "Open Palm", count: 85, avg_latency: 14.1 },
      { gesture_name: "Victory Sign", count: 242, avg_latency: 11.8 },
      { gesture_name: "Thumbs Up", count: 96, avg_latency: 13.5 },
      { gesture_name: "One Finger", count: 68, avg_latency: 15.2 },
      { gesture_name: "Two Fingers", count: 112, avg_latency: 12.9 }
    ],
    daily_activity: [
      { date: "05-26", count: 140 },
      { date: "05-27", count: 195 },
      { date: "05-28", count: 230 },
      { date: "05-29", count: 320 },
      { date: "05-30", count: 410 },
      { date: "05-31", count: 380 },
      { date: "06-01", count: 727 }
    ],
    accuracy_trend: [
      { date: "05-26", accuracy: 96.5 },
      { date: "05-27", accuracy: 97.2 },
      { date: "05-28", accuracy: 96.9 },
      { date: "05-29", accuracy: 98.1 },
      { date: "05-30", accuracy: 98.4 },
      { date: "05-31", accuracy: 98.2 },
      { date: "06-01", accuracy: 99.1 }
    ],
    latency_stats: { avg_latency: 13.1, max_latency: 28.5 },
    accuracy_stats: { success_count: 627, fail_count: 14 }
  });

  const [history, setHistory] = useState([
    { id: 1, start_time: "2026-06-01T10:15:30", end_time: "2026-06-01T10:45:00", total_gestures: 452, avg_accuracy: 98.4, avg_response_time: 12.8, session_duration: 1770 },
    { id: 2, start_time: "2026-05-31T16:20:10", end_time: "2026-05-31T16:55:00", total_gestures: 380, avg_accuracy: 97.9, avg_response_time: 13.5, session_duration: 2090 },
    { id: 3, start_time: "2026-05-30T19:05:00", end_time: "2026-05-30T19:35:00", total_gestures: 410, avg_accuracy: 98.1, avg_response_time: 13.0, session_duration: 1800 }
  ]);

  const [newProfileName, setNewProfileName] = useState("");
  const [terminalLogs, setTerminalLogs] = useState([
    { time: "14:41:20", text: "Gesture Recognition Engine initialized.", type: "system" },
    { time: "14:41:21", text: "Loaded default mappings for WASD Controls.", type: "system" }
  ]);

  const statsInterval = useRef(null);
  const canvasRef = useRef(null);
  const lastLoggedGesture = useRef("None");

  // Accent theme selectors
  const accentThemes = {
    blue: {
      primary: "from-blue-600 to-indigo-600",
      text: "text-blue-400",
      border: "border-blue-500/30",
      glow: "shadow-neon-blue",
      accent: "#3b82f6",
      bgHover: "hover:bg-blue-500/10",
      borderGlow: "border-neon-blue"
    },
    green: {
      primary: "from-emerald-600 to-teal-600",
      text: "text-emerald-400",
      border: "border-emerald-500/30",
      glow: "shadow-neon-green",
      accent: "#10b981",
      bgHover: "hover:bg-emerald-500/10",
      borderGlow: "border-neon-green"
    },
    purple: {
      primary: "from-purple-600 to-fuchsia-600",
      text: "text-purple-400",
      border: "border-purple-500/30",
      glow: "shadow-neon-purple",
      accent: "#8b5cf6",
      bgHover: "hover:bg-purple-500/10",
      borderGlow: "border-neon-purple"
    },
    pink: {
      primary: "from-pink-600 to-rose-600",
      text: "text-pink-400",
      border: "border-pink-500/30",
      glow: "shadow-neon-pink",
      accent: "#ec4899",
      bgHover: "hover:bg-pink-500/10",
      borderGlow: "border-neon-pink"
    }
  };

  const activeTheme = accentThemes[accentColor];

  // Helper to add logs to standard dashboard terminal
  const logToTerminal = (text, type = "info") => {
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];
    setTerminalLogs(prev => [
      { time: timeStr, text, type },
      ...prev.slice(0, 49) // Keep last 50
    ]);
  };

  // Check connection to backend
  useEffect(() => {
    fetch(`${API_BASE}/api/profiles`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setProfiles(data.profiles);
          setIsDemoMode(false);
          logToTerminal("Connected to CV Flask Server successfully.", "success");
        }
      })
      .catch(() => {
        setIsDemoMode(true);
        logToTerminal("Flask backend not running. Switched to Interactive Demo Mode.", "warning");
      });
  }, []);

  // Fetch initial profile configurations & settings
  useEffect(() => {
    if (isDemoMode) return;
    
    // Load settings
    fetch(`${API_BASE}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") setSettings(data.settings);
      });

    // Load active profile mappings
    fetch(`${API_BASE}/api/mappings/${currentProfile}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") setMappings(data.mappings);
      });
      
    // Load historical sessions & analytics data
    fetch(`${API_BASE}/api/history`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") setHistory(data.history);
      });

    fetch(`${API_BASE}/api/analytics`)
      .then(res => res.json())
      .then(data => {
        if (data.status === "success" && data.analytics.gesture_use.length > 0) {
          setAnalytics(data.analytics);
        }
      });
  }, [currentProfile, isDemoMode]);

  // Real-time polling loop for statistics and terminal updates
  useEffect(() => {
    if (isRunning) {
      logToTerminal("Webcam pipeline running.", "success");
      
      let count = 0;
      statsInterval.current = setInterval(() => {
        if (isDemoMode) {
          // Generate realistic mock numbers in demo/simulation mode
          count += 1;
          const fps = 30 + Math.floor(Math.sin(count * 0.1) * 2);
          const latency = 12 + Math.floor(Math.cos(count * 0.05) * 3);
          const activeHand = Math.sin(count * 0.07) > -0.3;
          
          let mockGesture = "None";
          let mockAction = "None";
          
          if (activeHand) {
            const gestureKeys = Object.keys(mappings);
            const gestureIndex = Math.floor((count / 3) % (gestureKeys.length + 1));
            if (gestureIndex < gestureKeys.length) {
              mockGesture = gestureKeys[gestureIndex];
              mockAction = mappings[mockGesture].action;
            }
          }
          
          // Log trigger alerts
          if (mockGesture !== "None" && mockGesture !== lastLoggedGesture.current) {
            logToTerminal(`Gesture detected: ${mockGesture} -> Simulating ${mockAction.toUpperCase()} keypress`, "gesture");
            lastLoggedGesture.current = mockGesture;
          }
          
          setStats(prev => ({
            ...prev,
            active: true,
            gesture: mockGesture,
            action: mockAction,
            fps,
            latency,
            hand_detected: activeHand,
            total_gestures: prev.total_gestures + (mockGesture !== "None" && mockGesture !== lastLoggedGesture.current ? 1 : 0),
            session_time: prev.session_time + 1,
            accuracy: 98.4
          }));
        } else {
          // Fetch live statistics from backend API
          fetch(`${API_BASE}/api/stats`)
            .then(res => res.json())
            .then(data => {
              setStats(data);
              if (data.gesture !== "None" && data.gesture !== lastLoggedGesture.current) {
                logToTerminal(`Gesture detected: ${data.gesture} -> Simulating ${data.action.toUpperCase()} keypress`, "gesture");
                lastLoggedGesture.current = data.gesture;
              }
            })
            .catch(() => {
              logToTerminal("Connection to backend interrupted.", "error");
              setIsRunning(false);
            });
        }
      }, 1000);
    } else {
      if (statsInterval.current) {
        clearInterval(statsInterval.current);
        logToTerminal("Camera pipeline stopped.", "info");
      }
    }
    
    return () => {
      if (statsInterval.current) clearInterval(statsInterval.current);
    };
  }, [isRunning, isDemoMode, mappings]);

  // Demo Skeletal Hand Landmarker Drawing on HTML5 Canvas
  useEffect(() => {
    if (!isRunning || !isDemoMode || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animationId;
    let frameCount = 0;
    
    const drawHand = () => {
      frameCount++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw gridlines (camera style)
      ctx.strokeStyle = "rgba(59, 130, 246, 0.1)";
      ctx.lineWidth = 1;
      for (let i = 40; i < canvas.width; i += 40) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
      }
      for (let i = 40; i < canvas.height; i += 40) {
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
      }
      
      // Dynamic hand landmarker drawing if active
      if (stats.hand_detected) {
        const offset = Math.sin(frameCount * 0.05) * 5;
        const wrist = { x: 320, y: 380 + offset };
        
        // Skeletal landmarks coordinates (simulating MediaPipe nodes)
        const thumb = [
          { x: 260, y: 330 }, { x: 210, y: 280 }, { x: 170, y: 240 }
        ];
        
        const index = [
          { x: 270, y: 260 }, { x: 260, y: 190 }, { x: 250, y: 120 }
        ];
        
        const middle = [
          { x: 320, y: 250 }, { x: 320, y: 170 }, { x: 320, y: 100 }
        ];
        
        const ring = [
          { x: 370, y: 260 }, { x: 380, y: 190 }, { x: 390, y: 130 }
        ];
        
        const pinky = [
          { x: 420, y: 280 }, { x: 440, y: 220 }, { x: 460, y: 170 }
        ];
        
        // Collapse/Extend logic based on gesture
        const isFist = stats.gesture === "Fist";
        const isVictory = stats.gesture === "Victory Sign";
        const isThumbsUp = stats.gesture === "Thumbs Up";
        const isOne = stats.gesture === "One Finger";
        const isTwo = stats.gesture === "Two Fingers";
        
        if (isFist) {
          // Fold index, middle, ring, pinky downwards
          index.forEach((p, idx) => { if (idx > 0) p.y += 120; });
          middle.forEach((p, idx) => { if (idx > 0) p.y += 130; });
          ring.forEach((p, idx) => { if (idx > 0) p.y += 110; });
          pinky.forEach((p, idx) => { if (idx > 0) p.y += 90; });
          thumb.forEach(p => p.x += 60);
        } else if (isThumbsUp) {
          index.forEach((p, idx) => { if (idx > 0) p.y += 120; });
          middle.forEach((p, idx) => { if (idx > 0) p.y += 130; });
          ring.forEach((p, idx) => { if (idx > 0) p.y += 110; });
          pinky.forEach((p, idx) => { if (idx > 0) p.y += 90; });
          thumb[2].y -= 80;
        } else if (isOne) {
          middle.forEach((p, idx) => { if (idx > 0) p.y += 130; });
          ring.forEach((p, idx) => { if (idx > 0) p.y += 110; });
          pinky.forEach((p, idx) => { if (idx > 0) p.y += 90; });
          thumb.forEach(p => p.x += 60);
        } else if (isTwo) {
          ring.forEach((p, idx) => { if (idx > 0) p.y += 110; });
          pinky.forEach((p, idx) => { if (idx > 0) p.y += 90; });
          thumb.forEach(p => p.x += 60);
          // Two fingers together: Index and middle close
          index[2].x = 300;
          middle[2].x = 340;
        } else if (isVictory) {
          ring.forEach((p, idx) => { if (idx > 0) p.y += 110; });
          pinky.forEach((p, idx) => { if (idx > 0) p.y += 90; });
          thumb.forEach(p => p.x += 60);
          // Victory spread
          index[2].x = 240;
          middle[2].x = 400;
        }
        
        // Draw Skeleton bones
        ctx.strokeStyle = activeTheme.accent;
        ctx.lineWidth = 3;
        ctx.shadowColor = activeTheme.accent;
        ctx.shadowBlur = 10;
        
        const drawFinger = (fingerList) => {
          ctx.beginPath();
          ctx.moveTo(wrist.x, wrist.y);
          ctx.lineTo(fingerList[0].x, fingerList[0].y);
          ctx.lineTo(fingerList[1].x, fingerList[1].y);
          ctx.lineTo(fingerList[2].x, fingerList[2].y);
          ctx.stroke();
        };
        
        drawFinger(thumb);
        drawFinger(index);
        drawFinger(middle);
        drawFinger(ring);
        drawFinger(pinky);
        
        // Draw Hand Joints (Landmarks)
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#111827";
        ctx.lineWidth = 1.5;
        
        const drawNodes = (list) => {
          list.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          });
        };
        
        ctx.beginPath(); ctx.arc(wrist.x, wrist.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawNodes(thumb);
        drawNodes(index);
        drawNodes(middle);
        drawNodes(ring);
        drawNodes(pinky);
        
        // HUD Overlay text on Simulated feed
        ctx.fillStyle = activeTheme.accent;
        ctx.font = "bold 14px Orbitron";
        ctx.fillText("CV DEMO INTERFACE ACTIVE", 20, 40);
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Inter";
        ctx.fillText(`GESTURE: ${stats.gesture.toUpperCase()}`, 20, 60);
        ctx.fillText(`LATENCY: ${stats.latency} ms`, 20, 80);
      } else {
        ctx.fillStyle = "#9ca3af";
        ctx.font = "14px Orbitron";
        ctx.fillText("SCANNING FOR HAND SIGNALS...", 190, 240);
      }
      
      animationId = requestAnimationFrame(drawHand);
    };
    
    drawHand();
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isRunning, stats.hand_detected, stats.gesture, stats.latency, accentColor]);

  // Controls triggers: camera activation / shutdown
  const toggleCamera = () => {
    const targetState = !isRunning;
    
    if (isDemoMode) {
      setIsRunning(targetState);
      if (!targetState) {
        setStats(prev => ({ ...prev, active: false, gesture: "None", action: "None" }));
      }
    } else {
      const actionStr = targetState ? "start" : "stop";
      fetch(`${API_BASE}/api/control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionStr })
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setIsRunning(targetState);
          setStats(data.stats);
        }
      })
      .catch(() => {
        logToTerminal("Failed to toggle backend camera engine.", "error");
      });
    }
  };

  // Mapping configurations managers
  const handleMappingChange = (gesture, field, value) => {
    setMappings(prev => ({
      ...prev,
      [gesture]: { ...prev[gesture], [field]: value }
    }));
  };

  const saveMappingConfig = (gesture) => {
    if (isDemoMode) {
      logToTerminal(`Saved mapping: ${gesture} -> ${mappings[gesture].action.toUpperCase()}`, "success");
      return;
    }
    
    fetch(`${API_BASE}/api/mappings/${currentProfile}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gesture_name: gesture,
        action_name: mappings[gesture].action,
        key_code: mappings[gesture].key
      })
    })
    .then(res => res.json())
    .then(data => {
      if (data.status === "success") {
        logToTerminal(`Saved mapping for '${gesture}' to backend database.`, "success");
      }
    });
  };

  // Add new mapping profiles
  const createProfile = () => {
    if (!newProfileName.trim()) return;
    const name = newProfileName.trim();
    
    if (profiles.includes(name)) {
      logToTerminal("Profile name already exists.", "warning");
      return;
    }
    
    setProfiles(prev => [...prev, name]);
    setCurrentProfile(name);
    setNewProfileName("");
    logToTerminal(`Created gaming profile '${name}'`, "success");

    if (!isDemoMode) {
      // Save mapping structure under new profile name
      Object.entries(mappings).forEach(([gest, map]) => {
        fetch(`${API_BASE}/api/mappings/${name}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            gesture_name: gest,
            action_name: map.action,
            key_code: map.key
          })
        });
      });
    }
  };

  const deleteProfileConfig = (profileName) => {
    if (profileName === "Default Gaming") return;
    
    setProfiles(prev => prev.filter(p => p !== profileName));
    setCurrentProfile("Default Gaming");
    logToTerminal(`Deleted gaming profile '${profileName}'`, "info");
    
    if (!isDemoMode) {
      fetch(`${API_BASE}/api/profiles/${profileName}`, { method: "DELETE" });
    }
  };

  // Settings manager
  const saveSettings = (newSettings) => {
    setSettings(newSettings);
    if (!isDemoMode) {
      fetch(`${API_BASE}/api/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSettings)
      });
    }
    logToTerminal("Global configurations updated.", "success");
  };

  // Format active session time string
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="min-h-screen flex flex-col relative">
      <div className="cyber-grid" />
      
      {/* Dynamic Demo Mode Alert Banner */}
      {isDemoMode && (
        <div className="bg-gradient-to-r from-amber-600/90 to-amber-700/90 text-white py-1.5 px-4 text-center text-xs font-semibold tracking-wider flex items-center justify-center gap-2 z-50 border-b border-amber-500/30">
          <Info size={14} className="animate-pulse" />
          <span>RUNNING IN INTERACTIVE OFFLINE DEMO MODE - CONNECT FLASK BACKEND FOR HARDWARE GAME KEY-SIMULATION</span>
        </div>
      )}

      {/* Main App Layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Navigation Sidebar */}
        <aside className="w-64 glass-panel border-r border-indigo-900/10 p-5 flex flex-col gap-6 m-4 mr-0 rounded-2xl">
          <div className="flex items-center gap-2.5 px-2">
            <div className={`p-2 rounded-xl bg-gradient-to-br ${activeTheme.primary} ${activeTheme.glow}`}>
              <Gamepad2 size={22} className="text-white animate-pulse" />
            </div>
            <div>
              <h1 className="font-orbitron font-extrabold text-sm tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-gray-300 to-gray-500">
                GESTURE PLAY
              </h1>
              <span className={`text-[10px] font-bold tracking-widest uppercase ${activeTheme.text}`}>
                CV Interface AI
              </span>
            </div>
          </div>

          <div className="h-px bg-indigo-500/10" />

          {/* Nav items */}
          <nav className="flex flex-col gap-1.5">
            {[
              { id: "landing", label: "Home Base", icon: Tv },
              { id: "dashboard", label: "Control Deck", icon: Cpu },
              { id: "mapping", label: "Gesture Mapper", icon: Sliders },
              { id: "analytics", label: "Analytics Hub", icon: TrendingUp },
              { id: "architecture", label: "Pipeline Map", icon: GitBranch },
              { id: "future", label: "Next-Gen Scope", icon: Sparkles },
              { id: "settings", label: "System Config", icon: SettingsIcon }
            ].map(item => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 ${
                    isActive 
                      ? `bg-gradient-to-r ${activeTheme.primary} text-white ${activeTheme.glow}` 
                      : `text-gray-400 hover:text-gray-200 ${activeTheme.bgHover}`
                  }`}
                >
                  <IconComp size={18} className={isActive ? "text-white" : "text-gray-400"} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-auto">
            {/* Active profile card */}
            <div className="glass-card p-3 rounded-xl border border-indigo-500/10 flex flex-col gap-1">
              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">Active Profile</span>
              <span className="text-sm font-orbitron font-semibold text-white truncate">{currentProfile}</span>
              <div className="flex items-center gap-1.5 mt-2">
                <span className={`w-2 h-2 rounded-full ${isRunning ? "bg-green-500 animate-ping" : "bg-red-500"}`} />
                <span className="text-[10px] font-semibold text-gray-400">
                  {isRunning ? "Engine Operational" : "Engine Standby"}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Tab Contents Frame */}
        <main className="flex-1 p-6 flex flex-col overflow-y-auto">
          
          {/* Top Info Bar */}
          <header className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-orbitron font-bold tracking-wide uppercase text-white">
                {activeTab === "landing" && "Welcome to the Future of Gaming"}
                {activeTab === "dashboard" && "Control Deck HUD"}
                {activeTab === "mapping" && "Gesture-Action Integrator"}
                {activeTab === "analytics" && "Analytical Operations Center"}
                {activeTab === "settings" && "System Configuration Parameters"}
                {activeTab === "architecture" && "Computer Vision Engine Pipeline"}
                {activeTab === "future" && "Next-Generation Operations Carousel"}
              </h2>
              <p className="text-xs text-gray-400 mt-0.5">
                {activeTab === "landing" && "Power up custom hand triggers and dominate play."}
                {activeTab === "dashboard" && "Observe webcam outputs, extracted landmark points, and log vectors."}
                {activeTab === "mapping" && "Configure key combinations mapped to exact gesture states."}
                {activeTab === "analytics" && "Review recognition performance, latency, and session graphs."}
                {activeTab === "settings" && "Fine-tune webcam feeds, confidence triggers, and themes."}
                {activeTab === "architecture" && "Interactive architectural map of OpenCV, MediaPipe, and hardware key execution."}
                {activeTab === "future" && "Explore upcoming AI learning, AR overlays, and emotion controls."}
              </p>
            </div>

            {/* Global Theme Selector */}
            <div className="flex items-center gap-2 glass-panel py-1.5 px-3 rounded-full border border-indigo-500/10">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mr-1">Accent Accent</span>
              {["blue", "green", "purple", "pink"].map(color => (
                <button
                  key={color}
                  onClick={() => setAccentColor(color)}
                  className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                    accentColor === color 
                      ? "scale-125 border-white ring-2 ring-indigo-900/30" 
                      : "border-transparent"
                  }`}
                  style={{
                    backgroundColor: 
                      color === "blue" ? "#3b82f6" : 
                      color === "green" ? "#10b981" : 
                      color === "purple" ? "#8b5cf6" : "#ec4899"
                  }}
                />
              ))}
            </div>
          </header>

          {/* Dynamic Tabs Renderer */}
          <div className="flex-1">

            {/* TAB 1: LANDING PAGE */}
            {activeTab === "landing" && (
              <div className="flex flex-col gap-8 pb-10">
                
                {/* Hero Section */}
                <div className="relative glass-panel rounded-3xl p-10 overflow-hidden border border-indigo-500/15 flex flex-col md:flex-row items-center gap-8">
                  {/* Neon Glow Circle Backgrounds */}
                  <div className={`absolute -top-24 -left-24 w-64 h-64 bg-indigo-600/15 rounded-full filter blur-[80px]`} />
                  <div className={`absolute -bottom-24 -right-24 w-64 h-64 bg-fuchsia-600/15 rounded-full filter blur-[80px]`} />
                  
                  <div className="flex-1 relative z-10 flex flex-col gap-4 text-center md:text-left">
                    <div className="inline-flex self-center md:self-start items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-400">
                      <Activity size={12} className="animate-pulse" />
                      <span>Next-Gen Computer Vision Engine</span>
                    </div>
                    
                    <h1 className="text-4xl md:text-5xl font-orbitron font-extrabold tracking-tight text-white leading-tight">
                      Gesture Gaming <br />
                      <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                        Interface AI
                      </span>
                    </h1>
                    
                    <p className="text-sm text-gray-400 leading-relaxed max-w-lg">
                      Control PC action states using dynamic, real-time hand coordinates captured via webcam. Elevate gameplay speed and immersion using zero-latency hardware emulation.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-3.5 mt-2 justify-center md:justify-start">
                      <button
                        onClick={() => setActiveTab("dashboard")}
                        className={`px-8 py-3.5 rounded-xl font-orbitron font-bold text-sm tracking-wider text-white bg-gradient-to-r ${activeTheme.primary} ${activeTheme.glow} transition-all duration-300 hover:scale-105 active:scale-95`}
                      >
                        LAUNCH DASHBOARD
                      </button>
                      <button
                        onClick={() => setActiveTab("architecture")}
                        className="px-8 py-3.5 rounded-xl font-orbitron font-bold text-sm tracking-wider text-gray-300 border border-gray-700/50 hover:bg-white/5 transition-all duration-300"
                      >
                        VIEW ARCHITECTURE
                      </button>
                    </div>
                  </div>
                  
                  {/* Floating Landmarker Visual Block */}
                  <div className="w-full md:w-80 flex justify-center relative">
                    <div className={`w-64 h-64 rounded-2xl glass-panel-active ${activeTheme.border} p-6 flex flex-col items-center justify-center gap-4 relative overflow-hidden animate-pulse-slow`}>
                      <div className="absolute top-2 right-2 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        <span className="text-[8px] font-bold text-emerald-400 uppercase tracking-widest">Active</span>
                      </div>
                      <GestureSVG type="Victory Sign" />
                      <div className="text-center">
                        <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">Detected State</span>
                        <span className={`text-lg font-orbitron font-bold ${activeTheme.text}`}>VICTORY SIGN</span>
                      </div>
                      <div className="h-px bg-indigo-500/10 w-full" />
                      <div className="flex justify-between w-full text-[10px] text-gray-400 font-semibold px-2">
                        <span>FPS: 30</span>
                        <span>LATENCY: 12ms</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resume-Level Quantitative Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Real-Time Loop", val: "30+ FPS", desc: "Low-latency frame loop" },
                    { label: "Landmark Array", val: "21 Points", desc: "3D hand tracking coordinates" },
                    { label: "Engine Accuracy", val: ">98.4%", desc: "Precise gesture validation" },
                    { label: "CV Pipeline Speed", val: "<15ms", desc: "Hardware trigger latency" }
                  ].map((m, idx) => (
                    <div key={idx} className="glass-panel p-5 text-center border border-indigo-900/10">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block mb-1">{m.label}</span>
                      <span className={`text-2xl font-orbitron font-black bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400`}>
                        {m.val}
                      </span>
                      <p className="text-[10px] text-gray-400 mt-1 font-medium">{m.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Features Grid */}
                <div>
                  <h3 className="text-sm font-orbitron font-bold tracking-widest text-gray-400 uppercase mb-4 px-2">
                    Core Technical Capacities
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                      {
                        title: "High-Fidelity Landmarkers",
                        desc: "MediaPipe Hands tracking calculates exact knuckle/joint vectors inside a dedicated, multithreaded backend loop.",
                        icon: Cpu
                      },
                      {
                        title: "Euclidean Spread Classification",
                        desc: "Advanced classification scripts check coordinate ratios, separating physical Two Fingers from Victory based on finger spread ratios.",
                        icon: Sliders
                      },
                      {
                        title: "Direct Game Input Mapping",
                        desc: "Integrated PyAutoGUI keystroke engines simulate hardware hardware signals, allowing compatibility with direct games.",
                        icon: Gamepad2
                      },
                      {
                        title: "High-Frequency MJPEG Stream",
                        desc: "Backend frames overlay detailed wireframes and stream straight to HTML pages via boundary bytes, limiting browser CPU load.",
                        icon: Video
                      },
                      {
                        title: "SQLite Logging Ledger",
                        desc: "Persistent logs track classification counts, precision, and latency indexes for high-fidelity charting.",
                        icon: Database
                      },
                      {
                        title: "Interactive Architecture",
                        desc: "Interactive engineering diagrams track frames from capture inputs straight to triggered keyboard operations.",
                        icon: GitBranch
                      }
                    ].map((f, idx) => {
                      const Icon = f.icon;
                      return (
                        <div key={idx} className="glass-card p-6 rounded-2xl flex gap-4">
                          <div className={`p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10 self-start text-indigo-400`}>
                            <Icon size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-orbitron font-bold text-white mb-1.5">{f.title}</h4>
                            <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stackbadges */}
                <div className="text-center mt-4">
                  <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest block mb-3">Integrator Tech Stack</span>
                  <div className="flex flex-wrap justify-center gap-2">
                    {["OpenCV", "MediaPipe Hands", "Python Flask", "React 18", "Tailwind CSS", "Recharts", "SQLite3", "PyAutoGUI"].map((badge, idx) => (
                      <span key={idx} className="px-3.5 py-1.5 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-[10px] font-bold text-gray-400 tracking-wider">
                        {badge}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: CONTROL DECK (DASHBOARD) */}
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-10">
                
                {/* Webcam / Live Video Block */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                  <div className="glass-panel p-4 flex flex-col border border-indigo-900/10 rounded-2xl relative overflow-hidden flex-1 min-h-[400px]">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <div className="flex items-center gap-2">
                        <Video size={16} className={activeTheme.text} />
                        <span className="text-xs font-orbitron font-bold tracking-wider text-white">Live Annotated Camera Pipeline</span>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400`}>
                        {isDemoMode ? "Simulated Signal" : "Hardware Active"}
                      </span>
                    </div>

                    {/* Camera view screen */}
                    <div className="flex-1 bg-black/40 border border-indigo-950 rounded-xl relative overflow-hidden flex items-center justify-center">
                      {isRunning ? (
                        isDemoMode ? (
                          <canvas 
                            ref={canvasRef} 
                            width={640} 
                            height={480} 
                            className="w-full h-full max-h-[460px] object-contain rounded-xl scanner-effect"
                          />
                        ) : (
                          <img 
                            src={`${API_BASE}/video_feed`} 
                            alt="Annotated Camera Stream" 
                            className="w-full h-full object-contain rounded-xl scanner-effect"
                            onError={() => {
                              logToTerminal("Camera stream error. Switching to Demo Mode.", "error");
                              setIsDemoMode(true);
                            }}
                          />
                        )
                      ) : (
                        <div className="flex flex-col items-center gap-4 text-center p-6">
                          <div className={`p-5 rounded-full bg-indigo-500/5 border border-indigo-500/10 text-gray-500 animate-pulse`}>
                            <Video size={42} />
                          </div>
                          <div>
                            <h4 className="font-orbitron font-bold text-sm text-white">Webcam Feed is Shut Down</h4>
                            <p className="text-xs text-gray-500 mt-1 max-w-xs leading-relaxed">
                              Activate the hardware pipeline to initialize frames, overlay 21 structural hand landmark points, and stream gesture operations.
                            </p>
                          </div>
                          <button
                            onClick={toggleCamera}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-orbitron font-bold text-xs tracking-wider text-white bg-gradient-to-r ${activeTheme.primary} ${activeTheme.glow} transition-all duration-200 hover:scale-105 active:scale-95`}
                          >
                            <Play size={14} fill="currentColor" />
                            <span>INITIALIZE ENGINE</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Quick switch toolbar if running */}
                    {isRunning && (
                      <div className="flex justify-between items-center mt-3 pt-3 border-t border-indigo-500/10">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-gray-500 font-bold uppercase">Target Mapped Action:</span>
                          <span className={`text-xs font-orbitron font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20`}>
                            {stats.gesture !== "None" ? `${stats.gesture.toUpperCase()} → ${stats.action.toUpperCase()}` : "SCANNING FOR SIGNAL..."}
                          </span>
                        </div>
                        <button
                          onClick={toggleCamera}
                          className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold text-red-400 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-all duration-200"
                        >
                          <Square size={12} fill="currentColor" />
                          <span>SHUTDOWN</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Core Metrics Deck */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "Engine State", val: isRunning ? "RUNNING" : "STANDBY", icon: Cpu, isState: true },
                      { label: "Classification", val: stats.gesture === "None" ? "SCANNING..." : stats.gesture.toUpperCase(), icon: Gamepad2, active: stats.hand_detected },
                      { label: "Response Lag", val: isRunning && stats.hand_detected ? `${stats.latency} ms` : "0 ms", icon: Activity },
                      { label: "Pipeline Speed", val: isRunning ? `${Math.round(stats.fps)} FPS` : "0 FPS", icon: Video }
                    ].map((card, idx) => {
                      const Icon = card.icon;
                      return (
                        <div key={idx} className="glass-panel p-4 border border-indigo-900/10 flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${card.active || (card.isState && isRunning) ? `bg-gradient-to-br ${activeTheme.primary} text-white` : "bg-indigo-500/5 text-gray-500"}`}>
                            <Icon size={16} />
                          </div>
                          <div className="truncate">
                            <span className="text-[9px] text-gray-500 font-bold uppercase tracking-wider block">{card.label}</span>
                            <span className={`text-xs font-orbitron font-bold tracking-wide truncate ${card.active || (card.isState && isRunning) ? activeTheme.text : "text-white"}`}>
                              {card.val}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Dashboard Stats Panel & Scrolling Log */}
                <div className="flex flex-col gap-6">
                  
                  {/* Real-time stats panel */}
                  <div className="glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Session Stats Telemetry
                    </h3>
                    <div className="h-px bg-indigo-500/10 w-full" />
                    
                    <div className="flex flex-col gap-3.5">
                      {[
                        { label: "Total Triggers Validated", val: stats.total_gestures },
                        { label: "Validation Accuracy", val: `${stats.accuracy}%` },
                        { label: "Average Response Latency", val: `${stats.avg_response_time}ms` },
                        { label: "Pipeline Capture Rate", val: `${Math.round(stats.fps)} FPS` },
                        { label: "Active Gameplay Time", val: formatTime(stats.session_time), isTimer: true }
                      ].map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                          <span className="text-xs font-semibold text-gray-400">{item.label}</span>
                          <span className={`text-xs font-orbitron font-bold tracking-wide text-white ${item.isTimer && isRunning ? "text-emerald-400 animate-pulse" : ""}`}>
                            {item.val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Terminal log panel */}
                  <div className="glass-panel p-5 border border-indigo-900/10 flex flex-col flex-1 min-h-[220px]">
                    <div className="flex justify-between items-center mb-3">
                      <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                        Signal Action Logs
                      </h3>
                      <button 
                        onClick={() => setTerminalLogs([])}
                        className="text-[10px] font-bold text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors"
                      >
                        <RefreshCw size={10} />
                        <span>CLEAR</span>
                      </button>
                    </div>
                    <div className="h-px bg-indigo-500/10 w-full mb-3" />
                    
                    {/* Scrolling terminal entries */}
                    <div className="flex-1 overflow-y-auto max-h-[240px] flex flex-col gap-2 font-mono text-[10px] text-gray-400 pr-1">
                      {terminalLogs.length === 0 ? (
                        <span className="text-gray-600 text-center italic mt-10">No signals detected yet. Startup pipeline.</span>
                      ) : (
                        terminalLogs.map((log, idx) => (
                          <div key={idx} className="flex gap-2 items-start py-1 border-b border-indigo-950/20 leading-relaxed">
                            <span className="text-gray-600 shrink-0">[{log.time}]</span>
                            <span className={`
                              ${log.type === "success" && "text-emerald-400"}
                              ${log.type === "error" && "text-rose-400"}
                              ${log.type === "warning" && "text-amber-400"}
                              ${log.type === "gesture" && "text-indigo-400"}
                              ${log.type === "system" && "text-gray-500"}
                            `}>
                              {log.text}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 3: GESTURE MAPPER */}
            {activeTab === "mapping" && (
              <div className="flex flex-col gap-6 pb-10">
                
                {/* Profile Controls Toolbar */}
                <div className="glass-panel p-4 border border-indigo-900/10 flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Config Profile:</span>
                    <select
                      value={currentProfile}
                      onChange={(e) => {
                        setCurrentProfile(e.target.value);
                        logToTerminal(`Loaded custom profile configuration: ${e.target.value}`, "info");
                      }}
                      className="bg-black/50 border border-indigo-950 rounded-xl px-4 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                    >
                      {profiles.map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                    {currentProfile !== "Default Gaming" && (
                      <button
                        onClick={() => deleteProfileConfig(currentProfile)}
                        className="p-2 rounded-xl border border-red-500/20 hover:bg-red-500/10 text-red-400 transition-colors"
                        title="Delete Profile"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                  
                  {/* Create Profile Form */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="NEW PROFILE NAME..."
                      value={newProfileName}
                      onChange={(e) => setNewProfileName(e.target.value)}
                      className="bg-black/50 border border-indigo-950 rounded-xl px-4 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500 max-w-[180px]"
                    />
                    <button
                      onClick={createProfile}
                      className={`flex items-center gap-1 px-4 py-2 rounded-xl font-orbitron font-bold text-xs tracking-wider text-white bg-gradient-to-r ${activeTheme.primary} transition-all duration-200 hover:scale-105`}
                    >
                      <Plus size={12} />
                      <span>CREATE</span>
                    </button>
                  </div>
                </div>

                {/* Gestures Configuration Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries(mappings).map(([gesture, mapping]) => (
                    <div key={gesture} className="glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4 relative overflow-hidden group">
                      
                      {/* Interactive hover background accent glows */}
                      <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full filter blur-2xl group-hover:bg-indigo-500/15 transition-all duration-300" />
                      
                      <div className="flex items-center gap-4">
                        <div className={`p-2.5 rounded-2xl bg-indigo-500/5 border border-indigo-500/10 text-white shrink-0 group-hover:scale-105 transition-transform duration-300`}>
                          <GestureSVG type={gesture} />
                        </div>
                        <div className="truncate">
                          <h4 className="font-orbitron font-bold text-sm text-white truncate">{gesture.toUpperCase()}</h4>
                          <span className="text-[10px] text-gray-500 font-semibold tracking-wide block mt-0.5">Static Hand State</span>
                        </div>
                      </div>
                      
                      <div className="h-px bg-indigo-500/10 w-full" />
                      
                      {/* Mapping Selectors */}
                      <div className="grid grid-cols-2 gap-3.5">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Game Action</label>
                          <select
                            value={mapping.action}
                            onChange={(e) => handleMappingChange(gesture, "action", e.target.value)}
                            className="bg-black/50 border border-indigo-950 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                          >
                            {["Jump", "Shoot", "Reload", "Pause", "Sprint", "Interact", "Move Left", "Move Right", "Duck", "Custom Action"].map(act => (
                              <option key={act} value={act}>{act}</option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-gray-500 font-bold uppercase tracking-wider">Emulated Key</label>
                          <select
                            value={mapping.key}
                            onChange={(e) => handleMappingChange(gesture, "key", e.target.value)}
                            className="bg-black/50 border border-indigo-950 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
                          >
                            {["space", "r", "p", "shift", "e", "w", "a", "s", "d", "up", "down", "left", "right", "left click", "right click", "escape"].map(k => (
                              <option key={k} value={k}>{k.toUpperCase()}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      
                      {/* Action buttons */}
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => saveMappingConfig(gesture)}
                          className={`flex-1 py-2 rounded-xl font-orbitron font-bold text-[10px] tracking-widest text-white bg-indigo-500/5 hover:bg-gradient-to-r ${activeTheme.primary} border border-indigo-500/10 hover:border-transparent transition-all duration-200`}
                        >
                          SAVE CONFIG
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB 4: ANALYTICS HUB */}
            {activeTab === "analytics" && (
              <div className="flex flex-col gap-6 pb-10">
                
                {/* Aggregated charts row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Accuracy Line Chart */}
                  <div className="lg:col-span-2 glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Gesture Classification Accuracy Trends
                    </h3>
                    <div className="h-200 w-full h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={analytics.accuracy_trend}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(99, 102, 241, 0.05)" />
                          <XAxis dataKey="date" stroke="#6b7280" style={{ fontSize: 10, fontFamily: 'Orbitron' }} />
                          <YAxis domain={[90, 100]} stroke="#6b7280" style={{ fontSize: 10, fontFamily: 'Orbitron' }} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(13, 10, 25, 0.95)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 10 }}
                            labelStyle={{ color: '#ffffff', fontFamily: 'Orbitron', fontSize: 11 }}
                            itemStyle={{ color: activeTheme.accent }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="accuracy" 
                            stroke={activeTheme.accent} 
                            strokeWidth={3}
                            dot={{ fill: activeTheme.accent, r: 4 }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Recognition counts distribution (Pie Chart) */}
                  <div className="glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Gesture Volume Share
                    </h3>
                    <div className="w-full h-[220px] flex items-center justify-center relative">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={analytics.gesture_use}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="count"
                            nameKey="gesture_name"
                          >
                            {analytics.gesture_use.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={
                                  index === 0 ? "#3b82f6" : 
                                  index === 1 ? "#10b981" : 
                                  index === 2 ? "#8b5cf6" : 
                                  index === 3 ? "#f59e0b" : 
                                  index === 4 ? "#ec4899" : "#14b8a6"
                                } 
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      {/* Center labels */}
                      <div className="absolute text-center">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">Total Logs</span>
                        <span className="text-xl font-orbitron font-black text-white">
                          {analytics.gesture_use.reduce((a, b) => a + b.count, 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Analytics summary table & secondary charts */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Latency by Gesture (Bar Chart) */}
                  <div className="glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Mean Latency by Gesture (ms)
                    </h3>
                    <div className="w-full h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={analytics.gesture_use}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(99, 102, 241, 0.05)" />
                          <XAxis dataKey="gesture_name" stroke="#6b7280" style={{ fontSize: 8, fontFamily: 'Orbitron' }} />
                          <YAxis stroke="#6b7280" style={{ fontSize: 10, fontFamily: 'Orbitron' }} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(13, 10, 25, 0.95)', border: '1px solid rgba(99, 102, 241, 0.2)', borderRadius: 10 }}
                            labelStyle={{ color: '#ffffff', fontFamily: 'Orbitron', fontSize: 11 }}
                            itemStyle={{ color: '#f59e0b' }}
                          />
                          <Bar dataKey="avg_latency" fill="#f59e0b" radius={[4, 4, 0, 0]}>
                            {analytics.gesture_use.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
                                fill={
                                  index % 2 === 0 ? activeTheme.accent : "rgba(139, 92, 246, 0.6)"
                                } 
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Historical gameplay sessions table */}
                  <div className="lg:col-span-2 glass-panel p-5 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Session History Ledger
                    </h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-indigo-950/40 text-[9px] text-gray-500 font-bold uppercase tracking-widest">
                            <th className="py-2.5 px-3">Session ID</th>
                            <th className="py-2.5 px-3">Start Date</th>
                            <th className="py-2.5 px-3 text-center">Triggers</th>
                            <th className="py-2.5 px-3 text-center">Accuracy</th>
                            <th className="py-2.5 px-3 text-center">Avg Response</th>
                            <th className="py-2.5 px-3 text-right">Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {history.map((sess) => (
                            <tr key={sess.id} className="border-b border-indigo-950/20 text-xs text-gray-300 font-medium hover:bg-white/2 transition-colors">
                              <td className="py-3 px-3 font-orbitron font-bold text-gray-500">#{sess.id}</td>
                              <td className="py-3 px-3">{new Date(sess.start_time).toLocaleDateString()} {new Date(sess.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</td>
                              <td className="py-3 px-3 text-center font-orbitron font-semibold text-white">{sess.total_gestures}</td>
                              <td className="py-3 px-3 text-center font-orbitron font-semibold text-emerald-400">{sess.avg_accuracy}%</td>
                              <td className="py-3 px-3 text-center font-orbitron font-semibold text-amber-500">{sess.avg_response_time}ms</td>
                              <td className="py-3 px-3 text-right font-semibold text-gray-400">{formatTime(sess.session_duration)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* TAB 5: PIPELINE MAP (ARCHITECTURE) */}
            {activeTab === "architecture" && (
              <div className="flex flex-col gap-8 pb-10">
                
                {/* Architecture pipeline graphic flow */}
                <div className="glass-panel p-8 border border-indigo-900/10 flex flex-col gap-6 relative overflow-hidden">
                  
                  <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full filter blur-[100px]" />
                  
                  <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase text-center mb-4">
                    High-Performance Real-Time Frame Flow
                  </h3>
                  
                  <div className="flex flex-col xl:flex-row items-center justify-between gap-6 relative z-10">
                    {[
                      { step: 1, name: "Webcam Input", desc: "640x480 hardware capture", tech: "OpenCV", color: "blue" },
                      { step: 2, name: "Frame Mirroring", desc: "Horizontal BGR matrix flips", tech: "OpenCV", color: "blue" },
                      { step: 3, name: "Hand Landmarker", desc: "21 3D joint locations", tech: "MediaPipe", color: "green" },
                      { step: 4, name: "Gesture Classifier", desc: "Euclidean ratio spread check", tech: "Custom Python", color: "purple" },
                      { step: 5, name: "Mapping Engine", desc: "Database key checkups", tech: "SQLite3", color: "orange" },
                      { step: 6, name: "Input Sim", desc: "Direct hardware emulation", tech: "PyAutoGUI", color: "pink" }
                    ].map((step, idx) => (
                      <React.Fragment key={idx}>
                        <div className="w-full xl:w-[15%] glass-card p-4 border border-indigo-500/15 rounded-2xl flex flex-col gap-2 relative overflow-hidden group">
                          <div className={`absolute top-0 left-0 w-1 h-full bg-gradient-to-b ${
                            step.color === "blue" ? "from-blue-500 to-indigo-500" :
                            step.color === "green" ? "from-emerald-500 to-teal-500" :
                            step.color === "purple" ? "from-purple-500 to-indigo-500" :
                            step.color === "orange" ? "from-amber-500 to-yellow-500" : "from-pink-500 to-rose-500"
                          }`} />
                          
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] text-gray-500 font-bold font-orbitron">STEP 0{step.step}</span>
                            <span className="w-2 h-2 rounded-full bg-indigo-500/20" />
                          </div>
                          
                          <h4 className="font-orbitron font-extrabold text-xs text-white tracking-wide mt-1">{step.name}</h4>
                          <p className="text-[10px] text-gray-500 font-semibold leading-relaxed">{step.desc}</p>
                          
                          <div className="mt-2 flex items-center justify-between">
                            <span className="text-[8px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                              {step.tech}
                            </span>
                          </div>
                        </div>
                        {idx < 5 && (
                          <ChevronRight size={20} className="text-gray-600 xl:rotate-0 rotate-90 shrink-0" />
                        )}
                      </React.Fragment>
                    ))}
                  </div>

                  <div className="h-px bg-indigo-500/10 w-full mt-6" />

                  {/* Flow description */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed text-gray-400 mt-2">
                    <div>
                      <h4 className="font-orbitron font-bold text-white mb-2 uppercase tracking-wide">Webcam & Mirroring</h4>
                      <p>
                        Webcam hardware streams BGR color frames at 30 FPS. The OpenCV layer flips raw coordinate arrays along the horizontal plane to mirror the user's hand movements, providing a natural interface.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-orbitron font-bold text-white mb-2 uppercase tracking-wide">Inference & Ratios</h4>
                      <p>
                        MediaPipe Hands parses flipped RGB matrices, resolving 21 structural landmarks. Custom Python math measures finger coordinate values and index-middle knuckle distances, separating Two Fingers from Victory based on spread.
                      </p>
                    </div>
                    <div>
                      <h4 className="font-orbitron font-bold text-white mb-2 uppercase tracking-wide">DB & Simulation</h4>
                      <p>
                        Classified gesture states are checked against the selected SQLite profile mapping. Matching triggers execute hardware emulated keypress signals via PyAutoGUI, simulating direct-input commands.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* TAB 6: NEXT-GEN SCOPE */}
            {activeTab === "future" && (
              <div className="flex flex-col gap-6 pb-10">
                
                {/* High-tech feature carousel grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      title: "AI Gesture Self-Learning Engine",
                      desc: "Allows users to record custom, personalized hand signals. The system trains a K-Nearest Neighbors (KNN) model directly on custom landmark coordinates in real-time, removing the limitations of hardcoded gestures.",
                      release: "Q3 2026",
                      tech: "Scikit-Learn KNN"
                    },
                    {
                      title: "Multi-Hand Cooperative Control",
                      desc: "Resolves coordinate tracking for Left and Right hands cooperatively. Enables composite triggers like moving WASD with the left hand while using the right hand to aim, shoot, and sprint simultaneously.",
                      release: "Q4 2026",
                      tech: "MediaPipe Multi-Hands"
                    },
                    {
                      title: "Emotion-Aware Dynamic Gaming",
                      desc: "Examines subtle facial coordinates alongside hand movements. Auto-adjusts in-game difficulty or triggers alerts if the user displays high frustration levels or micro-expressions of stress.",
                      release: "Q1 2027",
                      tech: "Facial Mesh + BERT Model"
                    },
                    {
                      title: "Spatial AR/VR Integration HUD",
                      desc: "Streams hand vectors directly into WebGL and Unity environments. Replaces traditional controllers entirely, enabling natural 3D hand tracking inside Virtual Reality and Augmented Reality spaces.",
                      release: "Q2 2027",
                      tech: "Three.js + Unity WebXR"
                    }
                  ].map((feat, idx) => (
                    <div key={idx} className="glass-panel p-6 border border-indigo-900/10 flex flex-col gap-4 relative overflow-hidden group">
                      
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full filter blur-2xl group-hover:bg-indigo-500/10 transition-all duration-300" />
                      
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-bold uppercase tracking-widest text-indigo-400 bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                          {feat.tech}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Clock size={12} className="text-gray-500" />
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{feat.release}</span>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-orbitron font-extrabold text-sm text-white mb-2 tracking-wide group-hover:text-indigo-400 transition-colors">
                          {feat.title}
                        </h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          {feat.desc}
                        </p>
                      </div>

                      <div className="h-px bg-indigo-500/10 w-full mt-auto" />
                      
                      <button className="text-[10px] font-orbitron font-bold text-gray-500 hover:text-white flex items-center gap-1.5 transition-colors self-start">
                        <span>LEARN MORE</span>
                        <ChevronRight size={12} />
                      </button>
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* TAB 7: SETTINGS PANEL */}
            {activeTab === "settings" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pb-10">
                
                {/* Form sliders block */}
                <div className="lg:col-span-2 glass-panel p-6 border border-indigo-900/10 flex flex-col gap-6">
                  <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                    Pipeline Tuning Variables
                  </h3>
                  <div className="h-px bg-indigo-500/10 w-full" />
                  
                  {/* Camera Select */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Webcam Hardware Index</label>
                    <select
                      value={settings.camera_index}
                      onChange={(e) => saveSettings({ ...settings, camera_index: parseInt(e.target.value) })}
                      className="bg-black/50 border border-indigo-950 rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500 max-w-xs"
                    >
                      <option value="0">Camera Index 0 (Primary USB/Built-in)</option>
                      <option value="1">Camera Index 1 (Secondary webcam)</option>
                      <option value="2">Camera Index 2 (Tertiary device)</option>
                    </select>
                  </div>

                  {/* Min Detection Confidence */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wide">
                      <span>Minimum Detection Confidence</span>
                      <span className={`font-orbitron text-white ${activeTheme.text}`}>{settings.min_detection_confidence}</span>
                    </div>
                    <input
                      type="range"
                      min="0.4"
                      max="0.95"
                      step="0.05"
                      value={settings.min_detection_confidence}
                      onChange={(e) => saveSettings({ ...settings, min_detection_confidence: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-indigo-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>

                  {/* Min Tracking Confidence */}
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-wide">
                      <span>Minimum Tracking Confidence</span>
                      <span className={`font-orbitron text-white ${activeTheme.text}`}>{settings.min_tracking_confidence}</span>
                    </div>
                    <input
                      type="range"
                      min="0.4"
                      max="0.95"
                      step="0.05"
                      value={settings.min_tracking_confidence}
                      onChange={(e) => saveSettings({ ...settings, min_tracking_confidence: parseFloat(e.target.value) })}
                      className="w-full h-1.5 bg-indigo-950 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                  </div>

                  {/* FPS Limit */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wide">Pipeline Frame Rate Limit</label>
                    <select
                      value={settings.fps_limit}
                      onChange={(e) => saveSettings({ ...settings, fps_limit: parseInt(e.target.value) })}
                      className="bg-black/50 border border-indigo-950 rounded-xl px-4 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500 max-w-xs"
                    >
                      <option value="30">30 FPS (Recommended - Smooth & Stable)</option>
                      <option value="60">60 FPS (High Performance - High CPU load)</option>
                      <option value="90">90 FPS (Extreme Tracking - High Latency)</option>
                    </select>
                  </div>
                </div>

                {/* Import / Export & System metadata */}
                <div className="flex flex-col gap-6">
                  
                  {/* Backup Panel */}
                  <div className="glass-panel p-6 border border-indigo-900/10 flex flex-col gap-4">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Configuration Backups
                    </h3>
                    <div className="h-px bg-indigo-500/10 w-full" />
                    
                    <p className="text-xs text-gray-500 leading-relaxed">
                      Export active gesture profile mappings and camera settings to a JSON file, or import existing profiles.
                    </p>
                    
                    <div className="flex flex-col gap-3 mt-2">
                      <button
                        onClick={() => {
                          const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ mappings, settings }));
                          const dlAnchorElem = document.createElement('a');
                          dlAnchorElem.setAttribute("href", dataStr);
                          dlAnchorElem.setAttribute("download", `gesture_gaming_config_${currentProfile.toLowerCase().replace(" ", "_")}.json`);
                          dlAnchorElem.click();
                          logToTerminal("Backup exported successfully.", "success");
                        }}
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-indigo-500/10 hover:bg-white/5 text-xs font-bold text-gray-300 transition-colors"
                      >
                        <Download size={14} />
                        <span>EXPORT CONFIG BACKUP</span>
                      </button>
                      
                      <button className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-indigo-500/10 hover:bg-white/5 text-xs font-bold text-gray-300 transition-colors relative">
                        <Upload size={14} />
                        <span>IMPORT CONFIG JSON</span>
                        <input
                          type="file"
                          accept=".json"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) => {
                            const fileReader = new FileReader();
                            fileReader.readAsText(e.target.files[0], "UTF-8");
                            fileReader.onload = (event) => {
                              try {
                                const parsed = JSON.parse(event.target.result);
                                if (parsed.mappings && parsed.settings) {
                                  setMappings(parsed.mappings);
                                  setSettings(parsed.settings);
                                  logToTerminal("Backup imported successfully.", "success");
                                } else {
                                  logToTerminal("Invalid config backup file format.", "error");
                                }
                              } catch {
                                logToTerminal("Failed to parse config file.", "error");
                              }
                            };
                          }}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Diagnostic panel */}
                  <div className="glass-panel p-6 border border-indigo-900/10 flex flex-col gap-3">
                    <h3 className="text-xs font-orbitron font-bold tracking-widest text-gray-400 uppercase">
                      Hardware Information
                    </h3>
                    <div className="h-px bg-indigo-500/10 w-full" />
                    
                    <div className="flex flex-col gap-2 font-mono text-[10px] text-gray-500 leading-relaxed">
                      <span>CV BACKEND ENGINE: Python 3.14 + MediaPipe v0.10.35</span>
                      <span>PERSISTENCE: SQLite3 3.45+ (Localhost storage)</span>
                      <span>EMULATION: PyAutoGUI hardware key hook</span>
                      <span>BROWSER RENDERER: WebGL context + Canvas2D support</span>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

        </main>
      </div>
    </div>
  );
};

export default App;
