import destinations from "./destinations";
import tourismPlaces from "./tourismPlaces";

export const ORIGIN_CITIES = [
  {
    id: "mumbai",
    name: "Mumbai",
    lat: 19.076,
    lng: 72.8777,
    airport: "BOM (Mumbai)",
    rail: "CSMT / Dadar",
  },
  {
    id: "pune",
    name: "Pune",
    lat: 18.5204,
    lng: 73.8567,
    airport: "PNQ (Pune)",
    rail: "Pune Jn (PUNE)",
  },
  {
    id: "thane",
    name: "Thane",
    lat: 19.2183,
    lng: 72.9781,
    airport: "BOM (Mumbai)",
    rail: "Thane (TNA)",
  },
  {
    id: "nashik",
    name: "Nashik",
    lat: 19.9975,
    lng: 73.7898,
    airport: "ISK (Nashik)",
    rail: "Nashik Road (NK)",
  },
  {
    id: "nagpur",
    name: "Nagpur",
    lat: 21.1458,
    lng: 79.0882,
    airport: "NAG (Nagpur)",
    rail: "Nagpur Jn (NGP)",
  },
  {
    id: "sambhajinagar",
    name: "Chhatrapati Sambhajinagar",
    lat: 19.8762,
    lng: 75.3433,
    airport: "IXU (Aurangabad)",
    rail: "Aurangabad (AWB)",
  },
  {
    id: "kolhapur",
    name: "Kolhapur",
    lat: 16.705,
    lng: 74.2433,
    airport: "KLH (Kolhapur)",
    rail: "CSMT Kolhapur (KOP)",
  },
  {
    id: "solapur",
    name: "Solapur",
    lat: 17.6599,
    lng: 75.9064,
    airport: "PNQ (Pune)",
    rail: "Solapur (SUR)",
  },
  {
    id: "satara",
    name: "Satara",
    lat: 17.6805,
    lng: 74.0183,
    airport: "PNQ (Pune)",
    rail: "Satara (STR)",
  },
  {
    id: "ratnagiri",
    name: "Ratnagiri",
    lat: 16.9902,
    lng: 73.312,
    airport: "GOX (Mopa)",
    rail: "Ratnagiri (RN)",
  },
];

