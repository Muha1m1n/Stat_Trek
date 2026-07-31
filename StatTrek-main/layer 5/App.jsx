import React, { useState, useEffect } from "react";
import { 
  Compass, 
  MapPin, 
  AlertTriangle, 
  Users, 
  Camera, 
  CheckCircle, 
  Calendar, 
  Map as MapIcon, 
  Search, 
  ArrowLeft, 
  Info, 
  CloudLightning, 
  Thermometer, 
  Wind, 
  Droplets, 
  Lock, 
  User,
  Shield,
  Clock,
  Navigation,
  Check,
  ArrowUpRight,
  Sun,
  Moon,
  Download,
  Trash2,
  Wifi,
  WifiOff
} from "lucide-react";
import { TRAILS_DATA, INITIAL_CHECKINS, INITIAL_REPORTS } from "../layer 1/mockData";
import { computeCrowdLevel, getQuietestTrails } from "../layer 2/crowdEngine";
import { getTrailWeather } from "../layer 2/weather";
import TrailMap from "../layer 3/TrailMap";
import WeatherWidget from "../layer 4/WeatherWidget";
import { 
  downloadTrail, 
  removeDownloadedTrail, 
  isTrailDownloaded, 
  getDownloadedPackage, 
  queueOfflineCheckin, 
  syncPendingCheckins, 
  getPendingCheckins 
} from "../features/offline-maps/offlineService";
import { TRANSPORT_DATA } from "../features/transportation/transportData";
import RideShareBoard from "../features/transportation/RideShareBoard";

