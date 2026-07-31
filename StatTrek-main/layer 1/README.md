# StatTrek | Layer 1: Data Layer Documentation

The Data Layer serves as the foundational database for the StatTrek application. It establishes the schemas, coordinates, and seed datasets representing trails, check-ins, and crowdsourced reports in Kashmir.

---

## 📂 Core Files
- [mockData.js](file:///c:/Users/Moazam%20Hakeem/Downloads/trekking%20trekkkk/layer%201/mockData.js) - Contains the compiled Kashmiri trail datasets, recent check-in simulation tables, and visual report seeds.

---

## 🗃️ Data Models & Schemas

### 1. Trails Schema (`TRAILS_DATA`)
An array of objects documenting Kashmiri trekking paths.
```typescript
interface Waypoint {
  name: string;
  type: 'start' | 'camp' | 'lake' | 'view' | 'end' | 'bridge' | 'village';
  coords: [number, number]; // [latitude, longitude]
  description: string;
}

interface Trail {
  id: string;
  name: string;
  region: string;
  difficulty: 'Easy' | 'Moderate' | 'Strenuous';
  distance_km: number;
  duration_days: number;
  max_altitude_m: number;
  best_months: string[]; // Peak seasons, e.g. ["June", "July"]
  permit_required: boolean;
  starting_point: string;
  nearest_town: string;
  description: string;
  popularity_tier: 1 | 2 | 3; // 1: Secluded, 2: Moderate, 3: Popular
  coordinates: { lat: number; lng: number }; // Trailhead coordinates
  waypoints: Waypoint[];
  safety_guidelines: string[];
  permit_details: string;
}
```

### 2. Check-Ins Schema (`INITIAL_CHECKINS`)
Simulates hiker logs over the last 7 days to calculate recent crowd congestion.
```typescript
interface CheckIn {
  id: string;
  trailId: string;
  timestamp: string; // ISO date-time string
  groupSize: number; // Number of hikers in the party
  weatherCondition: string; // Captured at trailhead (e.g. "Clear", "Rainy")
}
```

### 3. Hiker Reports Schema (`INITIAL_REPORTS`)
Represents user-submitted condition updates, featuring photos and safety hazard tags.
```typescript
interface TrailReport {
  id: string;
  trailId: string;
  userName: string;
  note: string; // Description of current trail conditions
  dateSubmitted: string; // ISO date-time string
  conditionTag: 'clear' | 'snow' | 'muddy' | 'blocked';
  photoUrl: string; // Presets or custom links
}
```

---

## 🏔️ Compiled Kashmiri Treks Included
1. **Tarsar Marsar Trek** (Twin alpine lakes, Aru Valley trailhead, 4,115m)
2. **Kashmir Great Lakes Trek** (The 7-lakes traverse, Shitkadi trailhead, 4,200m)
3. **Aru to Lidderwat Valley** (Beginner meadow walk, Aru village trailhead, 2,780m)
4. **Naranag Gangbal Trek** (Mount Haramukh views, Naranag temple trailhead, 3,575m)
5. **Gurez Patalwan Lake Trek** (Offbeat border trek, Dawar trailhead, 3,900m)
6. **Tulian Lake Trek** (Steep glacial climb, Pahalgam trailhead, 3,680m)
