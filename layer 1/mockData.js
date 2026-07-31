// Static Mock Data for PeakPath Kashmir

export const TRAILS_DATA = [
  {
    id: "tarsar-marsar",
    name: "Tarsar Marsar Trek",
    region: "Anantnag (Aru Valley)",
    difficulty: "Moderate",
    distance_km: 47,
    duration_days: 6,
    max_altitude_m: 4115,
    best_months: ["June", "July", "August", "September"],
    permit_required: true,
    starting_point: "Aru Valley, Pahalgam",
    nearest_town: "Pahalgam",
    description: "One of the most beautiful treks in India, offering views of two pristine almond-shaped alpine lakes (Tarsar and Marsar) that change colors throughout the day. The trail winds through pine forests, lush meadows, and alpine valleys surrounded by towering peaks.",
    popularity_tier: 2, // 1: Quiet, 2: Moderate, 3: Very Busy
    coordinates: { lat: 34.0894, lng: 75.2536 },
    waypoints: [
      { name: "Aru Trailhead", type: "start", coords: [34.0894, 75.2536], description: "Starting point near Pahalgam. Forest department checkpost." },
      { name: "Lidderwat Camp", type: "camp", coords: [34.1502, 75.2472], description: "Beautiful meadow camp alongside the Lidder river. Water source nearby." },
      { name: "Shekwas Meadow", type: "camp", coords: [34.1804, 75.2155], description: "Higher altitude pasture. Nomadic Gujjar huts nearby." },
      { name: "Tarsar Lake Camp", type: "lake", coords: [34.1950, 75.1850], description: "Camp on the shores of Tarsar Lake. Spectacular reflections." },
      { name: "Sundarsar Lake", type: "lake", coords: [34.2150, 75.1700], description: "Intermediate alpine lake beneath Mount Harbhagwan." },
      { name: "Marsar Ridge Viewpoint", type: "view", coords: [34.2250, 75.1550], description: "Overlook showing Marsar Lake. Safe vantage point." }
    ],
    safety_guidelines: [
      "Acclimatize properly at Lidderwat Camp (2,780m) before pushing higher.",
      "Stay clear of Marsar lake shores during thick fog, as visibility drops rapidly.",
      "Water is abundant along the trail, but use purification tablets."
    ],
    permit_details: "Forest Dept permit required, available online or at Pahalgam Tourism Office. Government ID mandatory."
  },
  {
    id: "kashmir-great-lakes",
    name: "Kashmir Great Lakes Trek",
    region: "Ganderbal (Sonamarg)",
    difficulty: "Strenuous",
    distance_km: 72,
    duration_days: 7,
    max_altitude_m: 4200,
    best_months: ["July", "August", "September"],
    permit_required: true,
    starting_point: "Shitkadi, Sonamarg",
    nearest_town: "Sonamarg",
    description: "The ultimate wilderness walk of Kashmir. The trek crosses three high-altitude passes (Nichnai, Gadsar, and Zaj Pass) and reveals five distinct alpine lakes: Vishansar, Krishansar, Gadsar, Satsar, and Gangbal, backdropped by Mount Haramukh.",
    popularity_tier: 3, // High Popularity
    coordinates: { lat: 34.3015, lng: 75.2974 },
    waypoints: [
      { name: "Shitkadi Trailhead", type: "start", coords: [34.3015, 75.2974], description: "Near Sonamarg. Army registration checkpoint." },
      { name: "Nichnai Camp", type: "camp", coords: [34.3411, 75.2341], description: "Rugged valley campsite. Elevation 3,600m." },
      { name: "Vishansar Lake", type: "lake", coords: [34.3752, 75.1612], description: "Stunning alpine lake trout haven. First major lake." },
      { name: "Gadsar Lake", type: "lake", coords: [34.4105, 75.0504], description: "Lake of flowers. Secluded campsite after the pass." },
      { name: "Satsar Campsite", type: "camp", coords: [34.3982, 74.9875], description: "Seven interconnected small lakes." },
      { name: "Gangbal Lake Camp", type: "lake", coords: [34.4255, 74.9312], description: "Massive lake at the base of Haramukh. Army post nearby." },
      { name: "Naranag Trail End", type: "end", coords: [34.3082, 74.9782], description: "Historical temple ruins. End of the trek." }
    ],
    safety_guidelines: [
      "Steep descent from Zaj Pass to Gangbal can be slippery in rain or early snow.",
      "Army checkpoints require original Aadhaar card/Passport verification at Shitkadi and Gangbal.",
      "Nichnai Pass and Gadsar Pass can experience strong winds and sudden thunderstorms."
    ],
    permit_details: "Requires J&K Forest Department and Tourism Department online permit, along with local Army permission slip."
  },
  {
    id: "aru-lidderwat",
    name: "Aru to Lidderwat Valley",
    region: "Anantnag (Pahalgam)",
    difficulty: "Easy",
    distance_km: 22,
    duration_days: 2,
    max_altitude_m: 2780,
    best_months: ["April", "May", "June", "July", "August", "September", "October"],
    permit_required: false,
    starting_point: "Aru Valley, Pahalgam",
    nearest_town: "Pahalgam",
    description: "A gentle trek perfect for beginners and families. The route follows the Lidder river, winding through pine woods, maple glades, and opening up into the vast meadows of Lidderwat where nomadic shepherds graze their flocks.",
    popularity_tier: 2,
    coordinates: { lat: 34.0894, lng: 75.2536 },
    waypoints: [
      { name: "Aru Village", type: "start", coords: [34.0894, 75.2536], description: "Charming village, starting point." },
      { name: "Gipsy Point", type: "view", coords: [34.1205, 75.2602], description: "First clearing with views of Aru Valley below." },
      { name: "Fir Woods Bridge", type: "bridge", coords: [34.1350, 75.2505], description: "Wooden bridge crossing the roaring stream." },
      { name: "Lidderwat Meadows", type: "camp", coords: [34.1502, 75.2472], description: "Sprawling camping ground with clean streams and tea stalls." }
    ],
    safety_guidelines: [
      "Very safe trail. Watch for pack horses moving along narrow sections.",
      "Clean drinking water is available directly from mountain streams."
    ],
    permit_details: "No special forest permit required. Minor entry ticket fee at the Aru Valley entrance."
  },
  {
    id: "gangbal-lake-trek",
    name: "Naranag Gangbal Trek",
    region: "Ganderbal (Naranag)",
    difficulty: "Moderate",
    distance_km: 36,
    duration_days: 4,
    max_altitude_m: 3575,
    best_months: ["June", "July", "August", "September", "October"],
    permit_required: true,
    starting_point: "Naranag Temple Ruins",
    nearest_town: "Naranag",
    description: "A historic trail ascending through pine forests to the alpine heights of Mount Haramukh. The destination is Gangbal and Nundkol, two sacred lakes fed by the glacier hanging from Haramukh's massive rock wall.",
    popularity_tier: 1, // Secluded
    coordinates: { lat: 34.3082, lng: 74.9782 },
    waypoints: [
      { name: "Naranag Temple", type: "start", coords: [34.3082, 74.9782], description: "8th century ancient stone temple ruins. Start of ascent." },
      { name: "Butshery Top", type: "view", coords: [34.3412, 74.9542], description: "End of the brutal 4km steep forest climb. Flat ridge ahead." },
      { name: "Tronkhol Camp", type: "camp", coords: [34.3850, 74.9450], description: "Meadow camp with Gujjar mud huts. Forest hut available." },
      { name: "Nundkol Lake", type: "lake", coords: [34.4150, 74.9350], description: "Pristine lake sitting directly beneath Haramukh glacier." },
      { name: "Gangbal Lake", type: "lake", coords: [34.4255, 74.9312], description: "Larger sister lake, connected to Nundkol by a short stream." }
    ],
    safety_guidelines: [
      "The initial climb to Butshery is extremely steep and dry. Carry at least 2 liters of water.",
      "Keep an eye out for mountain weather changes; Haramukh peak generates local thunderclouds."
    ],
    permit_details: "Permit required from J&K Wildlife/Forest Department, verified at Naranag Police Checkpost."
  },
  {
    id: "gurez-patalwan",
    name: "Gurez Patalwan Lake Trek",
    region: "Bandipora (Gurez Valley)",
    difficulty: "Moderate",
    distance_km: 40,
    duration_days: 5,
    max_altitude_m: 3900,
    best_months: ["July", "August", "September"],
    permit_required: true,
    starting_point: "Dawar, Gurez Valley",
    nearest_town: "Dawar",
    description: "An off-the-beaten-path trek in the border district of Gurez. The trail leads through remote Dardic villages, dense birch forests, and high meadows to the pristine, hidden turquoise waters of Patalwan Lake.",
    popularity_tier: 1, // Very Quiet / Offbeat
    coordinates: { lat: 34.6367, lng: 74.8385 },
    waypoints: [
      { name: "Dawar Town", type: "start", coords: [34.6367, 74.8385], description: "Main hub of Gurez. Army checkpost validation." },
      { name: "Kanzalwan Village", type: "village", coords: [34.6105, 74.7505], description: "Remote village along the Kishanganga river." },
      { name: "Patalwan Meadow", type: "camp", coords: [34.5810, 74.7112], description: "Untouched alpine meadow. Camp beside shepherd huts." },
      { name: "Patalwan Lake", type: "lake", coords: [34.5650, 74.6980], description: "Isolated alpine lake near the Line of Control." }
    ],
    safety_guidelines: [
      "Do not wander off the marked trail due to border proximity.",
      "Strict army curfew hours are in place in Dawar town. Always carry your ID."
    ],
    permit_details: "Special Inner Line Permit (ILP) required from Bandipora District Magistrate, along with multiple Army Checkpost registrations."
  },
  {
    id: "tulian-lake",
    name: "Tulian Lake Trek",
    region: "Anantnag (Pahalgam)",
    difficulty: "Strenuous",
    distance_km: 32,
    duration_days: 2,
    max_altitude_m: 3680,
    best_months: ["May", "June", "July", "August", "September", "October"],
    permit_required: false,
    starting_point: "Pahalgam Town",
    nearest_town: "Pahalgam",
    description: "A steep, rewarding trek to a turquoise, high-altitude lake shaped like a 8. Tulian Lake sits frozen for much of the year, surrounded on three sides by jagged snow-covered mountains that rise 4,800m.",
    popularity_tier: 2,
    coordinates: { lat: 34.0150, lng: 75.3262 },
    waypoints: [
      { name: "Pahalgam Market", type: "start", coords: [34.0150, 75.3262], description: "Trailhead near the main Pahalgam taxi stand." },
      { name: "Baisaran Meadow", type: "view", coords: [34.0285, 75.3502], description: "Famous pine-ringed meadow, often called 'Mini Switzerland'." },
      { name: "Kani Pathar", type: "camp", coords: [34.0012, 75.3852], description: "Forest clearing beside the stream. Good camp spot." },
      { name: "Tulian Valley", type: "camp", coords: [33.9850, 75.4050], description: "High alpine valley right below the lake pass." },
      { name: "Tulian Lake", type: "lake", coords: [33.9780, 75.4120], description: "Cold, wind-swept lake ice-floes visible till late June." }
    ],
    safety_guidelines: [
      "The final 3km climb from Tulian Valley is a steep bouldering section. Watch your step.",
      "Temps drop below freezing at the lake even in mid-summer. Pack thermal layers."
    ],
    permit_details: "No permit required. Check in with the Pahalgam Tourist Police before starting."
  }
];

