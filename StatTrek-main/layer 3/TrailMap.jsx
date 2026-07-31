import React, { useEffect, useRef } from "react";
import L from "leaflet";

/**
 * Leaflet map wrapper that renders route waypoints or overview maps.
 * Uses a premium Dark theme tile layer matching PeakPath's alpine styling.
 */
export default function TrailMap({ trail, allTrails, activeTrailId, onTrailClick, showAll = false, theme = "dark" }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const tileLayerRef = useRef(null);
  const markersGroupRef = useRef(null);
  const polylineRef = useRef(null);

  useEffect(() => {
    // Initialize Leaflet map instance
    if (!mapInstanceRef.current && mapContainerRef.current) {
      mapInstanceRef.current = L.map(mapContainerRef.current, {
        center: [34.3, 75.1], // Kashmir trekking range center coordinates
        zoom: 9,
        zoomControl: true,
        scrollWheelZoom: true
      });

      // Add tile layer
      const initialUrl = theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

      tileLayerRef.current = L.tileLayer(initialUrl, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: "abcd",
        maxZoom: 18
      }).addTo(mapInstanceRef.current);

      markersGroupRef.current = L.featureGroup().addTo(mapInstanceRef.current);
    }

    return () => {
      // Destructor cleanup to prevent map container re-init errors in hot-reloads
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update tile layer URL dynamically when theme changes
  useEffect(() => {
    if (mapInstanceRef.current && tileLayerRef.current) {
      const url = theme === "dark"
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
      tileLayerRef.current.setUrl(url);
    }
  }, [theme]);

  // Sync markers and routes when props change
  useEffect(() => {
    if (!mapInstanceRef.current || !markersGroupRef.current) return;

    // Clear previous overlays
    markersGroupRef.current.clearLayers();
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const map = mapInstanceRef.current;

    // Helper to generate premium neon glow indicator dots instead of default blue pins
    const createMarkerIcon = (color, size = 12) => {
      return L.divIcon({
        html: `<span style="background-color: ${color}; width: ${size}px; height: ${size}px; border: 2px solid #ffffff; border-radius: 50%; display: block; box-shadow: 0 0 10px ${color}"></span>`,
        className: "custom-map-dot",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
      });
    };

    if (showAll && allTrails) {
      // Dashboard map: Show all trailhead pins colored by crowd levels
      const bounds = [];
      
      allTrails.forEach(t => {
        const { lat, lng } = t.coordinates;
        bounds.push([lat, lng]);

        let color = "#38bdf8"; // default sky blue
        if (t.crowdInfo) {
          if (t.crowdInfo.level === "High") color = "#f87171"; // Red-orange
          else if (t.crowdInfo.level === "Medium") color = "#f59e0b"; // Amber
          else color = "#34d399"; // Emerald Green
        }

        const marker = L.marker([lat, lng], {
          icon: createMarkerIcon(color, 16)
        });

        const popupContent = `
          <div style="font-family: 'Inter', sans-serif; padding: 4px; min-width: 140px;">
            <h4 style="margin: 0 0 2px 0; color: ${theme === "sunlight" ? "#000000" : "#ffffff"}; font-size: 13px; font-weight:600;">${t.name}</h4>
            <p style="margin: 0 0 6px 0; color: ${theme === "sunlight" ? "#4b5563" : "#94a3b8"}; font-size: 11px;">${t.region}</p>
            <div style="display: flex; gap: 4px; align-items: center; margin-bottom: 8px;">
              <span style="font-size: 9px; padding: 1px 4px; border-radius: 3px; background: ${theme === "sunlight" ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.06)"}; color: ${theme === "sunlight" ? "#1e293b" : "#cbd5e1"};">${t.difficulty}</span>
              <span style="font-size: 9px; padding: 1px 4px; border-radius: 3px; background: ${color}20; color: ${color}; border: 1px solid ${color}30; font-weight:600;">${t.crowdInfo?.level || "Low"} Crowd</span>
            </div>
            <button id="map-btn-${t.id}" style="width: 100%; border: ${theme === "sunlight" ? "2px solid #000000" : "none"}; background: ${theme === "sunlight" ? "#000000" : "#059669"}; color: ${theme === "sunlight" ? "#fde047" : "#ffffff"}; padding: 5px 8px; border-radius: 4px; font-size: 10px; cursor: pointer; font-weight: 600; transition: background 0.2s; box-shadow: ${theme === "sunlight" ? "2px 2px 0px #000000" : "none"};">View Trail Page</button>
          </div>
        `;

        marker.bindPopup(popupContent);

        // Bind button click event once popup is opened
        marker.on("popupopen", () => {
          const btn = document.getElementById(`map-btn-${t.id}`);
          if (btn) {
            btn.onclick = () => {
              onTrailClick(t.id);
            };
          }
        });

        markersGroupRef.current.addLayer(marker);
      });

      if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [40, 40] });
      }
    } else if (trail) {
      // Trail detail map: Draw waypoints and polyline path
      const { waypoints } = trail;
      
      if (waypoints && waypoints.length > 0) {
        const pathCoords = [];

        waypoints.forEach(wp => {
          const [lat, lng] = wp.coords;
          pathCoords.push([lat, lng]);

          // Marker color mappings
          let markerColor = "#38bdf8"; // Blue default
          let size = 10;

          if (wp.type === "start") {
            markerColor = "#34d399"; // Green
            size = 14;
          } else if (wp.type === "end") {
            markerColor = "#f87171"; // Red
            size = 14;
          } else if (wp.type === "lake") {
            markerColor = "#0ea5e9"; // Deep sky
            size = 12;
          } else if (wp.type === "camp") {
            markerColor = "#f59e0b"; // Yellow-orange
            size = 12;
          }

          const marker = L.marker([lat, lng], {
            icon: createMarkerIcon(markerColor, size)
          });

          // Bind permanent labels for START and END points
          if (wp.type === "start") {
            marker.bindTooltip("START", {
              permanent: true,
              direction: "top",
              className: "map-tooltip-start",
              offset: [0, -10]
            });
          } else if (wp.type === "end") {
            marker.bindTooltip("END", {
              permanent: true,
              direction: "top",
              className: "map-tooltip-end",
              offset: [0, -10]
            });
          }

          marker.bindPopup(`
            <div style="font-family: 'Inter', sans-serif; padding: 2px;">
              <strong style="color: ${theme === "sunlight" ? "#000000" : "#ffffff"}; font-size: 12px; display: block; margin-bottom: 2px;">${wp.name}</strong>
              <span style="font-size: 9px; text-transform: uppercase; color: ${markerColor}; font-weight: 700; display: block; margin-bottom: 4px;">${wp.type}</span>
              <p style="margin: 0; color: ${theme === "sunlight" ? "#4b5563" : "#94a3b8"}; font-size: 10px; line-height: 1.3;">${wp.description}</p>
            </div>
          `);

          markersGroupRef.current.addLayer(marker);
        });

        // Add connecting polyline
        polylineRef.current = L.polyline(pathCoords, {
          color: "#10b981", // Forest neon polyline
          weight: 3,
          opacity: 0.8,
          dashArray: "6, 8"
        }).addTo(map);

        // Add direction arrows at midpoints of each segment
        for (let i = 0; i < pathCoords.length - 1; i++) {
          const [lat1, lng1] = pathCoords[i];
          const [lat2, lng2] = pathCoords[i + 1];
          const midLat = (lat1 + lat2) / 2;
          const midLng = (lng1 + lng2) / 2;

          const dy = lat2 - lat1;
          const dx = lng2 - lng1;
          const angle = Math.atan2(-dy, dx) * 180 / Math.PI;

          const arrowIcon = L.divIcon({
            html: `<div style="transform: rotate(${angle}deg); color: #34d399; font-size: 14px; line-height: 1; text-shadow: 0 0 4px rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center;">➤</div>`,
            className: "map-direction-arrow",
            iconSize: [12, 12],
            iconAnchor: [6, 6]
          });

          const arrowMarker = L.marker([midLat, midLng], {
            icon: arrowIcon,
            interactive: false
          });
          markersGroupRef.current.addLayer(arrowMarker);
        }

        map.fitBounds(pathCoords, { padding: [50, 50] });
      } else {
        // Fallback if no waypoints coordinates
        const { lat, lng } = trail.coordinates;
        const marker = L.marker([lat, lng], {
          icon: createMarkerIcon("#10b981", 14)
        });
        markersGroupRef.current.addLayer(marker);
        map.setView([lat, lng], 11);
      }
    }
  }, [trail, allTrails, showAll, activeTrailId]);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={mapContainerRef} style={{ width: "100%", height: "100%", minHeight: "350px" }} />
    </div>
  );
}
