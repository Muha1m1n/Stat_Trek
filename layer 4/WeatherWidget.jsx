import React from "react";
import { CloudLightning, Clock, Wind, Droplets, Thermometer } from "lucide-react";

/**
 * Layer 4 UI Component: High-Altitude Weather Widget
 * Renders elevation forecast adjustments based on lapse rates.
 */
export default function WeatherWidget({ loadingWeather, weatherData, selectedTrail, theme }) {
  if (!selectedTrail) return null;

  return (
    <div className="glass-panel" style={{ padding: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between", height: "420px" }}>
      <div>
        <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "15px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "10px" }}>
          <CloudLightning size={16} style={{ color: "var(--accent-glacier)" }} /> Trail Head Weather
        </h3>
        {loadingWeather ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <Clock className="animate-spin" size={24} style={{ margin: "0 auto 10px auto", color: "var(--accent-glacier)" }} />
            <p style={{ fontSize: "0.85rem", color: "var(--color-text-secondary)" }}>Simulating elevation microclimate...</p>
          </div>
        ) : weatherData ? (
          <div>
            {/* Big Temp Row */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <div>
                <p style={{ fontSize: "2.4rem", fontWeight: 800 }}>{weatherData.temp}°C</p>
                <p style={{ fontSize: "0.9rem", textTransform: "capitalize", color: "var(--accent-glacier)", fontWeight: 600 }}>{weatherData.condition}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <span className="badge badge-easy">
                  {selectedTrail.max_altitude_m > 3500 ? "High Altitude" : "Valley Level"}
                </span>
              </div>
            </div>

            {/* Stats list */}
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}><Wind size={14} /> Wind Speed</span>
                <span style={{ fontWeight: 600 }}>{weatherData.windSpeed} km/h</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}><Droplets size={14} /> Humidity</span>
                <span style={{ fontWeight: 600 }}>{weatherData.humidity}%</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                <span style={{ color: "var(--color-text-secondary)", display: "flex", alignItems: "center", gap: "6px" }}><Thermometer size={14} /> Lapse Factor</span>
                <span style={{ fontWeight: 600, color: "var(--accent-safety)" }}>-6.5°C per 1000m</span>
              </div>
            </div>
          </div>
        ) : (
          <p style={{ color: "var(--accent-safety)", fontSize: "0.85rem" }}>Weather information unavailable.</p>
        )}
      </div>

      {/* 5-Day Forecast mini block */}
      {weatherData && (
        <div style={{ borderTop: "1px solid var(--border-color)", paddingTop: "15px" }}>
          <p style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "var(--color-text-muted)", fontWeight: 700, marginBottom: "8px" }}>Elevation Forecast</p>
          <div style={{ display: "flex", justifyContent: "space-between", gap: "4px" }}>
            {weatherData.forecast.slice(1).map((f, i) => (
              <div key={i} style={{ flex: 1, textAlign: "center", background: theme === "dark" ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.05)", border: theme === "dark" ? "none" : "1px solid rgba(0,0,0,0.1)", padding: "6px", borderRadius: "6px", fontSize: "0.75rem" }}>
                <p style={{ color: "var(--color-text-muted)" }}>{f.day}</p>
                <p style={{ fontWeight: 700, margin: "2px 0" }}>{f.temp}°C</p>
                <p style={{ fontSize: "0.6rem", color: "var(--accent-glacier)", textOverflow: "ellipsis", overflow: "hidden", whiteSpace: "nowrap" }}>{f.condition}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