// Initial Seed Data for Crowd Check-ins (within last 7 days to simulate active stats)
const now = new Date();
const daysAgo = (num) => new Date(now.getTime() - num * 24 * 60 * 60 * 1000).toISOString();

export const INITIAL_CHECKINS = [
  // Kashmir Great Lakes is currently busy (High Crowd)
  { id: "c1", trailId: "kashmir-great-lakes", timestamp: daysAgo(1), groupSize: 12, weatherCondition: "Clear" },
  { id: "c2", trailId: "kashmir-great-lakes", timestamp: daysAgo(2), groupSize: 8, weatherCondition: "Sunny" },
  { id: "c3", trailId: "kashmir-great-lakes", timestamp: daysAgo(3), groupSize: 15, weatherCondition: "Overcast" },
  { id: "c4", trailId: "kashmir-great-lakes", timestamp: daysAgo(4), groupSize: 6, weatherCondition: "Rainy" },
  
  // Tarsar Marsar is moderately busy (Medium Crowd)
  { id: "c5", trailId: "tarsar-marsar", timestamp: daysAgo(1), groupSize: 4, weatherCondition: "Clear" },
  { id: "c6", trailId: "tarsar-marsar", timestamp: daysAgo(3), groupSize: 6, weatherCondition: "Sunny" },
  { id: "c7", trailId: "tarsar-marsar", timestamp: daysAgo(5), groupSize: 3, weatherCondition: "Clear" },

  // Aru-Lidderwat has moderate families (Medium Crowd)
  { id: "c8", trailId: "aru-lidderwat", timestamp: daysAgo(2), groupSize: 5, weatherCondition: "Sunny" },
  { id: "c9", trailId: "aru-lidderwat", timestamp: daysAgo(4), groupSize: 8, weatherCondition: "Sunny" },

  // Gangbal Lake is quiet (Low Crowd)
  { id: "c10", trailId: "gangbal-lake-trek", timestamp: daysAgo(2), groupSize: 2, weatherCondition: "Overcast" },
  
  // Gurez Patalwan has 0 recent check-ins in the last 7 days
  // Tulian Lake has 1 check-in
  { id: "c11", trailId: "tulian-lake", timestamp: daysAgo(1), groupSize: 2, weatherCondition: "Clear" }
];

