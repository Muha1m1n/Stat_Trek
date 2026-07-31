# StatTrek | Layer 3: Interactive Mapping Documentation

The Interactive Mapping Layer connects coordinates to a Leaflet-rendered display, drawing trailhead coordinates, checkpoints, routes, and direction guidelines on a dark topographic tile sheet.

---

## 📂 Core Files
- [TrailMap.jsx](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%203/TrailMap.jsx) - Leaflet map overlay for Kashmir route pins and route lines.

---

## 🗺️ Mapping Characteristics

### 1. Custom DivIcons (Neon Indicators)
Avoids typical Leaflet 404 assets by writing pure CSS neon-glow dots:
- **Green (`#34d399`)**: Starting Points
- **Blue (`#38bdf8`)**: Intermediate Lakes & Checkpoints
- **Yellow (`#f59e0b`)**: Campsites
- **Red (`#f87171`)**: Trail Ends

### 2. High-Visibility Tooltips
Shows permanent labels next to key coordinates:
- **`START` Badge**: Placed at the trailhead coordinate.
- **`END` Badge**: Placed at the destination coordinate.

### 3. Route Line Direction (Arrowheads)
Draws dashed route segments with rotated arrows (`➤`) placed at the midpoint of each segment to point in the direction of the trek.

### 4. Interactive Callbacks
Overview pins link back to the main App state when clicking "View Trail Page" in popups.