// Preset photos for hikers to "upload" easily in the prototype
const PHOTO_PRESETS = [
  {
    name: "Meadow Meadow",
    url: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Alpine Peak & Valley",
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Glacier Lake",
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Snowy Basin",
    url: "https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&w=800&q=80"
  },
  {
    name: "Wooded Stream Bridge",
    url: "https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=800&q=80"
  }
];

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem("stattrek_theme") || "light");
  const [isOffline, setIsOffline] = useState(() => localStorage.getItem("stattrek_offline_mode") === "true");
  const [downloadedIds, setDownloadedIds] = useState([]);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Sync offline simulated state
  useEffect(() => {
    localStorage.setItem("stattrek_offline_mode", isOffline ? "true" : "false");
  }, [isOffline]);

  // Load downloaded ids on mount
  useEffect(() => {
    const checkDownloads = () => {
      try {
        const saved = localStorage.getItem("stattrek_offline_trails");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setDownloadedIds(parsed.map(pkg => pkg.trail.id));
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    checkDownloads();
  }, []);

  // Check pending check-ins queue
  useEffect(() => {
    setPendingSyncCount(getPendingCheckins().length);
  }, []);

  // Sync background handler when going back online
  useEffect(() => {
    if (!isOffline && pendingSyncCount > 0) {
      const handler = (pending) => {
        setCheckins(prev => {
          const updated = [pending, ...prev];
          localStorage.setItem("stattrek_checkins", JSON.stringify(updated));
          return updated;
        });
      };
      const syncedCount = syncPendingCheckins(handler);
      if (syncedCount > 0) {
        setPendingSyncCount(0);
      }
    }
  }, [isOffline, pendingSyncCount]);

  useEffect(() => {
    localStorage.setItem("stattrek_theme", theme);
    if (theme === "dark") {
      document.body.classList.add("theme-dark");
      document.body.classList.remove("theme-sunlight"); // Clean up old keys
    } else {
      document.body.classList.remove("theme-dark");
      document.body.classList.remove("theme-sunlight");
    }
  }, [theme]);

  // State from LocalStorage or seed data
  const [checkins, setCheckins] = useState(() => {
    try {
      const saved = localStorage.getItem("stattrek_checkins");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing checkins from localStorage", e);
    }
    return INITIAL_CHECKINS;
  });

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem("stattrek_reports");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error("Error parsing reports from localStorage", e);
    }
    return INITIAL_REPORTS;
  });

  // Navigation: "explorer" | "map" | "safety"
  const [activeTab, setActiveTab] = useState("explorer");
  
  // Selected Trail detail view (null means home directory view)
  const [selectedTrailId, setSelectedTrailId] = useState(null);
  
  // Weather state for selected trail
  const [weatherData, setWeatherData] = useState(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [weatherError, setWeatherError] = useState(false);

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [inSeasonOnly, setInSeasonOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState("default"); // "default", "quiet", "distance", "elevation"

  // User input states for forms
  const [checkInGroupSize, setCheckInGroupSize] = useState(2);
  const [checkInSuccess, setCheckInSuccess] = useState(false);
  const [detailTab, setDetailTab] = useState("overview");

  const [reportName, setReportName] = useState("");
  const [reportNote, setReportNote] = useState("");
  const [reportCondition, setReportCondition] = useState("clear");
  const [reportPhotoIndex, setReportPhotoIndex] = useState(0);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Persist edits to localStorage
  useEffect(() => {
    localStorage.setItem("stattrek_checkins", JSON.stringify(checkins));
  }, [checkins]);

  useEffect(() => {
    localStorage.setItem("stattrek_reports", JSON.stringify(reports));
  }, [reports]);

  // Load weather when a trail is selected (respecting offline mode)
  useEffect(() => {
    if (!selectedTrailId) {
      setWeatherData(null);
      return;
    }
    const trail = TRAILS_DATA.find(t => t.id === selectedTrailId);
    if (!trail) return;

    setLoadingWeather(true);
    setWeatherError(false);

    if (isOffline) {
      const pkg = getDownloadedPackage(selectedTrailId);
      if (pkg && pkg.cachedWeather) {
        setWeatherData(pkg.cachedWeather);
      } else {
        setWeatherData({
          temp: "--",
          condition: "Offline (No Cached Weather)",
          humidity: "--",
          windSpeed: "--",
          forecast: [],
          isRealData: false
        });
      }
      setLoadingWeather(false);
    } else {
      getTrailWeather(trail)
        .then(data => {
          setWeatherData(data);
          setLoadingWeather(false);
        })
        .catch(() => {
          setWeatherError(true);
          setLoadingWeather(false);
        });
    }
  }, [selectedTrailId, isOffline]);

  // Compute live trails data with crowd levels merged
  const processedTrails = TRAILS_DATA.map(trail => {
    const crowdInfo = computeCrowdLevel(trail.id, checkins);
    const trailReports = reports.filter(r => r.trailId === trail.id);
    const latestReport = trailReports.sort((a, b) => new Date(b.dateSubmitted) - new Date(a.dateSubmitted))[0] || null;
    
    return {
      ...trail,
      crowdInfo,
      latestReport,
      reportsCount: trailReports.length
    };
  });

  // Filter & Sort implementation
  const filteredTrails = processedTrails.filter(trail => {
    const matchesSearch = trail.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          trail.region.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDifficulty = difficultyFilter === "All" || trail.difficulty === difficultyFilter;
    
    const currentMonthName = new Date().toLocaleString("en-US", { month: "long" });
    const matchesSeason = !inSeasonOnly || trail.best_months.includes(currentMonthName);

    return matchesSearch && matchesDifficulty && matchesSeason;
  });

  // Sorting
  const sortedTrails = [...filteredTrails].sort((a, b) => {
    if (sortOrder === "quiet") {
      const levelWeights = { Low: 1, Medium: 2, High: 3 };
      const diff = levelWeights[a.crowdInfo.level] - levelWeights[b.crowdInfo.level];
      if (diff !== 0) return diff;
      return a.crowdInfo.count - b.crowdInfo.count;
    }
    if (sortOrder === "distance") {
      return b.distance_km - a.distance_km;
    }
    if (sortOrder === "elevation") {
      return b.max_altitude_m - a.max_altitude_m;
    }
    return 0; // Default ordering
  });

  const selectedTrail = processedTrails.find(t => t.id === selectedTrailId);

  // Form Submit Handlers
  const handleCheckInSubmit = (e) => {
    e.preventDefault();
    if (!selectedTrailId) return;

    if (isOffline) {
      queueOfflineCheckin(selectedTrailId, checkInGroupSize, weatherData?.condition || "Clear");
      setPendingSyncCount(prev => prev + 1);
      setCheckInSuccess(true);
      setTimeout(() => setCheckInSuccess(false), 4000);
      return;
    }

    const newCheckIn = {
      id: "c_" + Date.now(),
      trailId: selectedTrailId,
      timestamp: new Date().toISOString(),
      groupSize: Number(checkInGroupSize),
      weatherCondition: weatherData?.condition || "Clear"
    };

    setCheckins(prev => [newCheckIn, ...prev]);
    setCheckInSuccess(true);
    setTimeout(() => setCheckInSuccess(false), 4000);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!selectedTrailId || !reportName.trim() || !reportNote.trim()) return;

    const newReport = {
      id: "r_" + Date.now(),
      trailId: selectedTrailId,
      userName: reportName,
      note: reportNote,
      dateSubmitted: new Date().toISOString(),
      conditionTag: reportCondition,
      photoUrl: PHOTO_PRESETS[reportPhotoIndex].url
    };

    setReports(prev => [newReport, ...prev]);
    setReportName("");
    setReportNote("");
    setReportSuccess(true);
    setTimeout(() => setReportSuccess(false), 4000);
  };

  // Aggregated dashboard figures
  const totalHikersCount = checkins
    .filter(c => {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      return new Date(c.timestamp) >= sevenDaysAgo;
    })
    .reduce((sum, c) => sum + c.groupSize, 0);

  const quietTrailsCount = processedTrails.filter(t => t.crowdInfo.level === "Low").length;

  return (
    <div className="app-container" style={{ maxWidth: "1400px", margin: "0 auto" }}>
      {/* Top Navbar Header */}
      <header className="glass-panel" style={{ padding: "20px", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "25px", flexWrap: "wrap", gap: "15px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ background: theme === "dark" ? "rgba(255,255,255,0.05)" : "#ffffff", border: "2px solid #000000", padding: "8px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: theme === "dark" ? "none" : "3px 3px 0px #000000" }}>
            <svg width="54" height="42" viewBox="0 0 120 90" style={{ color: "var(--color-text-primary)" }}>
              {/* Mountain Gap Yellow Fill */}
              <path 
                d="M 30 75 L 45 45 L 55 60 L 70 25 L 80 55 L 88 40 L 94 50 L 88 52 L 80 68 L 70 50 L 55 75 L 45 60 Z" 
                fill="#fde047" 
              />
              {/* Back Mountain Line */}
              <path 
                d="M 10 75 L 30 75 L 45 45 L 55 60 L 70 25 L 80 55 L 88 40 L 94 50 L 110 20" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="6" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              {/* Front Mountain Line */}
              <path 
                d="M 30 75 L 45 60 L 55 75 L 70 50 L 80 68 L 94 50" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="6" 
                strokeLinecap="round" 
                strokeLinejoin="round" 
              />
              {/* Node Dots */}
              <circle cx="30" cy="75" r="7.5" fill="currentColor" />
              <circle cx="45" cy="45" r="7.5" fill="currentColor" />
              <circle cx="88" cy="40" r="7.5" fill="currentColor" />
              <circle cx="94" cy="50" r="7.5" fill="currentColor" />
              <circle cx="110" cy="20" r="7.5" fill="currentColor" />
              <circle cx="80" cy="68" r="7.5" fill="currentColor" />
            </svg>
          </div>
          <div>
            <h1 style={{ 
              fontSize: "1.6rem", 
              fontWeight: "800", 
              background: theme === "dark" ? "linear-gradient(to right, #f8fafc, #7dd3fc)" : "none", 
              WebkitBackgroundClip: theme === "dark" ? "text" : "unset", 
              WebkitTextFillColor: theme === "dark" ? "transparent" : "unset",
              color: "var(--color-text-primary)"
            }}>StatTrek</h1>
            <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem" }}>Alpine Safety, Live Crowdsourcing & Trail Coordination</p>
          </div>
        </div>

        {/* Global Statistics Indicators */}
        <div style={{ display: "flex", gap: "15px", flexWrap: "wrap" }}>
          <div className="glass-panel" style={{ padding: "8px 16px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
            <Users size={16} className="text-sky-400" style={{ color: "var(--accent-glacier)" }} />
            <div>
              <p style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "var(--color-text-muted)", fontWeight: 700 }}>Hikers This Week</p>
              <p style={{ fontSize: "1rem", fontWeight: 700 }}>{totalHikersCount} reported</p>
            </div>
          </div>
          <div className="glass-panel" style={{ padding: "8px 16px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "10px" }}>
            <Compass size={16} style={{ color: "var(--accent-forest-light)" }} />
            <div>
              <p style={{ fontSize: "0.65rem", textTransform: "uppercase", color: "var(--color-text-muted)", fontWeight: 700 }}>Quiet / Secluded Trails</p>
              <p style={{ fontSize: "1rem", fontWeight: 700, color: "var(--accent-forest-light)" }}>{quietTrailsCount} active</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs & Theme Toggle */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <nav style={{ display: "flex", gap: "8px" }}>
            <button 
              className={`btn-secondary ${activeTab === "explorer" && !selectedTrailId ? "btn-primary" : ""}`}
              style={{ padding: "8px 16px", fontSize: "0.9rem" }}
              onClick={() => { setSelectedTrailId(null); setActiveTab("explorer"); }}
            >
              <Compass size={16} /> Explore Trails
            </button>
            <button 
              className={`btn-secondary ${activeTab === "map" ? "btn-primary" : ""}`}
              style={{ padding: "8px 16px", fontSize: "0.9rem" }}
              onClick={() => { setSelectedTrailId(null); setActiveTab("map"); }}
            >
              <MapIcon size={16} /> Global Crowd Map
            </button>
            <button 
              className={`btn-secondary ${activeTab === "safety" ? "btn-primary" : ""}`}
              style={{ padding: "8px 16px", fontSize: "0.9rem" }}
              onClick={() => { setSelectedTrailId(null); setActiveTab("safety"); }}
            >
              <Shield size={16} /> Permits & SOS
            </button>
          </nav>
          
          <button 
            className={`theme-toggle-btn ${isOffline ? "offline-active" : ""}`}
            style={{ 
              borderColor: isOffline ? "var(--accent-safety)" : "",
              color: isOffline ? "var(--accent-safety)" : "",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}
            onClick={() => setIsOffline(prev => !prev)}
            title={isOffline ? "You are Offline (Simulated). Click to go Online." : "You are Online. Click to simulate Offline Mode."}
          >
            {isOffline ? <WifiOff size={20} style={{ color: "var(--accent-safety)" }} /> : <Wifi size={20} />}
            {pendingSyncCount > 0 && (
              <span style={{ 
                background: "var(--accent-safety)", 
                color: "#fff", 
                borderRadius: "50%", 
                width: "16px", 
                height: "16px", 
                fontSize: "10px", 
                display: "flex", 
                alignItems: "center", 
                justifyContent: "center",
                fontWeight: "bold"
              }}>
                {pendingSyncCount}
              </span>
            )}
          </button>

          <button 
            className="theme-toggle-btn"
            onClick={() => setTheme(prev => prev === "dark" ? "light" : "dark")}
            title={theme === "dark" ? "Switch to Sunlight High-Contrast Theme" : "Switch to Dark Alpine Theme"}
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main>
        {/* TRAIL DETAIL VIEW */}
        {selectedTrailId && selectedTrail ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
            {/* Back Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px", width: "100%" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <button className="btn-secondary" style={{ padding: "8px 16px" }} onClick={() => setSelectedTrailId(null)}>
                  <ArrowLeft size={16} /> Back to Explorer
                </button>
                {downloadedIds.includes(selectedTrail.id) ? (
                  <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                    <span 
                      className="badge badge-moderate" 
                      style={{ 
                        fontSize: "0.8rem", 
                        padding: "6px 12px", 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "6px",
                        fontWeight: 700 
                      }}
                    >
                      <Check size={14} /> Available Offline
                    </span>
                    <button 
                      onClick={() => {
                        removeDownloadedTrail(selectedTrail.id);
                        setDownloadedIds(prev => prev.filter(id => id !== selectedTrail.id));
                      }}
                      className="btn-secondary"
                      style={{ padding: "8px", color: "var(--accent-safety)", borderColor: "rgba(249, 115, 22, 0.2)" }}
                      title="Remove Offline Cache"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => {
                      downloadTrail(selectedTrail, weatherData);
                      setDownloadedIds(prev => [...prev, selectedTrail.id]);
                    }}
                    className="btn-secondary"
                    style={{ padding: "8px 12px", fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "6px" }}
                    title="Download Trail for Offline Use"
                  >
                    <Download size={14} /> Download Offline Package
                  </button>
                )}
              </div>
              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <MapPin size={16} style={{ color: "var(--accent-glacier)" }} />
                <span style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)" }}>Starting from <strong>{selectedTrail.starting_point}</strong></span>
              </div>
            </div>

            {isOffline && downloadedIds.includes(selectedTrail.id) && (
              <div style={{ background: "rgba(249, 115, 22, 0.08)", border: "1px solid rgba(249, 115, 22, 0.2)", padding: "12px 20px", borderRadius: "10px", display: "flex", alignItems: "center", gap: "10px", color: "var(--accent-safety)", fontSize: "0.85rem", width: "100%" }}>
                <WifiOff size={16} />
                <span><strong>Simulated Offline Mode:</strong> Viewing offline package downloaded on {new Date(getDownloadedPackage(selectedTrail.id)?.downloadedAt).toLocaleDateString()}. Map renders cached coordinates.</span>
              </div>
            )}

            {isOffline && !downloadedIds.includes(selectedTrail.id) ? (
              <div className="glass-panel" style={{ padding: "80px 20px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px", marginTop: "20px", width: "100%" }}>
                <WifiOff size={48} style={{ color: "var(--accent-safety)", strokeWidth: 1.5 }} />
                <div>
                  <h3 style={{ fontSize: "1.4rem", fontWeight: "700", marginBottom: "8px", color: "var(--color-text-primary)" }}>Trail Data Unavailable Offline</h3>
                  <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem", maxWidth: "500px", margin: "0 auto", lineHeight: "1.6" }}>
                    You are currently in Simulated Offline Mode, and this trail has not been downloaded. Please toggle Offline Mode off, and click the <strong>"Download Offline Package"</strong> button on this trail to make it available offline.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {/* Trail Title Banner */}
                <div className="glass-panel" style={{ padding: "24px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: "4px", backgroundColor: selectedTrail.difficulty === "Strenuous" ? "var(--accent-safety)" : selectedTrail.difficulty === "Moderate" ? "#34d399" : "var(--accent-glacier)" }}></div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "15px" }}>
                <div>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                    <span className={`badge badge-${selectedTrail.difficulty.toLowerCase()}`}>{selectedTrail.difficulty}</span>
                    <span className={`badge ${selectedTrail.crowdInfo.level === "High" ? "badge-high" : selectedTrail.crowdInfo.level === "Medium" ? "badge-medium" : "badge-low"}`}>
                      Crowd: {selectedTrail.crowdInfo.level}
                    </span>
                  </div>
                  <h2 style={{ fontSize: "2rem", fontWeight: "800", color: "#ffffff", marginBottom: "4px" }}>{selectedTrail.name}</h2>
                  <p style={{ color: "var(--color-text-secondary)", fontSize: "0.95rem" }}>{selectedTrail.region} &bull; Max Altitude: {selectedTrail.max_altitude_m}m</p>
                </div>
                <div style={{ display: "flex", gap: "15px", textAlign: "right" }}>
                  <div>
                    <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Distance</p>
                    <p style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--accent-glacier)" }}>{selectedTrail.distance_km} km</p>
                  </div>
                  <div style={{ width: "1px", backgroundColor: "var(--border-color)" }}></div>
                  <div>
                    <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Duration</p>
                    <p style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--accent-forest-light)" }}>{selectedTrail.duration_days} Days</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Row 1: Map & Weather Grid */}
            <div className="detail-grid-row1 mobile-stack">
              {/* Map */}
              <div className="glass-panel" style={{ overflow: "hidden", display: "flex", flexDirection: "column", height: "420px" }}>
                <div style={{ padding: "12px 20px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                    <MapIcon size={16} style={{ color: "var(--accent-forest-light)" }} /> Route Map & Key Waypoints
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>Interactive &bull; Hover points</span>
                </div>
                <div style={{ flexGrow: 1 }}>
                  <TrailMap trail={selectedTrail} theme={theme} />
                </div>
              </div>

              {/* Weather Widget */}
              <WeatherWidget 
                loadingWeather={loadingWeather} 
                weatherData={weatherData} 
                selectedTrail={selectedTrail} 
                theme={theme}
              />
            </div>

            {/* Row 2 Tabs Navigation */}
            <div style={{ display: "flex", gap: "8px", marginBottom: "15px", flexWrap: "wrap" }}>
              <button 
                onClick={() => setDetailTab("overview")}
                className={`btn ${detailTab === "overview" ? "btn-primary" : "btn-secondary"}`}
                style={{ flex: 1, minWidth: "140px", padding: "10px 15px", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                📖 Overview & Permits
              </button>
              <button 
                onClick={() => setDetailTab("safety")}
                className={`btn ${detailTab === "safety" ? "btn-primary" : "btn-secondary"}`}
                style={{ flex: 1, minWidth: "140px", padding: "10px 15px", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                🛡️ Safety Guidelines
              </button>
              <button 
                onClick={() => setDetailTab("transport")}
                className={`btn ${detailTab === "transport" ? "btn-primary" : "btn-secondary"}`}
                style={{ flex: 1, minWidth: "140px", padding: "10px 15px", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
              >
                🚗 Transport & Ride Share
              </button>
            </div>

            {/* Row 2: Details Content Panel */}
            <div className="detail-grid-row2" style={{ display: "block" }}>
              {detailTab === "overview" && (
                <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "8px" }}>Overview</h3>
                    <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem", lineHeight: "1.6" }}>{selectedTrail.description}</p>
                  </div>
                  <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
                      <Lock size={16} style={{ color: "var(--accent-safety)" }} /> Permits & Clearances Required
                    </h3>
                    <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem", lineHeight: "1.5", marginBottom: "8px" }}>{selectedTrail.permit_details}</p>
                    {selectedTrail.permit_required ? (
                      <div style={{ background: "rgba(249, 115, 22, 0.08)", border: theme === "dark" ? "1px solid rgba(249, 115, 22, 0.2)" : "2px solid #ea580c", padding: "10px", borderRadius: "8px", fontSize: "0.8rem", color: theme === "dark" ? "var(--accent-safety-light)" : "#7c2d12" }}>
                        <strong>Important:</strong> Do not attempt this trail without permit approval. Checkpoints at the trailhead will turn hikers away.
                      </div>
                    ) : (
                      <div style={{ background: "rgba(16, 185, 129, 0.08)", border: theme === "dark" ? "1px solid rgba(16, 185, 129, 0.2)" : "2px solid #059669", padding: "10px", borderRadius: "8px", fontSize: "0.8rem", color: theme === "dark" ? "var(--accent-forest-light)" : "#064e3b" }}>
                        <strong>Notice:</strong> This trail is free of mandatory online forest department booking. However, register details at the local police post.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {detailTab === "safety" && (
                <div className="glass-panel" style={{ padding: "20px" }}>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "15px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Shield size={16} style={{ color: "var(--accent-forest-light)" }} /> Safety & Navigation Guidelines
                  </h3>
                  <ul style={{ paddingLeft: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    {selectedTrail.safety_guidelines.map((rule, index) => (
                      <li key={index} style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: "1.5" }}>{rule}</li>
                    ))}
                    <li style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: "1.5" }}>
                      Always tell a local guide or homestay manager your exact return time prior to setting out.
                    </li>
                    <li style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", lineHeight: "1.5" }}>
                      Pack out all plastic wrappers and garbage to safeguard these delicate alpine environments.
                    </li>
                  </ul>
                </div>
              )}

              {detailTab === "transport" && (
                <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
                      🚗 Trailhead Transportation Guide
                    </h3>
                    <p style={{ color: "var(--color-text-secondary)", fontSize: "0.9rem", lineHeight: "1.6" }}>
                      Plan your access route from Srinagar to the trail starting point. Note these standard travel times and cab prices:
                    </p>
                    
                    {TRANSPORT_DATA[selectedTrail.id] ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "15px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "15px" }} className="mobile-grid-1">
                          <div style={{ background: "rgba(0,0,0,0.02)", border: "1px solid var(--border-color)", padding: "12px", borderRadius: "8px" }} className="theme-dark-border">
                            <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "4px" }}>Recommended Access Route</p>
                            <p style={{ fontSize: "0.85rem", fontWeight: 600, margin: 0 }}>{TRANSPORT_DATA[selectedTrail.id].routeSummary}</p>
                            
                            <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginTop: "10px", marginBottom: "4px" }}>Route Advisory</p>
                            <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", margin: 0 }}>{TRANSPORT_DATA[selectedTrail.id].advisory}</p>
                          </div>
                          
                          <div style={{ background: "rgba(0,0,0,0.02)", border: "1px solid var(--border-color)", padding: "12px", borderRadius: "8px", display: "flex", flexDirection: "column", gap: "10px" }} className="theme-dark-border">
                            <div>
                              <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "2px" }}>Shared Cab Est.</p>
                              <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--accent-forest-light)", margin: 0 }}>{TRANSPORT_DATA[selectedTrail.id].sharedPriceEst}</p>
                            </div>
                            <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "8px" }}>
                              <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "2px" }}>Private Cab (Sumo) Est.</p>
                              <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--accent-safety)", margin: 0 }}>{TRANSPORT_DATA[selectedTrail.id].privatePriceEst}</p>
                            </div>
                          </div>
                        </div>

                        <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
                          <h4 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "10px" }}>📇 Vetted Mountain Taxi Operators</h4>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }} className="mobile-grid-1">
                            {TRANSPORT_DATA[selectedTrail.id].drivers.map((drv, i) => (
                              <div key={i} className="theme-dark-card-bg" style={{ border: "2px solid #000000", padding: "10px", borderRadius: "6px", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#ffffff", boxShadow: "2px 2px 0px #000000" }}>
                                <div>
                                  <p style={{ fontWeight: 800, fontSize: "0.85rem", margin: "0 0 2px 0" }}>{drv.name}</p>
                                  <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", margin: "0 0 2px 0" }}>Vehicle: {drv.vehicle}</p>
                                  <p style={{ fontSize: "0.65rem", color: "var(--color-text-secondary)", margin: 0 }}>Service: {drv.region}</p>
                                </div>
                                <a href={`tel:${drv.phone}`} className="btn btn-secondary" style={{ fontSize: "0.7rem", padding: "4px 8px", fontWeight: 700 }}>Call</a>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>No taxi price estimations listed for this trail.</p>
                    )}
                  </div>

                  <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
                    <RideShareBoard trailId={selectedTrail.id} />
                  </div>
                </div>
              )}
            </div>

            {/* Row 3: Crowd Level Estimation Dial & Interactive Forms */}
            <div className="detail-grid-row3 mobile-stack">
              
              {/* Crowd coordination center */}
              <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "6px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Users size={16} style={{ color: "var(--accent-glacier)" }} /> Crowd Coordination Center
                  </h3>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)", marginBottom: "15px" }}>Privacy-aggregated trekker check-ins helps prevent trail congestion.</p>
                  
                  {/* Big indicator card */}
                  <div style={{ background: theme === "dark" ? "rgba(15, 23, 42, 0.4)" : "rgba(0,0,0,0.04)", border: theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000", padding: "20px", borderRadius: "12px", textAlign: "center", marginBottom: "15px" }}>
                    <p style={{ fontSize: "0.7rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700, marginBottom: "5px" }}>Current Foot Traffic Level</p>
                    <span 
                      className={`badge badge-${selectedTrail.crowdInfo.level.toLowerCase()}`}
                      style={{ 
                        fontSize: "1.2rem", 
                        padding: "4px 16px",
                        display: "inline-block"
                      }}
                    >
                      {selectedTrail.crowdInfo.level}
                    </span>
                    <p style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", marginTop: "12px", lineHeight: "1.4" }}>
                      {selectedTrail.crowdInfo.details}
                    </p>
                  </div>
                </div>

                {/* Submit check-in form */}
                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "8px" }}>Going to this trail? Check in!</h4>
                  <form onSubmit={handleCheckInSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div>
                      <label style={{ fontSize: "0.75rem", color: "var(--color-text-secondary)", display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                        <span>Total Group Size</span>
                        <span style={{ color: "var(--accent-glacier)", fontWeight: 700 }}>{checkInGroupSize} hiker(s)</span>
                      </label>
                      <input 
                        type="range" 
                        min="1" 
                        max="20" 
                        value={checkInGroupSize}
                        onChange={(e) => setCheckInGroupSize(e.target.value)}
                        className="glass-slider"
                      />
                    </div>
                    <button type="submit" className="btn-primary" style={{ width: "100%", justifyContent: "center", padding: "8px" }}>
                      <CheckCircle size={16} /> Submit Check-In
                    </button>
                    {checkInSuccess && (
                      <p style={{ fontSize: "0.75rem", color: isOffline ? "var(--accent-safety)" : "#34d399", textAlign: "center", display: "flex", alignItems: "center", gap: "4px", justifyContent: "center" }}>
                        <Check size={12} /> {isOffline ? "Connection offline. Check-in queued locally!" : "Successfully checked in. Thank you for contributing!"}
                      </p>
                    )}
                  </form>
                </div>
              </div>

              {/* Hiker reports & Visual logs */}
              <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div>
                  <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "15px", display: "flex", alignItems: "center", gap: "8px" }}>
                    <Camera size={16} style={{ color: "var(--accent-forest-light)" }} /> Crowdsourced Condition Updates
                  </h3>
                  
                  {/* Photo reports grid feed */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", maxHeight: "350px", overflowY: "auto", paddingRight: "5px" }} className="mobile-stack">
                    {reports.filter(r => r.trailId === selectedTrailId).map((report) => (
                      <div key={report.id} className="glass-panel" style={{ background: theme === "dark" ? "rgba(15, 23, 42, 0.3)" : "#ffffff", border: theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000", overflow: "hidden", borderRadius: "10px", display: "flex", flexDirection: "column" }}>
                        <div style={{ height: "110px", width: "100%", overflow: "hidden", position: "relative" }}>
                          <img 
                            src={report.photoUrl} 
                            alt="Trail report" 
                            style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                          />
                          <span 
                            className={`badge badge-${report.conditionTag === "clear" ? "low" : report.conditionTag === "snow" ? "easy" : report.conditionTag === "muddy" ? "medium" : "high"}`}
                            style={{ 
                              position: "absolute", 
                              bottom: "8px", 
                              left: "8px", 
                              fontSize: "0.6rem"
                            }}
                          >
                            {report.conditionTag}
                          </span>
                        </div>
                        <div style={{ padding: "10px", flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                          <p style={{ fontSize: "0.75rem", color: "var(--color-text-primary)", lineHeight: "1.4", fontStyle: "italic", marginBottom: "8px" }}>
                            "{report.note}"
                          </p>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.65rem", color: "var(--color-text-muted)", borderTop: "1px solid var(--border-color)", paddingTop: "6px" }}>
                            <span style={{ display: "flex", alignItems: "center", gap: "2px" }}><User size={10} /> {report.userName}</span>
                            <span>{new Date(report.dateSubmitted).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                    {reports.filter(r => r.trailId === selectedTrailId).length === 0 && (
                      <div style={{ gridColumn: "1 / -1", padding: "40px 0", textAlign: "center", color: "var(--color-text-muted)", fontSize: "0.85rem" }}>
                        No photo reports submitted yet for this trail. Be the first to submit!
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit report form */}
                <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "12px" }}>Submit Current Trail Condition Report</h4>
                  <form onSubmit={handleReportSubmit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }} className="mobile-stack">
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <input 
                        type="text" 
                        placeholder="Your Name" 
                        value={reportName}
                        onChange={(e) => setReportName(e.target.value)}
                        className="glass-input" 
                        required 
                        style={{ fontSize: "0.85rem" }}
                      />
                      <select 
                        value={reportCondition}
                        onChange={(e) => setReportCondition(e.target.value)}
                        className="glass-input"
                        style={{ fontSize: "0.85rem" }}
                      >
                        <option value="clear">Condition: Clear & Safe</option>
                        <option value="snow">Condition: Snow Accumulation</option>
                        <option value="muddy">Condition: Muddy / Slippery</option>
                        <option value="blocked">Condition: Path Blocked / High Streams</option>
                      </select>
                      <div>
                        <span style={{ fontSize: "0.7rem", color: "var(--color-text-secondary)", display: "block", marginBottom: "4px" }}>Attach Visual Report Photo:</span>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {PHOTO_PRESETS.map((p, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setReportPhotoIndex(idx)}
                              style={{ 
                                flex: 1, 
                                height: "36px", 
                                borderRadius: "4px", 
                                overflow: "hidden", 
                                border: reportPhotoIndex === idx ? "2px solid var(--accent-glacier)" : theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000",
                                cursor: "pointer",
                                opacity: reportPhotoIndex === idx ? 1 : 0.6
                              }}
                              title={p.name}
                            >
                              <img src={p.url} alt="Preset visual choice" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <textarea 
                        placeholder="Share details on trail conditions, snow melting levels, creek safety, guides, water availability..."
                        value={reportNote}
                        onChange={(e) => setReportNote(e.target.value)}
                        className="glass-input"
                        required
                        style={{ height: "80px", fontSize: "0.85rem", resize: "none" }}
                      />
                      <button type="submit" className="btn-primary" style={{ justifyContent: "center", padding: "8px" }}>
                        <Camera size={16} /> Submit Visual Update
                      </button>
                      {reportSuccess && (
                        <p style={{ fontSize: "0.75rem", color: "#34d399", textAlign: "center", display: "flex", alignItems: "center", gap: "4px", justifyContent: "center" }}>
                          <Check size={12} /> Visual report posted to community dashboard!
                        </p>
                      )}
                    </div>
                  </form>
                </div>

              </div>
            </div>
          </>
        )}
      </div>
        ) : activeTab === "explorer" ? (
          /* EXPLORER DIRECTORY TAB */
          <div className="dashboard-grid mobile-stack">
            
            {/* Left side: Directory & Filters */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              
              {/* Filter Dashboard panel */}
              <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "15px" }}>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                  
                  {/* Search */}
                  <div style={{ position: "relative", flexGrow: 1 }}>
                    <Search size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--color-text-muted)" }} />
                    <input 
                      type="text" 
                      placeholder="Search treks by name, region..." 
                      className="glass-input" 
                      style={{ paddingLeft: "36px", width: "100%" }}
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
 
                  {/* Difficulty selector */}
                  <select 
                    className="glass-input" 
                    value={difficultyFilter} 
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    style={{ minWidth: "120px" }}
                  >
                    <option value="All">All Difficulties</option>
                    <option value="Easy">Easy</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Strenuous">Strenuous</option>
                  </select>
 
                  {/* Sort order selector */}
                  <select 
                    className="glass-input" 
                    value={sortOrder} 
                    onChange={(e) => setSortOrder(e.target.value)}
                    style={{ minWidth: "140px" }}
                  >
                    <option value="default">Sort: Default</option>
                    <option value="quiet">Sort: Quietest First</option>
                    <option value="distance">Sort: Longest distance</option>
                    <option value="elevation">Sort: Highest elevation</option>
                  </select>
                </div>
 
                {/* Extra switches */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--border-color)", paddingTop: "10px" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.85rem" }}>
                    <input 
                      type="checkbox" 
                      checked={inSeasonOnly}
                      onChange={(e) => setInSeasonOnly(e.target.checked)}
                      style={{ width: "16px", height: "16px", accentColor: "var(--accent-forest)" }}
                    />
                    <span>Show only in-season treks ({new Date().toLocaleString("en-US", { month: "long" })})</span>
                  </label>
                  <span style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    Showing <strong>{sortedTrails.length}</strong> of {TRAILS_DATA.length} trails
                  </span>
                </div>
              </div>
 
              {/* Main Directory Cards list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {sortedTrails.map((trail) => {
                  return (
                    <div key={trail.id} className="glass-panel glass-panel-interactive trail-card mobile-stack">
                      <div style={{ position: "absolute", top: 0, left: 0, height: "100%", width: "4px", backgroundColor: trail.difficulty === "Strenuous" ? "var(--accent-safety)" : trail.difficulty === "Moderate" ? "#34d399" : "var(--accent-glacier)" }}></div>
                      
                      <div style={{ flex: 1, paddingRight: "20px" }}>
                        <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "8px", flexWrap: "wrap" }}>
                          <span className={`badge badge-${trail.difficulty.toLowerCase()}`}>{trail.difficulty}</span>
                          <span className={`badge badge-${trail.crowdInfo.level.toLowerCase()}`}>
                            Crowd: {trail.crowdInfo.level}
                          </span>
                          <span className="season-badge">
                            ☀️ {trail.season}
                          </span>
                          {trail.latestReport && (
                            <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                              <Clock size={12} /> Updated {new Date(trail.latestReport.dateSubmitted).toLocaleDateString()}
                            </span>
                          )}
                        </div>
 
                        <h3 style={{ fontSize: "1.3rem", fontWeight: "700", color: "var(--color-text-primary)", marginBottom: "4px" }}>{trail.name}</h3>
                        <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem", marginBottom: "10px" }}>
                          {trail.region} &bull; Starting from <strong>{trail.starting_point}</strong>
                        </p>
                        
                        <p style={{ color: "var(--color-text-muted)", fontSize: "0.85rem", lineClamp: 2, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", lineHeight: "1.4" }}>
                          {trail.description}
                        </p>
                      </div>
 
                      {/* Right metadata and buttons */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between", minWidth: "160px", gap: "15px" }} className="mobile-full-width">
                        <div style={{ display: "flex", gap: "15px", textAlign: "right" }} className="mobile-align-left">
                          <div>
                            <p style={{ fontSize: "0.6rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Distance</p>
                            <p style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--accent-glacier)" }}>{trail.distance_km} km</p>
                          </div>
                          <div>
                            <p style={{ fontSize: "0.6rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Duration</p>
                            <p style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--accent-forest-light)" }}>{trail.duration_days} Days</p>
                          </div>
                          <div>
                            <p style={{ fontSize: "0.6rem", color: "var(--color-text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Altitude</p>
                            <p style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--color-text-primary)" }}>{trail.max_altitude_m}m</p>
                          </div>
                        </div>
 
                        <button 
                          onClick={() => setSelectedTrailId(trail.id)}
                          className="btn-primary" 
                          style={{ width: "100%", justifyContent: "center", padding: "8px 12px", fontSize: "0.85rem" }}
                        >
                          Details & Live Conditions <ArrowUpRight size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {sortedTrails.length === 0 && (
                  <div className="glass-panel" style={{ padding: "40px", textAlign: "center" }}>
                    <AlertTriangle size={32} style={{ color: "var(--accent-safety)", margin: "0 auto 10px auto" }} />
                    <p style={{ fontWeight: 600 }}>No matching trails found</p>
                    <p style={{ color: "var(--color-text-secondary)", fontSize: "0.85rem", marginTop: "4px" }}>Try adjusting your search keywords, difficulty, or season checkbox filters.</p>
                  </div>
                )}
              </div>
            </div>
 
            {/* Right side: Quiet Trails Guide & Quick Map */}
            <div style={{ display: "flex", flexDirection: "column", gap: "25px" }}>
              {/* Quiet Trails Alert Panel */}
              <div className="glass-panel" style={{ padding: "20px", borderLeft: "4px solid var(--accent-forest-light)" }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "4px", color: "var(--accent-forest-light)", display: "flex", alignItems: "center", gap: "8px" }}>
                  <Navigation size={18} /> Escape the Overcrowding
                </h3>
                <p style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)", marginBottom: "15px", lineHeight: "1.4" }}>
                  Avoid busy clusters in Gulmarg/Sonamarg. Consider checking out these quiet, secluded alternatives for a wilderness hike this week:
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {getQuietestTrails(processedTrails, checkins).slice(0, 3).map((quietTrail) => (
                    <div 
                      key={quietTrail.id}
                      onClick={() => setSelectedTrailId(quietTrail.id)}
                      className="glass-panel-interactive quiet-trail-card"
                      style={{ 
                        display: "flex", 
                        justifyContent: "space-between", 
                        alignItems: "center", 
                        padding: "8px 12px", 
                        borderRadius: "8px"
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: "0.85rem", display: "block" }}>{quietTrail.name}</strong>
                        <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)" }}>{quietTrail.region}</span>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span className="badge badge-low" style={{ fontSize: "0.65rem" }}>Low Crowd</span>
                        <span style={{ fontSize: "0.75rem", color: "var(--accent-glacier)", display: "block", marginTop: "2px" }}>{quietTrail.distance_km}km</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
 
              {/* Sidebar Mini Overview Map */}
              <div className="glass-panel" style={{ overflow: "hidden", display: "flex", flexDirection: "column", height: "350px" }}>
                <div style={{ padding: "10px 15px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Kashmir Trail Network Overview</span>
                  <span className="badge badge-low" style={{ fontSize: "0.6rem" }}>Live Pins</span>
                </div>
                <div style={{ flexGrow: 1 }}>
                  <TrailMap allTrails={processedTrails} showAll={true} onTrailClick={(id) => setSelectedTrailId(id)} theme={theme} />
                </div>
              </div>
            </div>
 
          </div>
        ) : activeTab === "map" ? (
          /* GLOBAL CROWD MAP TAB */
          <div className="glass-panel" style={{ overflow: "hidden", display: "flex", flexDirection: "column", height: "650px" }}>
            <div style={{ padding: "15px 20px", borderBottom: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
              <div>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
                  <MapIcon size={18} style={{ color: "var(--accent-glacier)" }} /> Live Crowd Heatmap Overview
                </h3>
                <p style={{ fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>Showing all trailheads colored by aggregate checker check-ins and seasonal heuristics</p>
              </div>
              <div style={{ display: "flex", gap: "12px" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.75rem" }}><span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#34d399" }}></span> Low Crowd</span>
                <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.75rem" }}><span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#f59e0b" }}></span> Medium Crowd</span>
                <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.75rem" }}><span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "50%", backgroundColor: "#f87171" }}></span> High Crowd</span>
              </div>
            </div>
            <div style={{ flexGrow: 1 }}>
              <TrailMap allTrails={processedTrails} showAll={true} onTrailClick={(id) => setSelectedTrailId(id)} theme={theme} />
            </div>
          </div>
        ) : (
          /* SAFETY & PERMITS TAB */
          <div className="safety-grid mobile-stack">
            
            {/* Guide to permits */}
            <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px", color: "var(--accent-glacier)" }}>
                  <Lock size={18} /> Official Permit Registration Processes
                </h3>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: "1.6", marginBottom: "12px" }}>
                  Most high-altitude alpine treks in Jammu & Kashmir route through wildlife sanctuaries, dense reserve forests, or regions close to international borders (Line of Control). Permits are mandatory for safety tracking.
                </p>
              </div>
 
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div style={{ padding: "12px", background: theme === "dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.04)", borderRadius: "10px", border: theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "4px" }}>1. J&K Forest Department Permits</strong>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: "1.4" }}>
                    Required for forest crossings like Tarsar-Marsar, Kashmir Great Lakes, and Gangbal. Applications are filled out online via the official J&K single window forest booking portal.
                  </p>
                </div>
                <div style={{ padding: "12px", background: theme === "dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.04)", borderRadius: "10px", border: theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "4px" }}>2. Local Police & Army Registrations</strong>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: "1.4" }}>
                    Even after securing forest permits, you must register group lists and carry original copies of your Aadhaar card/Passport at the Army checkpoints situated along trails like Sonamarg (Shitkadi) and Naranag.
                  </p>
                </div>
                <div style={{ padding: "12px", background: theme === "dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.04)", borderRadius: "10px", border: theme === "dark" ? "1px solid var(--border-color)" : "2px solid #000000" }}>
                  <strong style={{ display: "block", fontSize: "0.9rem", marginBottom: "4px" }}>3. Inner Line Permit (ILP)</strong>
                  <p style={{ fontSize: "0.8rem", color: "var(--color-text-muted)", lineHeight: "1.4" }}>
                    For border valleys like Gurez (Patalwan Lake), non-residents must obtain an Inner Line Permit from the Bandipora District Commissioner office. Multiple checkpoint inspections will take place.
                  </p>
                </div>
              </div>
            </div>
 
            {/* Emergency Contacts & SOS */}
            <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "20px" }}>
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px", color: "var(--accent-safety-light)" }}>
                  <AlertTriangle size={18} /> SOS & Mountain Rescue Directory
                </h3>
                <p style={{ fontSize: "0.9rem", color: "var(--color-text-secondary)", lineHeight: "1.6", marginBottom: "15px" }}>
                  Cellular networks (including post-paid) do not work on almost any of these trails beyond the trailheads. Prepare coordinates, maps, and safety contact points ahead of departure.
                </p>
              </div>
 
              {/* SOS phone list */}
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 600 }}>Tourism Department Helpline</span>
                  <span style={{ color: "var(--accent-glacier)" }}>1800-103-0808</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 600 }}>SDRF Mountain Rescue Team</span>
                  <span style={{ color: "var(--accent-glacier)" }}>+91-194-2452222</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 600 }}>Pahalgam Tourism Office</span>
                  <span style={{ color: "var(--accent-glacier)" }}>+91-1936-243224</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 600 }}>Sonamarg Police Checkpost</span>
                  <span style={{ color: "var(--accent-glacier)" }}>+91-194-2415053</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                  <span style={{ fontWeight: 600 }}>Naranag Forest Range Office</span>
                  <span style={{ color: "var(--accent-glacier)" }}>+91-194-2260262</span>
                </div>
              </div>
 
              {/* Critical advice alert */}
              <div style={{ background: theme === "dark" ? "rgba(239, 68, 68, 0.08)" : "rgba(239, 68, 68, 0.05)", border: theme === "dark" ? "1px solid rgba(239, 68, 68, 0.2)" : "2px solid #991b1b", padding: "12px", borderRadius: "10px", fontSize: "0.8rem", color: theme === "dark" ? "#f87171" : "#991b1b", lineHeight: "1.4" }}>
                <strong>Rescue Preparedness:</strong> J&K High-Altitude rescue response times can take up to 24–48 hours due to terrain accessibility. Never hike alone, always hire registered local horsemen/guides from Union stands, and pack standard high-altitude first-aid gear.
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