// Initial Seed Data for Hiker Condition Reports
export const INITIAL_REPORTS = [
  {
    id: "r1",
    trailId: "kashmir-great-lakes",
    userName: "Sajid Ahmad",
    note: "Crossed Gadsar Pass yesterday! The snow has melted completely on the pass, but the descent towards the lake is very muddy. Gadsar army post was checking IDs thoroughly.",
    dateSubmitted: daysAgo(1),
    conditionTag: "muddy",
    photoUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "r2",
    trailId: "kashmir-great-lakes",
    userName: "Neha Sharma",
    note: "Camped at Vishansar Lake. Clear skies all night, perfect for stargazing. Wildflowers are blooming in the meadows. Lots of tents around.",
    dateSubmitted: daysAgo(2),
    conditionTag: "clear",
    photoUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "r3",
    trailId: "tarsar-marsar",
    userName: "Vikram Rathore",
    note: "Tarsar lake is clear of ice and looks beautiful turquoise blue. The bridge crossing right after Aru trailhead is stable, but water levels are high in the afternoon.",
    dateSubmitted: daysAgo(2),
    conditionTag: "clear",
    photoUrl: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "r4",
    trailId: "tulian-lake",
    userName: "Yawar Bashir",
    note: "There is still heavy snow accumulation around the bowl of Tulian Lake. Bouldering rocks are slippery. Strongly recommend hiking poles and microspikes.",
    dateSubmitted: daysAgo(3),
    conditionTag: "snow",
    photoUrl: "https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "r5",
    trailId: "gangbal-lake-trek",
    userName: "Tariq Lone",
    note: "Ascended via Butshery Top. Very hot climb, no shade. Camped at Nundkol. The Haramukh glacier has some fresh cracks, don't walk too close to the snout.",
    dateSubmitted: daysAgo(5),
    conditionTag: "clear",
    photoUrl: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "r6",
    trailId: "gurez-patalwan",
    userName: "Adnan Bhat",
    note: "We were the only group at Patalwan Lake. Breathtaking views, totally serene. Some snow bridges are melting over the stream crossings, step carefully.",
    dateSubmitted: daysAgo(6),
    conditionTag: "clear",
    photoUrl: "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&w=800&q=80"
  }
];
