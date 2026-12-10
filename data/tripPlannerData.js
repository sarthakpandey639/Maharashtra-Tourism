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
  },
  "marine-drive": {
    lat: 18.9432,
    lng: 72.8235,
    nearestAirport: {
      name: "Chhatrapati Shivaji Maharaj Intl (BOM)",
      transferKm: 22,
    },
    nearestStation: { name: "Churchgate / Marine Lines", transferKm: 1 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2800,
  },
  "ajanta-caves": {
    lat: 20.5519,
    lng: 75.7033,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 100 },
    nearestStation: { name: "Jalgaon Jn (JL)", transferKm: 59 },
    entryAndLocalPerDay: 500,
    stayPerNight: 1800,
  },
  "ellora-caves": {
    lat: 20.0268,
    lng: 75.1771,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 36 },
    nearestStation: { name: "Aurangabad Station (AWB)", transferKm: 29 },
    entryAndLocalPerDay: 400,
    stayPerNight: 1900,
  },
  lonavala: {
    lat: 18.7557,
    lng: 73.4091,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 72 },
    nearestStation: { name: "Lonavala Station (LNL)", transferKm: 2 },
    entryAndLocalPerDay: 400,
    stayPerNight: 2400,
  },
  mahabaleshwar: {
    lat: 17.9307,
    lng: 73.6477,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 128 },
    nearestStation: { name: "Wathar / Satara Station", transferKm: 60 },
    entryAndLocalPerDay: 450,
    stayPerNight: 2600,
  },
  shirdi: {
    lat: 19.7645,
    lng: 74.4762,
    nearestAirport: { name: "Shirdi Airport (SAG)", transferKm: 15 },
    nearestStation: { name: "Sainagar Shirdi (SNSI)", transferKm: 3 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1600,
  },
  "raigad-fort": {
    lat: 18.2347,
    lng: 73.4464,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 140 },
    nearestStation: { name: "Veer Station (VEER)", transferKm: 42 },
    entryAndLocalPerDay: 550,
    stayPerNight: 1700,
  },
  "alibaug-beach": {
    lat: 18.6414,
    lng: 72.8722,
    nearestAirport: { name: "Mumbai Airport (BOM)", transferKm: 98 },
    nearestStation: { name: "Pen Station (PEN)", transferKm: 30 },
    entryAndLocalPerDay: 400,
    stayPerNight: 2300,
  },
  "tarkarli-beach": {
    lat: 16.0126,
    lng: 73.4892,
    nearestAirport: { name: "Sindhudurg Airport (SDW)", transferKm: 23 },
    nearestStation: { name: "Kudal Station (KUDL)", transferKm: 33 },
    entryAndLocalPerDay: 650,
    stayPerNight: 2100,
  },
  panchgani: {
    lat: 17.924,
    lng: 73.7985,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 110 },
    nearestStation: { name: "Satara Station (STR)", transferKm: 52 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2300,
  },
  matheran: {
    lat: 18.9866,
    lng: 73.2679,
    nearestAirport: { name: "Mumbai Airport (BOM)", transferKm: 83 },
    nearestStation: { name: "Neral Jn (NRL)", transferKm: 11 },
    entryAndLocalPerDay: 450,
    stayPerNight: 2200,
  },
  "sinhagad-fort": {
    lat: 18.3663,
    lng: 73.7559,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 42 },
    nearestStation: { name: "Pune Jn (PUNE)", transferKm: 34 },
    entryAndLocalPerDay: 250,
    stayPerNight: 1600,
  },
  "lonar-lake": {
    lat: 19.9765,
    lng: 76.5082,
    nearestAirport: { name: "Aurangabad Airport (IXU)", transferKm: 140 },
    nearestStation: { name: "Jalna Station (J)", transferKm: 90 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1500,
  },
  bhandardara: {
    lat: 19.5389,
    lng: 73.7604,
    nearestAirport: { name: "Nashik Airport (ISK)", transferKm: 92 },
    nearestStation: { name: "Igatpuri Station (IGP)", transferKm: 42 },
    entryAndLocalPerDay: 350,
    stayPerNight: 1900,
  },
  "devkund-waterfall": {
    lat: 18.4581,
    lng: 73.395,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 112 },
    nearestStation: { name: "Mangaon / Roha Station", transferKm: 32 },
    entryAndLocalPerDay: 450,
    stayPerNight: 1600,
  },
  "ganpatipule-beach": {
    lat: 17.1448,
    lng: 73.2665,
    nearestAirport: { name: "Mopa Airport Goa (GOX)", transferKm: 195 },
    nearestStation: { name: "Ratnagiri Station (RN)", transferKm: 28 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2200,
  },
  harihareshwar: {
    lat: 17.9946,
    lng: 73.0218,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 175 },
    nearestStation: { name: "Mangaon Station (MNI)", transferKm: 60 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1900,
  },
  amboli: {
    lat: 15.9647,
    lng: 74.0036,
    nearestAirport: { name: "Belagavi (IXG) / Mopa (GOX)", transferKm: 68 },
    nearestStation: { name: "Sawantwadi Road (SWV)", transferKm: 30 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1800,
  },
  "thoseghar-waterfall": {
    lat: 17.5988,
    lng: 73.8473,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 138 },
    nearestStation: { name: "Satara Station (STR)", transferKm: 28 },
    entryAndLocalPerDay: 300,
    stayPerNight: 1700,
  },
  "pratapgad-fort": {
    lat: 17.9375,
    lng: 73.5806,
    nearestAirport: { name: "Pune Airport (PNQ)", transferKm: 145 },
    nearestStation: { name: "Satara / Veer Station", transferKm: 75 },
    entryAndLocalPerDay: 350,
    stayPerNight: 2100,
  },
};

