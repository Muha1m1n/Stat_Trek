# StatTrek | Layer 2: API & Crowd Level Engine Documentation

The API and Logic Layer manages safety microclimate forecasts and evaluates trail crowding levels using a blend of active user logs and fallback seasonal heuristics.

---

## 📂 Core Files
- [crowdEngine.js](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%202/crowdEngine.js) - Crowd level calculation algorithms and sorting priorities.
- [weather.js](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%202/weather.js) - High-altitude weather simulation and OpenWeatherMap integration adapter.

---

## 🎛️ Functions & Engine Documentation

### 1. Crowd Estimation Engine (`crowdEngine.js`)

#### `computeCrowdLevel(trailId, checkins)`
- **Purpose**: Calculates the aggregate traffic status (`Low` | `Medium` | `High`) for a specific trail.
- **Logic Pipeline**:
  1. Filters `checkins` matching the `trailId` where the timestamp is within the last 7 days.
  2. Sums the total group sizes:
     $$\text{Total Hiker Count} = \sum \text{groupSize}$$
  3. **Active Path**: If there are $\ge 5$ active check-in reports:
     - **Low**: $\text{Total Group Size} < 10$
     - **Medium**: $10 \le \text{Total Group Size} \le 35$
     - **High**: $\text{Total Group Size} > 35$
  4. **Heuristic Path (Fallback)**: If active check-ins count $< 5$:
     - Calculate score: $\text{popularity\_tier} \times \text{seasonal\_multiplier} \times \text{day\_multiplier}$.
       - $\text{seasonal\_multiplier} = 1.0$ (if current month is in `best_months`) or $0.3$ (otherwise).
       - $\text{day\_multiplier} = 1.2$ (on Saturday/Sunday) or $0.8$ (on Weekdays).
     - Map score: $\text{Score} < 1.2 \to \text{Low}$, $1.2 \le \text{Score} < 2.5 \to \text{Medium}$, $\text{Score} \ge 2.5 \to \text{High}$.
- **Privacy Design**: Strictly returns the computed status label and explanation details; individual hiker identities and dates are kept private.

#### `getQuietestTrails(trails, checkins)`
- **Purpose**: Ranks trails to help distribute tourism load away from crowded hotspots.
- **Logic**: Sorts trails using a level weight dictionary (`Low: 1`, `Medium: 2`, `High: 3`) and uses the raw hiker count as a secondary tie-breaker.

---

### 🌤️ Elevation Weather Model (`weather.js`)

#### `getTrailWeather(trail, apiKey)`
- **API Mode**: Queries OpenWeatherMap forecast endpoints using trail lat/lng coordinates and processes daily forecasts.
- **Physics Fallback**: Simulates the mountain lapse rate (air temperature drops by $6.5^\circ\text{C}$ for every $1,000\text{m}$ elevation increase from Srinagar's valley floor at $1,600m$):
  $$T_{\text{trail}} = T_{\text{Srinagar}} - \left( \frac{\text{max\_altitude\_m} - 1600}{1000} \times 6.5 \right)$$
- **High Altitude Winds**: Scales wind speeds to $28\text{ km/h}$ for trails rising above $3,800\text{m}$ to warn hikers of ridge storms.
