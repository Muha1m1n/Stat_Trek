// Transportation Data for Kashmir Trekking Routes

export const TRANSPORT_DATA = {
  "tarsar-marsar": {
    routeSummary: "Srinagar Airport/City ➔ Pahalgam (92 km, 2.5 hrs) ➔ Aru Valley Trailhead (12 km, 30 mins)",
    sharedPriceEst: "₹200 - ₹300 per person (Srinagar to Pahalgam shared cab, then local cab to Aru)",
    privatePriceEst: "₹3,500 - ₹4,000 one-way (Private Sumo Srinagar directly to Aru Valley)",
    advisory: "Road from Srinagar to Pahalgam is excellent (four-lane highway). The final 12km stretch from Pahalgam to Aru is narrow and winding but fully paved.",
    drivers: [
      { name: "Hilal Ahmad Bhat", phone: "+91 99061 23456", vehicle: "Tata Sumo 4WD", region: "Pahalgam & Srinagar", active: true },
      { name: "Bashir Ahmad Lone", phone: "+91 94190 98765", vehicle: "Toyota Innova", region: "Pahalgam Area", active: true }
    ]
  },
  "kashmir-great-lakes": {
    routeSummary: "Srinagar City ➔ Ganderbal ➔ Shitkadi, Sonamarg Trailhead (85 km, 2.5 hrs). Trek ends at Naranag ➔ Srinagar (50 km, 1.5 hrs)",
    sharedPriceEst: "₹250 per person (Srinagar to Sonamarg, then local shared van to Shitkadi)",
    privatePriceEst: "₹3,200 - ₹3,800 one-way (Srinagar to Shitkadi trailhead)",
    advisory: "Since the trek starts in Sonamarg (Shitkadi) and ends in Naranag (Ganderbal), you will need separate pick-up coordination from Naranag back to Srinagar. Mobile connectivity is available in Naranag.",
    drivers: [
      { name: "Mohammad Yusuf Taray", phone: "+91 70068 54321", vehicle: "Mahindra Scorpio 4WD", region: "Sonamarg & Naranag", active: true },
      { name: "Fayaz Ahmad Shah", phone: "+91 97970 12345", vehicle: "Tata Sumo", region: "Ganderbal & Srinagar", active: true }
    ]
  },
  "aru-lidderwat": {
    routeSummary: "Srinagar Airport/City ➔ Pahalgam (92 km, 2.5 hrs) ➔ Aru Valley Trailhead (12 km, 30 mins)",
    sharedPriceEst: "₹200 - ₹300 per person",
    privatePriceEst: "₹3,500 - ₹4,000 one-way",
    advisory: "No special permits are required for vehicles entering Aru, but local tourist cabs from Pahalgam taxi stand may object to outside commercial vehicles. Hiring local Pahalgam cabs is recommended.",
    drivers: [
      { name: "Hilal Ahmad Bhat", phone: "+91 99061 23456", vehicle: "Tata Sumo 4WD", region: "Pahalgam & Srinagar", active: true },
      { name: "Shabir Ahmad Dar", phone: "+91 88035 67890", vehicle: "Mahindra Bolero", region: "Pahalgam Area", active: true }
    ]
  },
  "gangbal-lake-trek": {
    routeSummary: "Srinagar City ➔ Kangan ➔ Naranag Temple Ruins Trailhead (50 km, 1.5 hrs)",
    sharedPriceEst: "₹150 per person (Shared cab to Kangan, then local shared Sumo to Naranag)",
    privatePriceEst: "₹2,200 - ₹2,600 one-way (Srinagar to Naranag)",
    advisory: "The road up to Kangan is excellent. The link road from Kangan to Naranag is steep and narrow with rocky patches. 4WD vehicles are optional but recommended in wet weather.",
    drivers: [
      { name: "Fayaz Ahmad Shah", phone: "+91 97970 12345", vehicle: "Tata Sumo", region: "Ganderbal & Srinagar", active: true },
      { name: "Abid Hussain Rathore", phone: "+91 78895 45678", vehicle: "Mahindra Bolero 4WD", region: "Naranag Area", active: true }
    ]
  },
  "gurez-patalwan": {
    routeSummary: "Srinagar City ➔ Bandipora ➔ Razdan Pass (3,300m) ➔ Dawar, Gurez Valley Trailhead (135 km, 5.5 hrs)",
    sharedPriceEst: "₹450 per person (Shared Sumo from Bandipora to Dawar)",
    privatePriceEst: "₹6,500 - ₹8,000 one-way (Srinagar directly to Dawar, Gurez)",
    advisory: "Crossing Razdan Pass requires a sturdy vehicle (highly prone to sudden weather shifts). Army checkposts at Koragbal require tourists to register. Original IDs are mandatory.",
    drivers: [
      { name: "Bashir Ahmad Khan", phone: "+91 99067 11223", vehicle: "Mahindra Scorpio 4WD", region: "Gurez, Bandipora & Srinagar", active: true },
      { name: "Javaid Ahmad Ganie", phone: "+91 94199 44332", vehicle: "Tata Sumo 4WD", region: "Gurez Valley", active: true }
    ]
  }
};