function hashSlug(slug = "") {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function parseBudgetRangeInr(budgetStr) {
  if (!budgetStr || typeof budgetStr !== "string") return null;
  const matches = budgetStr.match(/\d[\d,]*/g);
  if (!matches || matches.length === 0) return null;
  const nums = matches
    .map((n) => Number(n.replace(/,/g, "")))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (nums.length === 0) return null;
  if (nums.length === 1) {
    return { min: nums[0], max: nums[0], mid: nums[0] };
  }
  const min = Math.min(nums[0], nums[1]);
  const max = Math.max(nums[0], nums[1]);
  return { min, max, mid: Math.round((min + max) / 2) };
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

  const nearestHub = ORIGIN_CITIES.reduce(
    (best, city) => {
      const d = haversineKm(lat, lng, city.lat, city.lng);
      return d < best.dist ? { city, dist: d } : best;
    },
    { city: ORIGIN_CITIES[0], dist: Infinity }
  );

  const hubCity = nearestHub.city;
  const hubDistKm = Number.isFinite(nearestHub.dist) ? nearestHub.dist : 40;

  const meta = {
    lat,
    lng,
    nearestAirport: {
      name: hubCity.airport,
      transferKm: Math.max(15, Math.round(hubDistKm * 0.4)),
    },
    nearestStation: {
      name: hubCity.rail,
      transferKm: Math.max(10, Math.round(hubDistKm * 0.35)),
    },
    entryAndLocalPerDay: 350 + (h % 3) * 100,
    stayPerNight: 1700 + (h % 5) * 200,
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
  const totalMins = Math.max(15, Math.round((Number(hours) || 0) * 60));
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

function extractAirportCode(label = "") {
  const match = label.match(/\(([A-Z]{3})\)/i);
  if (match) return match[1].toUpperCase();
  const prefix = label.trim().slice(0, 3).toUpperCase();
  return /^[A-Z]{3}$/.test(prefix) && prefix !== "NEA" ? prefix : "";
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function evaluateSeasonFit(travelDateStr, orderedDestinations, detailsBySlug) {
  if (!travelDateStr) return null;
  const parsed = new Date(`${travelDateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const monthIdx = parsed.getMonth();
  const monthName = MONTH_NAMES[monthIdx];
  const isMonsoon = monthIdx >= 5 && monthIdx <= 8; // Jun - Sep
  const isPeakSummer = monthIdx >= 3 && monthIdx <= 4; // Apr - May

  const stopNotes = orderedDestinations.map((dest) => {
    const info = detailsBySlug?.[dest.slug] || {};
    const bestTime = info.bestTime || "October to March";
    const lowerBest = bestTime.toLowerCase();
    const cat = (dest.category || "").toLowerCase();

    const prefersMonsoon =
      lowerBest.includes("monsoon") ||
      lowerBest.includes("july") ||
      lowerBest.includes("august") ||
      cat.includes("waterfall");

    if (isMonsoon && !prefersMonsoon) {
      return {
        slug: dest.slug,
        name: dest.name,
        status: "caution",
        note: `Monsoon showers in ${monthName} (recommended: ${bestTime}).`,
      };
    }
    if (isPeakSummer && !lowerBest.includes("april") && !lowerBest.includes("may")) {
      return {
        slug: dest.slug,
        name: dest.name,
        status: "caution",
        note: `Warm afternoon weather in ${monthName} (recommended: ${bestTime}).`,
      };
    }
    return {
      slug: dest.slug,
      name: dest.name,
      status: "ideal",
      note: `Great conditions in ${monthName} (${bestTime}).`,
    };
  });

  const cautions = stopNotes.filter((s) => s.status === "caution");
  return {
    monthName,
    overall: cautions.length === 0 ? "ideal" : "mixed",
    stopNotes,
  };
}

function buildDayByDaySchedule(
  orderedDestinations,
  effectiveDays,
  legs,
  returnLeg,
  detailsBySlug
) {
  const schedule = [];
  const totalStops = orderedDestinations.length;

  for (let dayNum = 1; dayNum <= effectiveDays; dayNum++) {
    const startIdx = Math.floor(((dayNum - 1) * totalStops) / effectiveDays);
    const endIdx = Math.max(
      startIdx + 1,
      Math.floor((dayNum * totalStops) / effectiveDays)
    );
    const dayStops = orderedDestinations.slice(startIdx, endIdx);
    const isLastDay = dayNum === effectiveDays;

    const activities = dayStops.map((stop) => {
      const info = detailsBySlug?.[stop.slug] || {};
      const leg = legs.find((l) => l.toSlug === stop.slug);
      const highlights = Array.isArray(info.highlights)
        ? info.highlights.slice(0, 3)
        : [];

      return {
        slug: stop.slug,
        name: stop.name,
        district: stop.district || "Maharashtra",
        travelLeg: leg ? `${leg.fromName} → ${leg.toName} (${leg.roadEta})` : null,
        duration: info.duration || "3–4 hours",
        highlights,
      };
    });

    schedule.push({
      day: dayNum,
      title:
        dayStops.length > 0
          ? `Day ${dayNum}: ${dayStops.map((s) => s.name).join(" & ")}`
          : `Day ${dayNum}: Leisure & Return`,
      activities,
      returnInfo:
        isLastDay && returnLeg
          ? `Return journey: ${returnLeg.fromName} → ${returnLeg.toName} (${returnLeg.roadEta}, ${returnLeg.roadKm} km)`
          : null,
    });
  }

  return schedule;
}

export function generateMultiDestinationTripPlan({
  origin,
  destinationsList,
  travelers = 2,
  days = 2,
  roundTrip = true,
  autoOptimize = true,
  travelDate = "",
  detailsBySlug = {},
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
  let prevPoint = { name: origin.name, lat: origin.lat, lng: origin.lng };

  orderedDestinations.forEach((dest, index) => {
    const meta = getDestinationTripMeta(dest.slug);

    const straightKm = Math.max(
      4,
      haversineKm(prevPoint.lat, prevPoint.lng, meta.lat, meta.lng)
    );
    const roadKm = Math.max(5, Math.round(straightKm * 1.25));
    const railKm = Math.max(4, Math.round(straightKm * 1.18));
    const avgSpeedKmh = roadKm <= 40 ? 32 : 50;
    const roadHours = roadKm / avgSpeedKmh + (roadKm > 150 ? 0.5 : 0);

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
      meta,
    });

    prevPoint = { name: dest.name, lat: meta.lat, lng: meta.lng };
  });

  if (legs.length === 0) return null;

  let returnLeg = null;
  if (roundTrip) {
    const straightKm = Math.max(
      4,
      haversineKm(prevPoint.lat, prevPoint.lng, origin.lat, origin.lng)
    );
    const roadKm = Math.max(5, Math.round(straightKm * 1.25));
    const railKm = Math.max(4, Math.round(straightKm * 1.18));
    const avgSpeedKmh = roadKm <= 40 ? 32 : 50;
    const roadHours = roadKm / avgSpeedKmh + (roadKm > 150 ? 0.5 : 0);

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

  const originCode = extractAirportCode(origin.airport || "");
  const entryDestCode = extractAirportCode(firstMeta.nearestAirport?.name || "");
  const exitDestCode = extractAirportCode(lastMeta.nearestAirport?.name || "");

  const flyOutbound =
    Boolean(originCode) &&
    Boolean(entryDestCode) &&
    originCode !== entryDestCode &&
    entryStraightKm >= 180;

  const flyReturn =
    roundTrip &&
    Boolean(originCode) &&
    Boolean(exitDestCode) &&
    originCode !== exitDestCode &&
    exitStraightKm >= 180;

  const airPractical = flyOutbound || flyReturn;

  const airDistanceKm =
    (flyOutbound ? entryStraightKm : 0) + (flyReturn ? exitStraightKm : 0);

  const airFlightHours =
    (flyOutbound ? entryStraightKm / 650 + 1.6 : 0) +
    (flyReturn ? exitStraightKm / 650 + 1.6 : 0);

  const airTransferKm =
    (flyOutbound
      ? Number(firstMeta.nearestAirport?.transferKm) || 25
      : legs[0].roadKm) +
    (roundTrip
      ? flyReturn
        ? Number(lastMeta.nearestAirport?.transferKm) || 25
        : returnLeg.roadKm
      : 0) +
    interStopRoadKm;

  const airTotalHours = airFlightHours + airTransferKm / 45;

  const airTicketPerPerson = Math.round(
    (flyOutbound ? 2400 + entryStraightKm * 4.2 : 0) +
      (flyReturn ? 2400 + exitStraightKm * 4.2 : 0)
  );
  const airGroundCost = Math.round(
    airTransferKm * 15 + Math.floor(airTransferKm / 75) * 115
  );

  const railTransferKm =
    (Number(firstMeta.nearestStation?.transferKm) || 15) +
    (roundTrip ? Number(lastMeta.nearestStation?.transferKm) || 15 : 0) +
    Math.round(interStopRoadKm * 0.45);
  const railMainKm = Math.max(0, totalRailKm - railTransferKm);
  const railPractical = railMainKm >= 45;

  const railTotalHours =
    railMainKm / 56 + railTransferKm / 40 + 0.4 * (roundTrip ? 2 : 1);

  const railTicketPerPerson = Math.round(
    160 * (roundTrip ? 2 : 1) + railMainKm * 1.35
  );
  const railGroundCost = Math.round(Math.max(150, railTransferKm * 16));

  const roadCabAndTollCost = Math.round(
    totalRoadKm * 13.5 + Math.floor(totalRoadKm / 75) * 115
  );

  const parsedDbBudgets = orderedDestinations
    .map((d) => parseBudgetRangeInr(detailsBySlug?.[d.slug]?.budget))
    .filter(Boolean);

  const avgDbBudgetMid =
    parsedDbBudgets.length > 0
      ? Math.round(
          parsedDbBudgets.reduce((sum, b) => sum + b.mid, 0) /
            parsedDbBudgets.length
        )
      : null;

  const dailyMealsCost = 550 * travelers * effectiveDays;

  const avgEntryPerDay =
    avgDbBudgetMid !== null
      ? Math.max(200, Math.round(avgDbBudgetMid * 0.14))
      : Math.round(
          orderedDestinations.reduce(
            (sum, d) =>
              sum + (getDestinationTripMeta(d.slug)?.entryAndLocalPerDay || 350),
            0
          ) / orderedDestinations.length
        );
  const localAndEntryCost = avgEntryPerDay * travelers * effectiveDays;

  const avgStayPerNight =
    avgDbBudgetMid !== null
      ? Math.max(1200, Math.round(avgDbBudgetMid * 0.65))
      : Math.round(
          orderedDestinations.reduce(
            (sum, d) =>
              sum + (getDestinationTripMeta(d.slug)?.stayPerNight || 2000),
            0
          ) / orderedDestinations.length
        );
  const stayCost = nights * roomsNeeded * avgStayPerNight;

  const buildBreakdown = (primaryTransport, lastMile, modeKey) => {
    const subtotal =
      primaryTransport +
      lastMile +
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
          label: `Meals & Refreshments (${effectiveDays} day${effectiveDays > 1 ? "s" : ""})`,
          amount: dailyMealsCost,
        },
        {
          label:
            avgDbBudgetMid !== null
              ? "Sightseeing & Entry Fees (DB Budget Calibrated)"
              : "Sightseeing & Entry Fees (All Stops)",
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

  const modes = [];

  if (airPractical) {
    const flightSegments = [];
    if (flyOutbound) {
      flightSegments.push(`${origin.airport} → ${firstMeta.nearestAirport.name}`);
    }
    if (flyReturn) {
      flightSegments.push(`${lastMeta.nearestAirport.name} → ${origin.airport}`);
    }

    modes.push({
      id: "airways",
      title: "Airways",
      badge: "Fastest Long-Haul",
      practical: true,
      eta: formatDuration(airTotalHours),
      distanceLabel: `${airDistanceKm} km air + ${airTransferKm} km road transfers`,
      routeSummary: `Flight: ${flightSegments.join(" & ")} · Circuit: ${stopNamesChain}`,
      notes:
        travelers >= 4
          ? "For 4+ travelers, Roadways or Railways usually beats flight ticket + cab transfer costs."
          : "Covers long-haul flight legs plus cab transfers to and between stops.",
      breakdown: buildBreakdown(
        airTicketPerPerson * travelers,
        airGroundCost,
        "airways"
      ),
    });
  }

  if (railPractical) {
    modes.push({
      id: "railways",
      title: "Railways",
      badge: orderedDestinations.length === 1 ? "Best Value" : "Budget Intercity",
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
    });
  }

  modes.push({
    id: "roadways",
    title: "Roadways",
    badge:
      !railPractical && !airPractical
        ? "Recommended Local Circuit"
        : orderedDestinations.length > 1
        ? "Best for Multi-Stop"
        : "Most Flexible & Scenic",
    practical: true,
    eta: formatDuration(totalRoadHours),
    distanceLabel: `${totalRoadKm} km total circuit (${allLegs.length} leg${allLegs.length > 1 ? "s" : ""})`,
    routeSummary: `${origin.name} → ${stopNamesChain}${roundTrip ? ` → ${origin.name}` : ""}`,
    notes:
      "Direct door-to-door cab/highway circuit with zero airport or station transfers.",
    breakdown: buildBreakdown(roadCabAndTollCost, 0, "roadways"),
  });

  // Google Maps multi-waypoint URL for instant real-world navigation
  const waypoints = orderedDestinations.map((d) => {
    const m = getDestinationTripMeta(d.slug);
    return `${m.lat},${m.lng}`;
  });
  const destinationParam = roundTrip
    ? `${origin.lat},${origin.lng}`
    : waypoints[waypoints.length - 1];
  const waypointParam = roundTrip
    ? waypoints.join("|")
    : waypoints.slice(0, -1).join("|");
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destinationParam}${
    waypointParam ? `&waypoints=${encodeURIComponent(waypointParam)}` : ""
  }&travelmode=driving`;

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
    googleMapsUrl,
    seasonFit: evaluateSeasonFit(travelDate, orderedDestinations, detailsBySlug),
    dayByDay: buildDayByDaySchedule(
      orderedDestinations,
      effectiveDays,
      legs,
      returnLeg,
      detailsBySlug
    ),
    modes,
  };
}