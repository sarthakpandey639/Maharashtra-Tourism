
const experiences = [
  {
    id: "sahyadri-sunrise-trek",
    title: "Sahyadri Sunrise Trek",
    tagline: "Chase the first rays of sunlight above the Sahyadri mountains.",
    type: "Adventure",
    season: "Winter",
    duration: "2 days",
    difficulty: "Hard",
    budgetRange: "₹1,500 – ₹3,500",
    startFrom: "Mumbai or Pune",
    gettingThere:
      "Travel by road to the base village of your chosen trek.",
    localTip:
      "Choose one trek per weekend, carry a headlamp and hire a local guide if unfamiliar with the route.",
    highlights: [
      "Sunrise above the mountains",
      "Guided trekking",
      "Panoramic Sahyadri views",
      "Local village food",
    ],
    destinationSlugs: [
      "kalsubai-peak",
      "harishchandragad",
      "rajmachi-fort",
    ],
  },

  {
    id: "monsoon-waterfall-circuit",
    title: "Monsoon Waterfall Circuit",
    tagline: "Discover mist-covered valleys and cascading waterfalls.",
    type: "Nature",
    season: "Monsoon",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹1,500 – ₹3,000",
    startFrom: "Pune",
    gettingThere:
      "Travel by road towards Satara and explore the nearby waterfall viewpoints.",
    localTip:
      "Check weather warnings and local closures before leaving. Never cross waterfall safety barriers.",
    highlights: [
      "Seasonal waterfalls",
      "Lush green landscapes",
      "Scenic monsoon drives",
      "Nature photography",
    ],
    destinationSlugs: [
      "thoseghar-waterfall",
      "vajrai-waterfall",
    ],
  },

  {
    id: "konkan-coastal-adventure",
    title: "Konkan Coastal Adventure",
    tagline: "Explore clear coastal waters, sandy beaches and Malvani culture.",
    type: "Coastal",
    season: "Winter",
    duration: "3 days",
    difficulty: "Moderate",
    budgetRange: "₹4,000 – ₹8,000",
    startFrom: "Kudal or Malvan",
    gettingThere:
      "Take a train to Kudal and continue towards Malvan by road.",
    localTip:
      "Book water sports with a reputable operator and confirm weather and sea conditions before paying.",
    highlights: [
      "Scuba diving or snorkelling",
      "Beachside sunsets",
      "Malvani cuisine",
      "Coastal boat rides",
    ],
    destinationSlugs: [
      "tarkarli-beach",
      "devbag-beach",
      "sindhudurg-fort",
    ],
  },

  {
    id: "maratha-fort-hopping",
    title: "Maratha Fort-Hopping",
    tagline: "Walk through the remarkable history of the Maratha Empire.",
    type: "Heritage",
    season: "Winter",
    duration: "3 days",
    difficulty: "Moderate",
    budgetRange: "₹2,500 – ₹5,000",
    startFrom: "Pune",
    gettingThere:
      "Use Pune as a base and travel by road to the selected forts.",
    localTip:
      "Wear shoes with good grip and explore one or two nearby forts each day.",
    highlights: [
      "Historic fort architecture",
      "Stories of the Maratha Empire",
      "Mountain viewpoints",
      "Heritage photography",
    ],
    destinationSlugs: [
      "sinhagad-fort",
      "lohagad-fort",
      "tikona-fort",
    ],
  },

  {
    id: "nashik-vineyard-experience",
    title: "Nashik Vineyard Experience",
    tagline: "Discover the vineyards and agricultural landscape of Nashik.",
    type: "Food & Culture",
    season: "Winter",
    duration: "1 day",
    difficulty: "Easy",
    budgetRange: "₹1,000 – ₹3,000",
    startFrom: "Nashik",
    gettingThere:
      "Take a taxi or local transport from Nashik city towards the vineyards.",
    localTip:
      "Confirm tour availability in advance. Non-alcoholic options may be available; follow applicable age restrictions.",
    highlights: [
      "Vineyard tours",
      "Grape cultivation",
      "Countryside photography",
      "Local food experiences",
    ],
    destinationSlugs: [
      "sula-vineyards",
      "gangapur-dam",
    ],
  },

  {
    id: "tadoba-wildlife-safari",
    title: "Tadoba Wildlife Safari",
    tagline: "Discover the forests and extraordinary wildlife of Vidarbha.",
    type: "Wildlife",
    season: "Summer",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹4,000 – ₹10,000",
    startFrom: "Chandrapur",
    gettingThere:
      "Travel by road from Chandrapur to your booked safari entry gate.",
    localTip:
      "Reserve safari permits in advance and carry sufficient water. Tiger sightings are never guaranteed.",
    highlights: [
      "Guided jungle safari",
      "Wildlife observation",
      "Birdwatching",
      "Forest photography",
    ],
    destinationSlugs: [
      "tadoba-andhari",
    ],
  },

  {
    id: "pandharpur-spiritual-journey",
    title: "Pandharpur Spiritual Journey",
    tagline: "Experience Maharashtra's living traditions of faith and devotion.",
    type: "Spiritual",
    season: "Year-round",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹1,000 – ₹3,000",
    startFrom: "Solapur",
    gettingThere:
      "Reach Pandharpur by bus, train or road from Solapur.",
    localTip:
      "Expect large crowds during Ashadhi Ekadashi and check the annual Wari schedule before planning.",
    highlights: [
      "Vitthal temple darshan",
      "Chandrabhaga river ghats",
      "Warkari traditions",
      "Devotional music",
    ],
    destinationSlugs: [
      "pandharpur-vitthal",
    ],
  },

  {
    id: "slow-weekend-matheran",
    title: "Slow Weekend in Matheran",
    tagline: "Leave the traffic behind and reconnect with nature.",
    type: "Relaxation",
    season: "Winter",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹2,000 – ₹4,500",
    startFrom: "Mumbai",
    gettingThere:
      "Take a train to Neral and continue towards Matheran using available local transport.",
    localTip:
      "Pack light because private motor vehicles are generally restricted inside Matheran.",
    highlights: [
      "Peaceful forest walks",
      "Sunset viewpoints",
      "Car-free hill station",
      "Toy train ride if operating",
    ],
    destinationSlugs: [
      "matheran",
    ],
  },

  {
    id: "mumbai-street-food-trail",
    title: "Mumbai Street Food Trail",
    tagline: "Taste the flavours that define the city of dreams.",
    type: "Food & Culture",
    season: "Year-round",
    duration: "1 day",
    difficulty: "Easy",
    budgetRange: "₹500 – ₹1,500",
    startFrom: "Mumbai",
    gettingThere:
      "Explore South Mumbai using local trains, buses, taxis and short walks.",
    localTip:
      "Choose busy, hygienic food stalls and carry drinking water.",
    highlights: [
      "Vada pav and pav bhaji",
      "Bhel puri at Chowpatty",
      "Marine Drive evening walk",
      "Mumbai's street food culture",
    ],
    destinationSlugs: [
      "girgaon-chowpatty",
      "marine-drive",
      "gateway-of-india",
    ],
  },

  {
    id: "ancient-cave-exploration",
    title: "Ancient Cave Exploration",
    tagline: "Discover centuries of craftsmanship carved into stone.",
    type: "Heritage",
    season: "Winter",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹2,500 – ₹5,000",
    startFrom: "Chhatrapati Sambhajinagar",
    gettingThere:
      "Use the city as a base and arrange separate day trips to Ajanta and Ellora.",
    localTip:
      "Check the different weekly closure days of Ajanta and Ellora before planning your itinerary.",
    highlights: [
      "UNESCO World Heritage sites",
      "Ancient murals and sculptures",
      "Rock-cut architecture",
      "Kailasa temple at Ellora",
    ],
    destinationSlugs: [
      "ajanta-caves",
      "ellora-caves",
    ],
  },

  {
    id: "lakeside-camping-escape",
    title: "Lakeside Camping Escape",
    tagline: "Spend a peaceful evening beside the waters of the Sahyadris.",
    type: "Relaxation",
    season: "Winter",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹1,500 – ₹3,500",
    startFrom: "Pune or Lonavala",
    gettingThere:
      "Travel by road to a registered campsite near Pawna Lake.",
    localTip:
      "Confirm campsite facilities, washrooms and cancellation policies before booking.",
    highlights: [
      "Lakeside tent camping",
      "Sunset photography",
      "Stargazing on clear nights",
      "Outdoor meals",
    ],
    destinationSlugs: [
      "pavana-lake",
    ],
  },

  {
    id: "mahabaleshwar-farm-trail",
    title: "Mahabaleshwar Farm Trail",
    tagline: "Discover strawberry farms, fresh produce and scenic hill roads.",
    type: "Food & Culture",
    season: "Winter",
    duration: "2 days",
    difficulty: "Easy",
    budgetRange: "₹2,000 – ₹4,500",
    startFrom: "Pune",
    gettingThere:
      "Travel by bus or car towards Panchgani and Mahabaleshwar.",
    localTip:
      "Ask farms whether strawberry picking is available before visiting, as harvest conditions vary.",
    highlights: [
      "Seasonal strawberry farms",
      "Fresh local produce",
      "Hill-station viewpoints",
      "Traditional local markets",
    ],
    destinationSlugs: [
      "mahabaleshwar",
      "panchgani",
    ],
  },
];

export default experiences;
