// Crowd Estimation & Privacy Aggregation Engine

import { TRAILS_DATA } from "../layer 1/mockData";

/**
 * Calculates the crowd level of a trail based on recent check-ins or historical heuristics.
 * 
 * Heuristic fallback triggers when recent check-in counts are insufficient.
 * Location privacy is preserved by returning aggregated ranges rather than individual logs.
 * 
 * @param {string} trailId 
 * @param {Array} checkins - Array of check-in objects
 * @returns {Object} { level: 'Low'|'Medium'|'High', count: number, isHeuristic: boolean, details: string }
 */
export function computeCrowdLevel(trailId, checkins = []) {
  const trail = TRAILS_DATA.find(t => t.id === trailId);
  if (!trail) {
    return { level: "Low", count: 0, isHeuristic: true, details: "Trail not found" };
  }

  // Filter check-ins within the last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const safeCheckins = Array.isArray(checkins) ? checkins : [];
  const recentCheckins = safeCheckins.filter(c => {
    if (c.trailId !== trailId) return false;
    const checkinTime = new Date(c.timestamp);
    return checkinTime >= sevenDaysAgo;
  });

  // Calculate sum of group sizes
  const totalRecentHikers = recentCheckins.reduce((sum, c) => sum + (c.groupSize || 1), 0);

  // If we have at least 5 active recent check-ins, use them to calculate the crowd level
  if (recentCheckins.length >= 5) {
    let level = "Low";
    if (totalRecentHikers >= 10 && totalRecentHikers <= 35) {
      level = "Medium";
    } else if (totalRecentHikers > 35) {
      level = "High";
    }

    return {
      level,
      count: totalRecentHikers,
      isHeuristic: false,
      details: `Based on ${recentCheckins.length} active check-ins totaling ${totalRecentHikers} hikers in the last 7 days.`
    };
  }

  // Fallback to Heuristic: Popularity Tier * Seasonal Multiplier * Weekend/Weekday Multiplier
  const currentMonthName = new Date().toLocaleString("en-US", { month: "long" });
  const inSeason = trail.best_months.includes(currentMonthName);

  const popularityTier = trail.popularity_tier; // 1 (Quiet), 2 (Moderate), 3 (Very Busy)
  const seasonalMultiplier = inSeason ? 1.0 : 0.3;

  const day = new Date().getDay();
  const isWeekend = day === 0 || day === 6; // Sunday or Saturday
  const dayMultiplier = isWeekend ? 1.2 : 0.8;

  const score = popularityTier * seasonalMultiplier * dayMultiplier;

  let level = "Low";
  if (score >= 1.2 && score < 2.5) {
    level = "Medium";
  } else if (score >= 2.5) {
    level = "High";
  }

  const explanation = `Estimated based on historical popularity multiplier: ${popularityTier} (tier) × ${seasonalMultiplier} (season) × ${dayMultiplier} (day type) = ${score.toFixed(1)}.`;

  return {
    level,
    count: 0,
    isHeuristic: true,
    details: explanation
  };
}

/**
 * Aggregates all check-ins to find the quietest trails right now.
 * Powering the "Escape the Crowds" feature.
 * 
 * @param {Array} trails - List of trails
 * @param {Array} checkins - List of check-ins
 * @returns {Array} List of trails sorted by crowd score (Low to High)
 */
export function getQuietestTrails(trails, checkins = []) {
  const levelWeights = { Low: 1, Medium: 2, High: 3 };
  
  return trails
    .map(trail => {
      const crowd = computeCrowdLevel(trail.id, checkins);
      return { ...trail, crowdInfo: crowd };
    })
    .sort((a, b) => {
      // Sort primarily by crowd level (Low -> Medium -> High)
      const diff = levelWeights[a.crowdInfo.level] - levelWeights[b.crowdInfo.level];
      if (diff !== 0) return diff;
      
      // Secondary sort: if both are same level, sort by recent hiker count ascending
      return a.crowdInfo.count - b.crowdInfo.count;
    });
}
