# StatTrek | Feature: Offline Maps & Trail Downloads

This feature introduces offline-first safety tracking for high-altitude trekking trails in Kashmir, allowing trekkers to access geocoded route maps, waypoints, safety rules, and local emergency contacts even in complete cellular dead zones.

---

## 📂 Core Files
- [offlineService.js](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/features/offline-maps/offlineService.js) - Caches coordinates, lists, and handles pending local sync queues.

---

## ⚙️ Key Caches & Storage Keys
1. **Offline Packages (`stattrek_offline_trails`)**:
   - Stores the complete JSON object for selected trails (metadata, coordinates, and waypoints lists) and binds a cached weather snapshot captured at download time.
2. **Pending Logs Queue (`stattrek_pending_checkins`)**:
   - Holds check-in requests submitted while Offline Mode is simulated or active. Pushes logs back into active counts automatically when connection is restored.

---

## 🏔️ UI Integration Features
- **Download Action Button**: Renders a download indicator alongside selected trail headers.
- **Offline Cover Mode**: If the simulator detects offline state and the trail hasn't been downloaded, overlays a warning panel.
- **Offline Indicator Banner**: Shows warnings indicating that the map represents cached coordinates.
- **Form Queue interceptor**: Intercepts check-in submissions and saves them locally, queuing them for network sync.