export const DESTINATION_TRIP_META = {
  "gateway-of-india": {
    lat: 18.922,
    lng: 72.8347,
    nearestAirport: {
      name: "Chhatrapati Shivaji Maharaj Intl (BOM)",
      transferKm: 24,
    },
    nearestStation: { name: "CSMT Mumbai", transferKm: 3 },
    entryAndLocalPerDay: 450,
    stayPerNight: 2800,
    foodStops: [
      {
        name: "Bademiya Colaba Stall",
        type: "Street Food Stall",
        specialty: "Seekh Kebabs & Rolls",
        avgCost: 280,
        note: "2 min walk from Gateway",
      },
      {
        name: "Cafe Mondegar",
        type: "Classic Diner",
        specialty: "Quick Lunch & Coolers",
        avgCost: 450,
        note: "Colaba Causeway",
      },
      {
        name: "Aram Vada Pav",
        type: "Iconic Stall",
        specialty: "Mumbai Vada Pav & Kanda Bhaji",
        avgCost: 90,
        note: "Opposite CSMT Station",
      },
    ],
  },
  "ajanta-caves": {
    lat: 20.5519,
    lng: 75.7033,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 100 },
    nearestStation: { name: "Jalgaon Jn (JL)", transferKm: 59 },
    entryAndLocalPerDay: 500,
    stayPerNight: 1800,
    foodStops: [
      {
        name: "MTDC Fardapur Restaurant",
        type: "Highway Lunch Stop",
        specialty: "Maharashtrian Thali",
        avgCost: 260,
        note: "4 km from Ajanta T-Point",
      },
      {
        name: "Sillod Highway Misal & Tea Stall",
        type: "Roadside Stall",
        specialty: "Spicy Misal Pav & Cutting Chai",
        avgCost: 110,
        note: "NH-753F en route from Sambhajinagar",
      },
      {
        name: "Hotel Ajanta Green Dhaba",
        type: "Family Dhaba",
        specialty: "Pithla Bhakri & Veg Kolhapuri",
        avgCost: 240,
        note: "Near Ajanta Foothills",
      },
    ],
  },
  "ellora-caves": {
    lat: 20.0268,
    lng: 75.1771,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 36 },
    nearestStation: { name: "Aurangabad Station (AWB)", transferKm: 29 },
    entryAndLocalPerDay: 400,
    stayPerNight: 1900,
    foodStops: [
      {
        name: "Hotel Kailas Restaurant",
        type: "Lunch Spot",
        specialty: "North & Maharashtrian Thali",
        avgCost: 280,
        note: "Right opposite Ellora Caves",
      },
      {
        name: "Daulatabad Fort Nasta Stall",
        type: "Roadside Stall",
        specialty: "Kanda Poha, Bhaji & Sugarcane Juice",
        avgCost: 85,
        note: "14 km before Ellora",
      },
      {
        name: "Khuldabad Highway Dhaba",
        type: "Dhaba",
        specialty: "Jowar Bhakri & Thecha",
        avgCost: 200,
        note: "3 km from Ellora",
      },
    ],
  },
  lonavala: {
    lat: 18.7557,
    lng: 73.4091,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 72 },
    nearestStation: { name: "Lonavala Station (LNL)", transferKm: 2 },
    entryAndLocalPerDay: 400,
    stayPerNight: 2400,
    foodStops: [
      {
        name: "Khalapur Food Mall (Expressway)",
        type: "Highway Plaza",
        specialty: "Vada Pav, Dosa & Coffee",
        avgCost: 180,
        note: "Mumbai–Pune Expressway",
      },
      {
        name: "Rama Krishna Restaurant",
        type: "Lunch Spot",
        specialty: "South Indian & Veg Thali",
        avgCost: 300,
        note: "Old Mumbai–Pune Hwy, Lonavala",
      },
      {
        name: "Sunny Da Dhaba / Buvachi Misal",
        type: "Iconic Highway Stop",
        specialty: "Puneri Misal & Corn Pakoda",
        avgCost: 160,
        note: "Karla / Lonavala stretch",
      },
    ],
  },
  mahabaleshwar: {
    lat: 17.9307,
    lng: 73.6477,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 128 },
    nearestStation: { name: "Wathar / Satara Station", transferKm: 60 },
    entryAndLocalPerDay: 450,
    stayPerNight: 2600,
    foodStops: [
      {
        name: "Mapro Garden Cafe",
        type: "Famous Highway Stop",
        specialty: "Wood-fired Pizza & Strawberry Cream",
        avgCost: 320,
        note: "Panchgani–Mahabaleshwar Rd",
      },
      {
        name: "Wai Ghat Corn & Maggi Stall",
        type: "Roadside Stall",
        specialty: "Roasted Bhutta, Kanda Bhaji & Chai",
        avgCost: 100,
        note: "Pasarni Ghat viewpoint",
      },
      {
        name: "Bagicha Corner",
        type: "Local Eatery",
        specialty: "Chana Patties & Fresh Berry Shakes",
        avgCost: 180,
        note: "Near Venna Lake",
      },
    ],
  },
  shirdi: {
    lat: 19.7645,
    lng: 74.4762,
    nearestAirport: { name: "Shirdi Airport (SAG)", transferKm: 15 },
    nearestStation: { name: "Sainagar Shirdi (SNSI)", transferKm: 3 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1600,
    foodStops: [
      {
        name: "Sai Prasadalaya",
        type: "Temple Dining Hall",
        specialty: "Hygienic Prasad Lunch",
        avgCost: 50,
        note: "1 km from Sai Baba Temple",
      },
      {
        name: "Sinnar Highway Misal Point",
        type: "Roadside Stall",
        specialty: "Nashik-style Misal Pav",
        avgCost: 120,
        note: "Samruddhi / Nashik–Shirdi Rd",
      },
      {
        name: "Hotel Ahimsa Pure Veg",
        type: "Family Restaurant",
        specialty: "Gujarati & Maharashtrian Thali",
        avgCost: 240,
        note: "Nagar–Manmad Highway",
      },
    ],
  },
  "raigad-fort": {
    lat: 18.2347,
    lng: 73.4464,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 140 },
    nearestStation: { name: "Veer Station (VEER)", transferKm: 42 },
    entryAndLocalPerDay: 550,
    stayPerNight: 1700,
    foodStops: [
      {
        name: "Pachad Village Zunka Bhakri Stall",
        type: "Village Stall",
        specialty: "Zunka Bhakri, Thecha & Taak",
        avgCost: 140,
        note: "Base village near Ropeway",
      },
      {
        name: "Mahad NH-66 Highway Dhaba",
        type: "Highway Lunch Stop",
        specialty: "Konkani Veg/Fish Thali",
        avgCost: 250,
        note: "24 km before Raigad",
      },
      {
        name: "Maha Darwaja Nimbu Pani Stall",
        type: "Trekker Stall",
        specialty: "Kokum Sherbet & Poha",
        avgCost: 70,
        note: "On the fort trail",
      },
    ],
  },
  "alibaug-beach": {
    lat: 18.6414,
    lng: 72.8722,
    nearestAirport: { name: "Mumbai Airport (BOM)", transferKm: 98 },
    nearestStation: { name: "Pen Station (PEN)", transferKm: 30 },
    entryAndLocalPerDay: 400,
    stayPerNight: 2300,
    foodStops: [
      {
        name: "Vadkhal Naka Vada Pav & Chai Stalls",
        type: "Highway Junction",
        specialty: "Hot Vada Pav & Kokum Soda",
        avgCost: 90,
        note: "Pen–Alibaug Road",
      },
      {
        name: "Sanman Restaurant",
        type: "Local Lunch Spot",
        specialty: "Malvani Surmai & Veg Thali",
        avgCost: 340,
        note: "Near Alibaug Bus Stand",
      },
      {
        name: "Mandwa Jetty Boardwalk Stalls",
        type: "Coastal Stall",
        specialty: "Kanda Bhaji & Solkadhi",
        avgCost: 130,
        note: "If arriving via Ro-Ro/Ferry",
      },
    ],
  },
  "tarkarli-beach": {
    lat: 16.0126,
    lng: 73.4892,
    nearestAirport: { name: "Sindhudurg Airport (SDW)", transferKm: 23 },
    nearestStation: { name: "Kudal Station (KUDL)", transferKm: 33 },
    entryAndLocalPerDay: 650,
    stayPerNight: 2100,
    foodStops: [
      {
        name: "Chaitanya Malvan",
        type: "Famous Lunch Spot",
        specialty: "Authentic Malvani Thali & Solkadhi",
        avgCost: 320,
        note: "Malvan Market (6 km before Tarkarli)",
      },
      {
        name: "Kasal Highway Khanaval",
        type: "Highway Eatery",
        specialty: "Ghavan Chutney & Fish Curry",
        avgCost: 210,
        note: "NH-66 en route",
      },
      {
        name: "Tarkarli Beach Shack Stalls",
        type: "Beachside Stall",
        specialty: "Fresh Coconut Water & Pohe",
        avgCost: 100,
        note: "Along Tarkarli Shoreline",
      },
    ],
  },
  panchgani: {
    lat: 17.924,
    lng: 73.7985,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 110 },
    nearestStation: { name: "Satara Station (STR)", transferKm: 52 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2300,
    foodStops: [
      {
        name: "Lucky Restaurant & Bakery",
        type: "Local Lunch Spot",
        specialty: "Parsi & Maharashtrian Meals",
        avgCost: 290,
        note: "Panchgani Main Market",
      },
      {
        name: "Table Land Corn & Chaat Stall",
        type: "Viewpoint Stall",
        specialty: "Masala Corn & Strawberry Cup",
        avgCost: 110,
        note: "Near Table Land entrance",
      },
      {
        name: "Shirwal Highway Food Court",
        type: "Highway Stop",
        specialty: "Misal Pav & South Indian Tiffin",
        avgCost: 160,
        note: "NH-48 Pune–Satara stretch",
      },
    ],
  },
  matheran: {
    lat: 18.9866,
    lng: 73.2679,
    nearestAirport: { name: "Mumbai Airport (BOM)", transferKm: 83 },
    nearestStation: { name: "Neral Jn (NRL)", transferKm: 11 },
    entryAndLocalPerDay: 450,
    stayPerNight: 2200,
    foodStops: [
      {
        name: "Neral Station Vada Pav & Tea Stalls",
        type: "Station Stall",
        specialty: "Batata Vada, Bhaji & Chai",
        avgCost: 80,
        note: "Before Toy Train / Cab climb",
      },
      {
        name: "Shabbir's Biryani / Panorama Cafe",
        type: "Market Lunch Spot",
        specialty: "Thali & Local Biryani",
        avgCost: 270,
        note: "MG Road, Matheran",
      },
      {
        name: "Echo Point Kokum & Corn Stall",
        type: "Trail Stall",
        specialty: "Chilled Kokum & Maggi",
        avgCost: 95,
        note: "Along walking trail",
      },
    ],
  },
  "sinhagad-fort": {
    lat: 18.3663,
    lng: 73.7559,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 42 },
    nearestStation: { name: "Pune Jn (PUNE)", transferKm: 34 },
    entryAndLocalPerDay: 250,
    stayPerNight: 1600,
    foodStops: [
      {
        name: "Fort-Top Pithla Bhakri Stalls",
        type: "Iconic Fort Stalls",
        specialty: "Pithla Bhakri, Kanda Bhaji & Matka Dahi",
        avgCost: 160,
        note: "Inside Sinhagad Fort",
      },
      {
        name: "Khadakwasla Chowpatty Stalls",
        type: "Lakeside Stall",
        specialty: "Bhel, Roasted Corn & Chai",
        avgCost: 90,
        note: "En route along Khadakwasla Dam",
      },
      {
        name: "Donje Phata Highway Hotel",
        type: "Lunch Stop",
        specialty: "Gavran Thali",
        avgCost: 220,
        note: "Base of Sinhagad Ghat",
      },
    ],
  },
  "lonar-lake": {
    lat: 19.9765,
    lng: 76.5082,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 140 },
    nearestStation: { name: "Jalna Station (J)", transferKm: 90 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1500,
    foodStops: [
      {
        name: "MTDC Lonar Crater Restaurant",
        type: "Lunch Spot",
        specialty: "Vidarbha-style Veg Thali",
        avgCost: 220,
        note: "Overlooking Lonar Crater",
      },
      {
        name: "Sultanpur Phata Tea & Nasta Stall",
        type: "Highway Stall",
        specialty: "Kachori, Samosa & Chai",
        avgCost: 85,
        note: "Samruddhi / Mehkar Road",
      },
      {
        name: "Hotel Sahyadri Dhaba",
        type: "Highway Dhaba",
        specialty: "Shev Bhaji & Bhakri",
        avgCost: 190,
        note: "Lonar–Jalna Road",
      },
    ],
  },
  bhandardara: {
    lat: 19.5389,
    lng: 73.7604,
    nearestAirport: { name: "Nashik Airport (ISK)", transferKm: 92 },
    nearestStation: { name: "Igatpuri Station (IGP)", transferKm: 42 },
    entryAndLocalPerDay: 350,
    stayPerNight: 1900,
    foodStops: [
      {
        name: "Ghoti Highway Misal & Dhaba",
        type: "Highway Stop",
        specialty: "Hot Misal Pav & Kanda Bhaji",
        avgCost: 140,
        note: "NH-160 before Bhandardara turn",
      },
      {
        name: "Shendi Lakeside Village Kitchen",
        type: "Local Lunch Spot",
        specialty: "Home-cooked Pithla Bhakri & Rice",
        avgCost: 210,
        note: "Near Arthur Lake",
      },
      {
        name: "Randha Falls Roadside Stalls",
        type: "Viewpoint Stall",
        specialty: "Maggi, Corn & Masala Chai",
        avgCost: 90,
        note: "10 km from Bhandardara",
      },
    ],
  },
  "devkund-waterfall": {
    lat: 18.4581,
    lng: 73.395,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 112 },
    nearestStation: { name: "Mangaon / Roha Station", transferKm: 32 },
    entryAndLocalPerDay: 450,
    stayPerNight: 1600,
    foodStops: [
      {
        name: "Bhira Village Home-Food Stalls",
        type: "Base Village Stall",
        specialty: "Poha, Pithla Bhakri & Fresh Limbu Pani",
        avgCost: 150,
        note: "Trek starting point (Bhira)",
      },
      {
        name: "Tamhini Ghat Pakoda & Chai Stall",
        type: "Ghat Stall",
        specialty: "Kanda Bhaji & Cutting Chai",
        avgCost: 100,
        note: "Scenic Tamhini Ghat route",
      },
      {
        name: "Mulshi Lakeside Dhaba",
        type: "Highway Lunch Stop",
        specialty: "Maharashtrian Thali",
        avgCost: 240,
        note: "En route from Pune",
      },
    ],
  },
  "ganpatipule-beach": {
    lat: 17.1448,
    lng: 73.2665,
    nearestAirport: { name: "Mopa Airport Goa (GOX)", transferKm: 195 },
    nearestStation: { name: "Ratnagiri Station (RN)", transferKm: 28 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2200,
    foodStops: [
      {
        name: "Mehendale's Swad Dining",
        type: "Local Lunch Spot",
        specialty: "Ukadiche Modak & Konkani Thali",
        avgCost: 260,
        note: "Near Ganpatipule Temple",
      },
      {
        name: "Hathkhamba Highway Nasta Stall",
        type: "Highway Junction",
        specialty: "Ghavan, Pohe & Kokum Sherbet",
        avgCost: 110,
        note: "NH-66 Ratnagiri junction",
      },
      {
        name: "Aare-Ware Coastal Tea Stall",
        type: "Scenic Stall",
        specialty: "Tender Coconut & Bhaji",
        avgCost: 90,
        note: "Coastal road to Ganpatipule",
      },
    ],
  },
  harihareshwar: {
    lat: 17.9946,
    lng: 73.0218,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 175 },
    nearestStation: { name: "Mangaon Station (MNI)", transferKm: 60 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1900,
    foodStops: [
      {
        name: "Mangaon NH-66 Vada Pav & Thali Stop",
        type: "Highway Stop",
        specialty: "Konkani Thali & Solkadhi",
        avgCost: 220,
        note: "Before Shrivardhan turn",
      },
      {
        name: "MTDC Harihareshwar Canteen",
        type: "Beachside Lunch",
        specialty: "Simple Veg/Fish Konkani Meals",
        avgCost: 240,
        note: "Near Harihareshwar Beach",
      },
      {
        name: "Shrivardhan Market Chaat & Juice Stall",
        type: "Town Stall",
        specialty: "Kokum Sarbat & Batata Vada",
        avgCost: 90,
        note: "18 km before Harihareshwar",
      },
    ],
  },
  amboli: {
    lat: 15.9647,
    lng: 74.0036,
    nearestAirport: { name: "Belagavi (IXG) / Mopa (GOX)", transferKm: 68 },
    nearestStation: { name: "Sawantwadi Road (SWV)", transferKm: 30 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1800,
    foodStops: [
      {
        name: "Amboli Waterfall Bhaji & Chai Stalls",
        type: "Waterfall Stall",
        specialty: "Hot Kanda Bhaji, Maggi & Ginger Tea",
        avgCost: 100,
        note: "Main Amboli Waterfall",
      },
      {
        name: "Vithal Kamat / Ajara Highway Dhaba",
        type: "Highway Lunch Stop",
        specialty: "Kolhapuri & Malvani Thali",
        avgCost: 240,
        note: "Kolhapur–Amboli Road",
      },
      {
        name: "Hotel JRD Pure Veg",
        type: "Local Lunch Spot",
        specialty: "Home-style Thali & Solkadhi",
        avgCost: 230,
        note: "Amboli Bazaar",
      },
    ],
  },
  "thoseghar-waterfall": {
    lat: 17.5988,
    lng: 73.8473,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 138 },
    nearestStation: { name: "Satara Station (STR)", transferKm: 28 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1700,
    foodStops: [
      {
        name: "Thoseghar Village Zunka Bhakri Stall",
        type: "Village Stall",
        specialty: "Pithla Bhakri, Thecha & Curd",
        avgCost: 140,
        note: "Near waterfall entry gate",
      },
      {
        name: "Satara Kandi Pedhe & Misal Point",
        type: "City Stop",
        specialty: "Satari Misal & Kandi Pedhe",
        avgCost: 150,
        note: "Satara Town (26 km away)",
      },
      {
        name: "Chalkewadi Windmill Tea Stall",
        type: "Plateau Stall",
        specialty: "Hot Tea & Roasted Corn",
        avgCost: 80,
        note: "4 km ahead of Thoseghar",
      },
    ],
  },
  "pratapgad-fort": {
    lat: 17.9375,
    lng: 73.5806,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 145 },
    nearestStation: { name: "Satara / Veer Station", transferKm: 75 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2100,
    foodStops: [
      {
        name: "Pratapgad Foothills Zunka Bhakri Kendra",
        type: "Foothills Stall",
        specialty: "Zunka Bhakri, Bhaji & Taak",
        avgCost: 150,
        note: "Right below fort steps",
      },
      {
        name: "Ambenali Ghat Tea & Corn Stall",
        type: "Ghat Stall",
        specialty: "Masala Chai & Kanda Bhaji",
        avgCost: 90,
        note: "Mahabaleshwar–Poladpur Rd",
      },
      {
        name: "Poladpur Highway Dhaba",
        type: "Highway Lunch Stop",
        specialty: "Maharashtrian Veg/Non-Veg Thali",
        avgCost: 240,
        note: "NH-66 Konkan approach",
      },
    ],
  },
};

function hashSlug(slug = "") {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getDestinationTripMeta(slug) {
  if (DESTINATION_TRIP_META[slug]) {
    return DESTINATION_TRIP_META[slug];
  }

  const dest = destinations.find((d) => d.slug === slug);
  const matchedPlace = dest
    ? tourismPlaces.find(
        (p) => p.name.toLowerCase() === dest.name.toLowerCase()
      )
    : null;

  const h = hashSlug(slug);
  const district = dest?.district || "Maharashtra";
  const category = dest?.category || "Destination";

  const lat =
    typeof dest?.latitude === "number"
      ? dest.latitude
      : typeof matchedPlace?.latitude === "number"
      ? matchedPlace.latitude
      : Number((16.5 + ((h % 500) / 500) * 4.5).toFixed(4));

  const lng =
    typeof dest?.longitude === "number"
      ? dest.longitude
      : typeof matchedPlace?.longitude === "number"
      ? matchedPlace.longitude
      : Number((73.0 + (((h >>> 8) % 600) / 600) * 6.0).toFixed(4));

  const nearestHub = ORIGIN_CITIES.reduce((best, city) => {
    const d = haversineKm(lat, lng, city.lat, city.lng);
    return d < best.dist ? { city, dist: d } : best;
  }, { city: ORIGIN_CITIES[0], dist: Infinity }).city;

  const meta = {
    lat,
    lng,
    nearestAirport: {
      name: nearestHub.airport,
      transferKm: Math.max(15, Math.round(nearestHub.dist * 0.4)),
    },
    nearestStation: {
      name: nearestHub.rail,
      transferKm: Math.max(10, Math.round(nearestHub.dist * 0.35)),
    },
    entryAndLocalPerDay: 350 + (h % 3) * 100,
    stayPerNight: 1700 + (h % 5) * 200,
    foodStops: [
      {
        name: `${district} Highway Misal & Tea Stall`,
        type: "Roadside Stall",
        specialty: "Misal Pav, Kanda Bhaji & Cutting Chai",
        avgCost: 110,
        note: `En route in ${district}`,
      },
      {
        name: `${dest?.name || category} Local Kitchen`,
        type: "Lunch Spot",
        specialty: "Maharashtrian Thali & Pithla Bhakri",
        avgCost: 220,
        note: `Near ${dest?.name || district}`,
      },
      {
        name: `${district} Refreshment Point`,
        type: "Snack Stall",
        specialty: "Poha, Sabudana Khichdi & Lemonade",
        avgCost: 90,
        note: `Along ${district} approach road`,
      },
    ],
  };

  DESTINATION_TRIP_META[slug] = meta;
  return meta;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDuration(hours) {
  const totalMins = Math.max(20, Math.round(hours * 60));
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function optimizeDestinationOrder(origin, selectedDestinations) {
  if (!origin || selectedDestinations.length <= 1) return selectedDestinations;

  const remaining = [...selectedDestinations];
  const ordered = [];
  let currentLat = origin.lat;
  let currentLng = origin.lng;

  while (remaining.length > 0) {
    let nearestIdx = 0;
    let nearestDist = Infinity;

    remaining.forEach((dest, idx) => {
      const meta = getDestinationTripMeta(dest.slug);
      const dist = haversineKm(currentLat, currentLng, meta.lat, meta.lng);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = idx;
      }
    });

    const [nextDest] = remaining.splice(nearestIdx, 1);
    ordered.push(nextDest);
    const nextMeta = getDestinationTripMeta(nextDest.slug);
    currentLat = nextMeta.lat;
    currentLng = nextMeta.lng;
  }

  return ordered;
}

export function generateMultiDestinationTripPlan({
  origin,
  destinationsList,
  travelers = 2,
  days = 2,
  roundTrip = true,
  autoOptimize = true,
}) {
  if (!origin || !destinationsList || destinationsList.length === 0)
    return null;

  const orderedDestinations = autoOptimize
    ? optimizeDestinationOrder(origin, destinationsList)
    : destinationsList;

  const effectiveDays = Math.max(days, orderedDestinations.length);
  const nights = Math.max(0, effectiveDays - 1);
  const roomsNeeded = Math.ceil(travelers / 2);

  const legs = [];
  const allFoodStopMarkers = [];

  let prevPoint = { name: origin.name, lat: origin.lat, lng: origin.lng };

  orderedDestinations.forEach((dest, index) => {
    const meta = getDestinationTripMeta(dest.slug);

    const straightKm = Math.max(
      10,
      haversineKm(prevPoint.lat, prevPoint.lng, meta.lat, meta.lng)
    );
    const roadKm = Math.round(straightKm * 1.25);
    const railKm = Math.round(straightKm * 1.18);
    const roadHours = roadKm / 50 + (roadKm > 150 ? 0.5 : 0);

    const stopsForLeg =
      orderedDestinations.length === 1
        ? meta.foodStops
        : meta.foodStops.slice(0, 2);
    const legFoodMarkers = stopsForLeg.map((stop, sIdx) => {
      const t = stopsForLeg.length === 1 ? 0.55 : 0.4 + sIdx * 0.35;
      return {
        ...stop,
        legIndex: index + 1,
        legLabel: `${prevPoint.name} → ${dest.name}`,
        lat: prevPoint.lat + (meta.lat - prevPoint.lat) * t,
        lng: prevPoint.lng + (meta.lng - prevPoint.lng) * t,
        approxKmFromLegStart: Math.round(roadKm * t),
      };
    });

    allFoodStopMarkers.push(...legFoodMarkers);

    legs.push({
      legNumber: index + 1,
      fromName: prevPoint.name,
      toName: dest.name,
      toSlug: dest.slug,
      isReturnLeg: false,
      straightKm: Math.round(straightKm),
      roadKm,
      railKm,
      roadEta: formatDuration(roadHours),
      roadHours,
      foodStops: legFoodMarkers,
      meta,
    });

    prevPoint = { name: dest.name, lat: meta.lat, lng: meta.lng };
  });

  if (legs.length === 0) return null;

  let returnLeg = null;
  if (roundTrip) {
    const straightKm = Math.max(
      10,
      haversineKm(prevPoint.lat, prevPoint.lng, origin.lat, origin.lng)
    );
    const roadKm = Math.round(straightKm * 1.25);
    const railKm = Math.round(straightKm * 1.18);
    const roadHours = roadKm / 50 + (roadKm > 150 ? 0.5 : 0);

    returnLeg = {
      legNumber: legs.length + 1,
      fromName: prevPoint.name,
      toName: origin.name,
      isReturnLeg: true,
      straightKm: Math.round(straightKm),
      roadKm,
      railKm,
      roadEta: formatDuration(roadHours),
      roadHours,
      foodStops: [],
      meta: null,
    };
  }

  const allLegs = returnLeg ? [...legs, returnLeg] : legs;
  const totalRoadKm = allLegs.reduce((sum, l) => sum + l.roadKm, 0);
  const totalRailKm = allLegs.reduce((sum, l) => sum + l.railKm, 0);
  const totalRoadHours = allLegs.reduce((sum, l) => sum + l.roadHours, 0);

  const firstMeta = getDestinationTripMeta(orderedDestinations[0].slug);
  const lastMeta = getDestinationTripMeta(
    orderedDestinations[orderedDestinations.length - 1].slug
  );

  const interStopRoadKm = legs.slice(1).reduce((sum, l) => sum + l.roadKm, 0);

  const entryStraightKm = legs[0].straightKm;
  const exitStraightKm = returnLeg ? returnLeg.straightKm : 0;
  const airPractical = entryStraightKm >= 180 || exitStraightKm >= 180;

  const airFlightHours =
    entryStraightKm / 650 + 1.6 + (roundTrip ? exitStraightKm / 650 + 1.6 : 0);
  const airTransferKm =
    firstMeta.nearestAirport.transferKm +
    (roundTrip ? lastMeta.nearestAirport.transferKm : 0) +
    interStopRoadKm;
  const airTotalHours = airFlightHours + airTransferKm / 45;

  const airTicketPerPerson = Math.round(
    2400 +
      entryStraightKm * 4.2 +
      (roundTrip ? 2400 + exitStraightKm * 4.2 : 0)
  );
  const airGroundCost = Math.round(
    airTransferKm * 15 + Math.floor(airTransferKm / 75) * 115
  );

  const railTransferKm =
    firstMeta.nearestStation.transferKm +
    (roundTrip ? lastMeta.nearestStation.transferKm : 0) +
    Math.round(interStopRoadKm * 0.45);
  const railMainKm = Math.max(20, totalRailKm - railTransferKm);
  const railTotalHours =
    railMainKm / 56 + railTransferKm / 40 + 0.4 * (roundTrip ? 2 : 1);

  const railTicketPerPerson = Math.round(
    160 * (roundTrip ? 2 : 1) + railMainKm * 1.35
  );
  const railGroundCost = Math.round(Math.max(150, railTransferKm * 16));

  const roadCabAndTollCost = Math.round(
    totalRoadKm * 13.5 + Math.floor(totalRoadKm / 75) * 115
  );

  const enRouteFoodCost = allFoodStopMarkers.reduce(
    (sum, s) => sum + s.avgCost * travelers,
    0
  );
  const dailyMealsCost = 420 * travelers * effectiveDays;

  const avgEntryPerDay = Math.round(
    orderedDestinations.reduce(
      (sum, d) => sum + (getDestinationTripMeta(d.slug)?.entryAndLocalPerDay || 350),
      0
    ) / orderedDestinations.length
  );
  const localAndEntryCost = avgEntryPerDay * travelers * effectiveDays;

  const avgStayPerNight = Math.round(
    orderedDestinations.reduce(
      (sum, d) => sum + (getDestinationTripMeta(d.slug)?.stayPerNight || 2000),
      0
    ) / orderedDestinations.length
  );
  const stayCost = nights * roomsNeeded * avgStayPerNight;

  const buildBreakdown = (primaryTransport, lastMile, modeKey) => {
    const subtotal =
      primaryTransport +
      lastMile +
      enRouteFoodCost +
      dailyMealsCost +
      localAndEntryCost +
      stayCost;
    const contingency = Math.round(subtotal * 0.05);
    const total = subtotal + contingency;

    return {
      modeKey,
      items: [
        {
          label: `Primary Transport (${orderedDestinations.length} stop${orderedDestinations.length > 1 ? "s" : ""}, ${roundTrip ? "Round Trip" : "One Way"})`,
          amount: primaryTransport,
        },
        {
          label:
            orderedDestinations.length > 1 && modeKey !== "roadways"
              ? "Airport/Station Transfers & Inter-Stop Cabs"
              : "Last-Mile Transfers / Tolls",
          amount: lastMile,
        },
        {
          label: `En-Route Food Stalls (${allFoodStopMarkers.length} stops)`,
          amount: enRouteFoodCost,
        },
        {
          label: `Destination Meals (${effectiveDays} day${effectiveDays > 1 ? "s" : ""})`,
          amount: dailyMealsCost,
        },
        {
          label: "Sightseeing & Entry Fees (All Stops)",
          amount: localAndEntryCost,
        },
        ...(nights > 0
          ? [
              {
                label: `Stay (${nights} night${nights > 1 ? "s" : ""}, ${roomsNeeded} room${roomsNeeded > 1 ? "s" : ""})`,
                amount: stayCost,
              },
            ]
          : []),
        { label: "5% Price Variance Buffer", amount: contingency },
      ],
      total,
      perPerson: Math.round(total / travelers),
    };
  };

  const stopNamesChain = orderedDestinations.map((d) => d.name).join(" → ");

  return {
    origin,
    destinations: orderedDestinations,
    stopNamesChain,
    legs,
    returnLeg,
    allLegs,
    totalRoadKm,
    totalRailKm,
    travelers,
    days: effectiveDays,
    roundTrip,
    foodStopMarkers: allFoodStopMarkers,
    modes: [
      {
        id: "airways",
        title: "Airways",
        badge: airPractical
          ? "Fastest Long-Haul"
          : "Short Distance — Road/Rail Better",
        practical: airPractical,
        eta: formatDuration(airTotalHours),
        distanceLabel: `${entryStraightKm + exitStraightKm} km air + ${airTransferKm} km road hops`,
        routeSummary: `${origin.airport || "Origin Airport"} → ${firstMeta.nearestAirport.name} → ${stopNamesChain}`,
        notes:
          orderedDestinations.length > 1
            ? "Includes flights to/from nearest airport hubs plus private cab transfers between destinations."
            : "Includes 90 min airport check-in buffer plus cab transfer to destination.",
        breakdown: buildBreakdown(
          airTicketPerPerson * travelers,
          airGroundCost,
          "airways"
        ),
      },
      {
        id: "railways",
        title: "Railways",
        badge: "Best Value",
        practical: true,
        eta: formatDuration(railTotalHours),
        distanceLabel: `${railMainKm} km rail + ${railTransferKm} km local transfers`,
        routeSummary: `${origin.rail || "Origin Station"} → ${firstMeta.nearestStation.name} → ${stopNamesChain}`,
        notes:
          "Express / 3AC average rail fares combined with station-to-destination transfers across stops.",
        breakdown: buildBreakdown(
          railTicketPerPerson * travelers,
          railGroundCost,
          "railways"
        ),
      },
      {
        id: "roadways",
        title: "Roadways",
        badge:
          orderedDestinations.length > 1
            ? "Best for Multi-Stop"
            : "Most Flexible & Scenic",
        practical: true,
        eta: formatDuration(totalRoadHours),
        distanceLabel: `${totalRoadKm} km total circuit (${allLegs.length} leg${allLegs.length > 1 ? "s" : ""})`,
        routeSummary: `${origin.name} → ${stopNamesChain}${roundTrip ? ` → ${origin.name}` : ""}`,
        notes:
          "Door-to-door highway circuit (~₹13.5/km + FASTag tolls) with curated food stalls on every leg.",
        breakdown: buildBreakdown(roadCabAndTollCost, 0, "roadways"),
      },
    ],
  };
}