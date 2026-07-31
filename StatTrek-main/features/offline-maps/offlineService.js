/**
 * Offline Cache & Check-in Sync Service
 * Manages trail downloads, offline viewing, and background syncing.
 */

const OFFLINE_TRAILS_KEY = "stattrek_offline_trails";
const PENDING_CHECKINS_KEY = "stattrek_pending_checkins";

/**
 * Saves a trail's coordinates, waypoints, safety rules, and weather to localStorage.
 */
export function downloadTrail(trail, weatherData) {
  try {
    const downloads = getDownloadedPackages();
    
    // Check if already downloaded
    const existsIndex = downloads.findIndex(pkg => pkg.trail.id === trail.id);
    const newPackage = {
      trail,
      downloadedAt: new Date().toISOString(),
      cachedWeather: weatherData || null
    };

    if (existsIndex > -1) {
      downloads[existsIndex] = newPackage;
    } else {
      downloads.push(newPackage);
    }

    localStorage.setItem(OFFLINE_TRAILS_KEY, JSON.stringify(downloads));
    return true;
  } catch (e) {
    console.error("Failed to download trail offline package", e);
    return false;
  }
}

/**
 * Removes a trail from the offline cache.
 */
export function removeDownloadedTrail(trailId) {
  try {
    const downloads = getDownloadedPackages();
    const filtered = downloads.filter(pkg => pkg.trail.id !== trailId);
    localStorage.setItem(OFFLINE_TRAILS_KEY, JSON.stringify(filtered));
    return true;
  } catch (e) {
    console.error("Failed to remove downloaded trail", e);
    return false;
  }
}

/**
 * Retrieves all currently cached trail packages.
 */
export function getDownloadedPackages() {
  try {
    const saved = localStorage.getItem(OFFLINE_TRAILS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.error("Error parsing offline trails", e);
    return [];
  }
}

/**
 * Checks if a specific trail is available offline.
 */
export function isTrailDownloaded(trailId) {
  const downloads = getDownloadedPackages();
  return downloads.some(pkg => pkg.trail.id === trailId);
}

/**
 * Gets the offline package details for a trail.
 */
export function getDownloadedPackage(trailId) {
  const downloads = getDownloadedPackages();
  return downloads.find(pkg => pkg.trail.id === trailId) || null;
}

/**
 * Queues a check-in locally when the device is offline.
 */
export function queueOfflineCheckin(trailId, groupSize, weatherCondition) {
  try {
    const queue = getPendingCheckins();
    const newCheckin = {
      id: "pending_" + Math.random().toString(36).substring(2, 9),
      trailId,
      timestamp: new Date().toISOString(),
      groupSize: parseInt(groupSize, 10) || 1,
      weatherCondition
    };
    queue.push(newCheckin);
    localStorage.setItem(PENDING_CHECKINS_KEY, JSON.stringify(queue));
    return newCheckin;
  } catch (e) {
    console.error("Failed to queue check-in locally", e);
    return null;
  }
}

/**
 * Retrieves the pending check-in sync queue.
 */
export function getPendingCheckins() {
  try {
    const saved = localStorage.getItem(PENDING_CHECKINS_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.error("Error parsing pending check-ins queue", e);
    return [];
  }
}

/**
 * Synchronizes all pending local check-ins into the main active log database.
 * @param {Function} syncCallback - The handler that pushes the check-in into active state.
 */
export function syncPendingCheckins(syncCallback) {
  try {
    const queue = getPendingCheckins();
    if (queue.length === 0) return 0;

    queue.forEach(checkin => {
      syncCallback(checkin);
    });

    // Clear the queue once successfully synced
    localStorage.removeItem(PENDING_CHECKINS_KEY);
    return queue.length;
  } catch (e) {
    console.error("Failed to sync pending check-ins queue", e);
    return 0;
  }
}
