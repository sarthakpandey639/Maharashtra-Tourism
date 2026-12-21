"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getUserBookings,
  deleteCancelledUserBooking,
} from "../../utils/bookings";

import dynamic from "next/dynamic";
import destinations from "../../data/destinations";

import {
  ORIGIN_CITIES,
  getDestinationTripMeta,
} from "../../data/tripPlannerData";

import {
  getGeneralPlanner,
  saveGeneralPlanner,
  getPersonalNotes,
  createPersonalNote,
  updatePersonalNote,
  deletePersonalNote,
  getBookingTravelNote,
  saveBookingTravelNote,
  getDestinationPlanner,
  saveDestinationChecklist,
  saveDestinationItinerary,
  saveDestinationExpenses,
} from "../../utils/travelPlanner";

const TripRouteMap = dynamic(
  () => import("../../components/TripRouteMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] items-center justify-center">
        Loading Route Map...
      </div>
    )
  }
)

const STORAGE_KEY = "vizitorz_travel_planner_v2";
const BOOKINGS_STORAGE_KEY = "vizitorz_bookings";

const defaultChecklist = [
  "Government ID proof",
  "Mobile phone and charger",
  "Water bottle",
  "Comfortable clothes",
  "Necessary medicines",
  "Booking confirmations",
];

const guides = [
  {
    icon: "🗺️",
    title: "Plan Your Destination",
    description:
      "Research your destination, nearby attractions, travel distance and available facilities before starting your journey.",
  },
  {
    icon: "🚆",
    title: "Choose Transportation",
    description:
      "Compare trains, buses and other transport options. Check schedules and book tickets through trusted platforms.",
  },
  {
    icon: "🏨",
    title: "Arrange Accommodation",
    description:
      "Choose accommodation according to your budget and location. Check reviews, facilities and cancellation policies.",
  },
  {
    icon: "🌦️",
    title: "Check the Weather",
    description:
      "Check the weather forecast before travelling. Carry suitable clothing and prepare for seasonal conditions.",
  },
  {
    icon: "💰",
    title: "Prepare Your Budget",
    description:
      "Estimate transportation, accommodation, food, entry tickets and emergency expenses before travelling.",
  },
  {
    icon: "📍",
    title: "Explore Nearby Places",
    description:
      "Find attractions near your destination and organise them into a practical itinerary.",
  },
];

const rules = [
  {
    icon: "♻️",
    title: "Protect Nature",
    description:
      "Avoid littering. Use dustbins and do not damage plants, forests or natural surroundings.",
  },
  {
    icon: "🏛️",
    title: "Respect Heritage",
    description:
      "Do not damage monuments, forts, caves, sculptures or historical structures.",
  },
  {
    icon: "🛡️",
    title: "Follow Safety Instructions",
    description:
      "Follow official warnings, restricted-area signs and instructions from local authorities.",
  },
  {
    icon: "🤝",
    title: "Respect Local Culture",
    description:
      "Respect local traditions, communities, customs and religious places.",
  },
  {
    icon: "🚯",
    title: "Avoid Plastic Waste",
    description:
      "Reduce single-use plastic and keep beaches, hills and public places clean.",
  },
  {
    icon: "📸",
    title: "Photography Rules",
    description:
      "Check photography restrictions before taking pictures at religious, historical or protected places.",
  },
];

const initialData = {
  checklist: defaultChecklist.map((text, index) => ({
    id: index + 1,
    text,
    done: false,
  })),
  itinerary: [],
  expenses: [],
  notes: [],
};

function newId() {
  return Date.now() + Math.floor(Math.random() * 1000);
}


// =============================================
// GET ALL DESTINATIONS FROM A BOOKING
// =============================================


// =============================================
// GET ALL DESTINATIONS FROM A BOOKING
// =============================================

function getBookingDestinations(booking) {
  if (!booking) return [];

  const slugs = Array.isArray(booking.destinationSlugs)
    ? booking.destinationSlugs
    : [];

  if (slugs.length > 0) {
    return slugs.map((value) => {
      const slug =
        typeof value === "string"
          ? value
          : value?.slug || "";

      const destinationData = destinations.find(
        (item) => item.slug === slug
      );

      const name =
        destinationData?.name ||
        destinationData?.title ||
        (typeof value === "object"
          ? value?.name || value?.title
          : "") ||
        slug.replace(/[-_]/g, " ");

      return {
        slug,
        name,
        data: destinationData || {},
      };
    });
  }

  const raw =
    booking.destinationName ||
    booking.placeName ||
    booking.destination?.name ||
    booking.place?.name ||
    booking.to ||
    booking.destination ||
    "";

  const names = String(raw)
    .split(/\s*(?:→|->|\|)\s*/)
    .map((name) => name.trim())
    .filter(Boolean);

  return names.map((name) => {
    const normalizedName = name.trim().toLowerCase();

    const destinationData = destinations.find((item) => {
      return (
        item.name?.trim().toLowerCase() === normalizedName ||
        item.title?.trim().toLowerCase() === normalizedName ||
        item.slug?.replace(/-/g, " ").toLowerCase() === normalizedName
      );
    });

    return {
      slug: destinationData?.slug || "",
      name: destinationData?.name || name,
      data: destinationData || {},
    };
  });
}

// =============================================
// GET LOCATION INFORMATION DYNAMICALLY
// =============================================

function getDestinationLocationInfo(destination, booking) {
  const place = destination.data || {};

  // Fallback coordinates for destinations
  // that may not have coordinates in destinations.js.
  const WEATHER_LOCATION_OVERRIDES = {
    "raigad fort": {
      latitude: 18.2333,
      longitude: 73.4333,
    },

    "gateway of india": {
      latitude: 18.9220,
      longitude: 72.8347,
    },

    "alibaug beach": {
      latitude: 18.6414,
      longitude: 72.8722,
    },
  };

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, " ");

  const destinationName = normalize(destination.name);

  const override =
    WEATHER_LOCATION_OVERRIDES[destinationName];

  const city =
    place.city ||
    place.town ||
    place.nearestCity ||
    place.nearestTown ||
    booking.destinationCity ||
    booking.city ||
    "";

  const district =
    place.district ||
    place.districtName ||
    booking.district ||
    "";

  const state =
    place.state ||
    place.stateName ||
    booking.destinationState ||
    booking.state ||
    "Maharashtra";

  const country =
    place.country ||
    booking.destinationCountry ||
    booking.country ||
    "India";

  const latitude =
    place.latitude ??
    place.lat ??
    place.coordinates?.latitude ??
    place.coordinates?.lat ??
    override?.latitude ??
    null;

  const longitude =
    place.longitude ??
    place.lng ??
    place.lon ??
    place.coordinates?.longitude ??
    place.coordinates?.lng ??
    override?.longitude ??
    null;

  return {
    city,
    district,
    state,
    country,
    latitude,
    longitude,
  };
}

// =============================================
// DYNAMIC WEATHER LOCATION FINDER
// Supports all destinations dynamically
// =============================================

async function findWeatherLocation(destination, booking, signal) {

  const info = getDestinationLocationInfo(
    destination,
    booking
  );

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, " ");

  const destinationName = destination.name;

  const state = info.state || "Maharashtra";
  const country = info.country || "India";

  // -----------------------------------------
  // 1. USE EXISTING DESTINATION COORDINATES
  // -----------------------------------------

  const latitude = Number(info.latitude);
  const longitude = Number(info.longitude);

  if (
    info.latitude !== null &&
    info.longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return {
      latitude,
      longitude,
      name: destinationName,
      country,
    };
  }





  // -----------------------------------------
  // 4. OPEN-METEO GEOCODING FALLBACK
  // -----------------------------------------

  const fallbackQueries = [
    destinationName,
    info.city,
    info.district,
    state,
  ].filter(Boolean);

  for (const query of [...new Set(fallbackQueries)]) {

    try {

      const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
      );

      url.search = new URLSearchParams({
        name: query,
        count: "10",
        language: "en",
        format: "json",
        countryCode: "IN",
      }).toString();

      const response = await fetch(url.toString(), {
        signal,
        cache: "no-store",
      });

      if (!response.ok) {
        continue;
      }

      const result = await response.json();

      const locations = Array.isArray(result.results)
        ? result.results
        : [];

      const validLocations = locations.filter((item) => {

        const lat = Number(item.latitude);
        const lon = Number(item.longitude);

        return (
          item.country_code === "IN" &&
          Number.isFinite(lat) &&
          Number.isFinite(lon) &&
          lat >= -90 &&
          lat <= 90 &&
          lon >= -180 &&
          lon <= 180
        );

      });

      if (!validLocations.length) {
        continue;
      }

      // Prefer exact destination match.
      const bestMatch =
        validLocations.find((item) =>
          normalize(item.name) === normalize(destinationName) &&
          normalize(item.admin1) === normalize(state)
        ) ||

        validLocations.find((item) =>
          normalize(item.name) === normalize(info.city) &&
          normalize(item.admin1) === normalize(state)
        ) ||

        validLocations.find((item) =>
          normalize(item.admin1) === normalize(state)
        );

      if (!bestMatch) {
        continue;
      }

      return {
        latitude: Number(bestMatch.latitude),
        longitude: Number(bestMatch.longitude),

        name: destinationName,

        country: bestMatch.country || "India",

        admin1: bestMatch.admin1 || state,

        source: "open-meteo-geocoding",
      };

    } catch (error) {

      if (error.name === "AbortError") {
        throw error;
      }

      console.warn(
        "Open-Meteo geocoding fallback:",
        error.message
      );

    }

  }

  // -----------------------------------------
  // 5. LOCATION NOT FOUND
  // -----------------------------------------

  throw new Error(
    `Unable to locate ${destinationName}. Please check destination location data.`
  );

}



// =============================================
// GET CURRENT WEATHER FOR ONE DESTINATION
// WITH RETRY HANDLING
// =============================================

async function getCurrentDestinationWeather(
  destination,
  booking,
  signal
) {
  try {
    const location = await findWeatherLocation(
      destination,
      booking,
      signal
    );

    const latitude = Number(location.latitude);
    const longitude = Number(location.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error(
        `Invalid coordinates for ${destination.name}`
      );
    }

    const url = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),

      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",

      timezone: "auto",
    }).toString();

    let result = null;
    let lastError = null;

    // Try maximum 3 times.
    for (let attempt = 1; attempt <= 3; attempt++) {

      if (signal?.aborted) {
        throw new DOMException(
          "Request aborted",
          "AbortError"
        );
      }

      try {
        const response = await fetch(url.toString(), {
          signal,
          cache: "no-store",
        });

        if (!response.ok) {
          const errorDetails = await response.text();

          const error = new Error(
            `Weather API failed: ${response.status} - ${errorDetails}`
          );

          error.status = response.status;

          // Retry temporary server errors and rate limits.
          if (
            response.status === 429 ||
            response.status >= 500
          ) {
            throw error;
          }

          // Do not retry permanent client errors.
          throw error;
        }

        result = await response.json();

        if (!result.current) {
          throw new Error("Weather data not available");
        }

        // Successful response.
        break;

      } catch (error) {
        if (error.name === "AbortError") {
          throw error;
        }

        lastError = error;

        const retryable =
          !error.status ||
          error.status === 429 ||
          error.status >= 500;

        if (!retryable || attempt === 3) {
          throw error;
        }

        // Wait before retrying:
        // 1 second, then 2 seconds.
        const delay = attempt * 1000;

        await new Promise((resolve, reject) => {
          const timeout = setTimeout(resolve, delay);

          const abortHandler = () => {
            clearTimeout(timeout);

            reject(
              new DOMException(
                "Request aborted",
                "AbortError"
              )
            );
          };

          signal?.addEventListener(
            "abort",
            abortHandler,
            { once: true }
          );
        });
      }
    }

    if (!result?.current) {
      throw lastError || new Error(
        "Weather data not available"
      );
    }

    return {
      success: true,
      name: destination.name,

      locationName:
        location.name || destination.name,

      country: location.country || "India",

      current: result.current,

      timezone: result.timezone,

      fetchedAt: new Date().toISOString(),
    };

  } catch (error) {

    if (error.name === "AbortError") {
      throw error;
    }

    console.error(
      `Weather error for ${destination.name}:`,
      error.message
    );

    return {
      success: false,
      name: destination.name,
      error: error.message,
    };
  }
}

// =============================================
// MAIN TRAVEL NOTES PAGE
// =============================================

export default function TravelNotesPage() {
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [bookings, setBookings] = useState([]);
  const [data, setData] = useState(initialData);
  const [loaded, setLoaded] = useState(false);
  const [plannerReady, setPlannerReady] = useState(false);

  // Weather states
  const [weatherBooking, setWeatherBooking] = useState(null);
  const [weatherResults, setWeatherResults] = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(false);

  // Destination notes states
  const [notesBooking, setNotesBooking] = useState(null);
  const [placeNoteContent, setPlaceNoteContent] = useState("");

  // Booking filters
  const [bookingFilter, setBookingFilter] = useState("all");
  const [bookingSearch, setBookingSearch] = useState("");

  // Checklist
  const [checklistInput, setChecklistInput] = useState("");

  // Itinerary
  const [planInput, setPlanInput] = useState("");
  const [planDate, setPlanDate] = useState("");

  // Expenses
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");

  // Personal notes
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [editingNote, setEditingNote] = useState(null);

  // =============================================
  // LOAD TRAVEL PLANNER DATA
  // =============================================

  useEffect(() => {
  let cancelled = false;

  async function loadPlanner() {
    // Wait until authentication status is known.
    if (authLoading) return;

    // Logged-out users should not call protected APIs.
    if (!user?.email) {
      setData(initialData);
      setPlannerReady(false);
      setLoaded(true);
      return;
    }

    try {
      const [savedPlanner, savedNotes] = await Promise.all([
        getGeneralPlanner(),
        getPersonalNotes(),
      ]);

      if (cancelled) return;

      const plannerData = {
        ...initialData,
        ...(savedPlanner || {}),
        notes: (savedNotes || []).map((note) => ({
          id: Number(note.id),
          title: note.title,
          content: note.content,
          date: note.updated_at
            ? new Date(note.updated_at).toLocaleDateString("en-IN")
            : "",
        })),
      };

      setData(plannerData);
      setPlannerReady(true);
    } catch (error) {
      if (!cancelled) {
        console.error("Unable to load planner from MySQL:", error);
      }
    } finally {
      if (!cancelled) {
        setLoaded(true);
      }
    }
  }

  loadPlanner();

  return () => {
    cancelled = true;
  };
}, [user?.email, authLoading]);

  // =============================================
  // SAVE TRAVEL PLANNER DATA
  // =============================================

  useEffect(() => {
    if (!plannerReady) return;

    const timeout = setTimeout(async () => {
      try {
        await saveGeneralPlanner({
          checklist: data.checklist,
          itinerary: data.itinerary,
          expenses: data.expenses,
        });
      } catch (error) {
        console.error("Unable to save planner to MySQL:", error);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [
    data.checklist,
    data.itinerary,
    data.expenses,
    plannerReady,
  ]);

  // =============================================
  // REFRESH USER BOOKINGS
  // =============================================

  const refreshBookings = useCallback(async () => {
    if (!user?.email) {
      setBookings([]);
      return;
    }

    try {
      const userBookings = await getUserBookings();

      const sortedBookings = Array.isArray(userBookings)
        ? [...userBookings].sort((a, b) => {
          const dateA = new Date(
            a.createdAt || a.travelDate || 0
          ).getTime();

          const dateB = new Date(
            b.createdAt || b.travelDate || 0
          ).getTime();

          return dateB - dateA;
        })
        : [];

      setBookings(sortedBookings);
    } catch (error) {
      console.error("Unable to load bookings:", error.message);
      setBookings([]);
    }
  }, [user?.email]);


  const deleteCancelledBooking = useCallback(
    async (booking) => {
      if (!user?.email || !booking?.id) return;

      const confirmed = window.confirm(
        `Are you sure you want to delete booking ${booking.bookingId || booking.id
        }? This action cannot be undone.`
      );

      if (!confirmed) return;

      try {
        await deleteCancelledUserBooking(
          user.email,
          booking.id
        );

        await refreshBookings();

      } catch (error) {
        console.error("Unable to delete booking:", error.message);

        window.alert(
          error.message || "Booking could not be deleted."
        );
      }
    },
    [user?.email, refreshBookings]
  );

  // =============================================
  // BOOKING EVENT LISTENERS
  // =============================================

  useEffect(() => {
    if (authLoading) return;

    void refreshBookings();

    const handleFocus = () => {
      void refreshBookings();
    };

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === BOOKINGS_STORAGE_KEY
      ) {
        void refreshBookings();
      }
    };

    window.addEventListener("focus", handleFocus);
    window.addEventListener("storage", handleStorage);

    document.addEventListener(
      "visibilitychange",
      handleFocus
    );

    return () => {
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("storage", handleStorage);

      document.removeEventListener(
        "visibilitychange",
        handleFocus
      );
    };
  }, [refreshBookings, authLoading]);
  // =============================================
  // DYNAMIC WEATHER FOR ALL BOOKED DESTINATIONS
  // CONTROLLED CONCURRENCY
  // =============================================

  useEffect(() => {
    if (!weatherBooking) {
      setWeatherResults([]);
      setWeatherLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchAllDestinationWeather() {
      setWeatherLoading(true);
      setWeatherResults([]);

      try {
        const selectedDestinations =
          getBookingDestinations(weatherBooking);

        if (!selectedDestinations.length) {
          setWeatherResults([]);
          return;
        }

        const results = new Array(
          selectedDestinations.length
        );

        let currentIndex = 0;

        // Maximum two destinations at a time.
        async function worker() {
          while (
            currentIndex < selectedDestinations.length &&
            !controller.signal.aborted
          ) {
            const index = currentIndex++;

            const destination = selectedDestinations[index];

            results[index] =
              await getCurrentDestinationWeather(
                destination,
                weatherBooking,
                controller.signal
              );
          }
        }

        await Promise.all([
          worker(),
          worker(),
        ]);

        if (!controller.signal.aborted) {
          setWeatherResults(results);
        }

      } catch (error) {
        if (error.name !== "AbortError") {
          console.error(
            "Weather loading error:",
            error
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setWeatherLoading(false);
        }
      }
    }

    fetchAllDestinationWeather();

    return () => controller.abort();

  }, [weatherBooking]);

  // =============================================
  // STATISTICS
  // =============================================

  const totalExpenses = data.expenses.reduce(
    (total, item) => total + Number(item.amount || 0),
    0
  );

  const completedTasks = data.checklist.filter(
    (item) => item.done
  ).length;

  const progress = data.checklist.length
    ? Math.round(
      (completedTasks / data.checklist.length) * 100
    )
    : 0;

  // =============================================
  // NAVIGATION TABS
  // =============================================

  const tabs = [
    ["overview", "🏠", "Overview"],
    ["guides", "🧭", "Travel Guide"],
    ["rules", "📋", "Travel Rules"],
    ["checklist", "🎒", "Checklist"],
    ["itinerary", "📅", "Itinerary"],
    ["budget", "💰", "Budget"],
    ["notes", "📝", "My Notes"],
  ];

  // =============================================
  // CHECKLIST FUNCTIONS
  // =============================================

  function addChecklistItem(e) {
    e.preventDefault();

    if (!checklistInput.trim()) return;

    setData((prev) => ({
      ...prev,
      checklist: [
        ...prev.checklist,
        {
          id: newId(),
          text: checklistInput.trim(),
          done: false,
        },
      ],
    }));

    setChecklistInput("");
  }

  function toggleChecklist(id) {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id
          ? { ...item, done: !item.done }
          : item
      ),
    }));
  }

  function deleteChecklist(id) {
    setData((prev) => ({
      ...prev,
      checklist: prev.checklist.filter(
        (item) => item.id !== id
      ),
    }));
  }

  // =============================================
  // ITINERARY FUNCTIONS
  // =============================================

  function addItinerary(e) {
    e.preventDefault();

    if (!planInput.trim()) return;

    setData((prev) => ({
      ...prev,
      itinerary: [
        ...prev.itinerary,
        {
          id: newId(),
          activity: planInput.trim(),
          date: planDate,
        },
      ],
    }));

    setPlanInput("");
    setPlanDate("");
  }

  function deleteItinerary(id) {
    setData((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter(
        (item) => item.id !== id
      ),
    }));
  }

  // =============================================
  // EXPENSE FUNCTIONS
  // =============================================

  function addExpense(e) {
    e.preventDefault();

    const amount = Number(expenseAmount);

    if (
      !expenseName.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return;
    }

    setData((prev) => ({
      ...prev,
      expenses: [
        ...prev.expenses,
        {
          id: newId(),
          name: expenseName.trim(),
          amount,
        },
      ],
    }));

    setExpenseName("");
    setExpenseAmount("");
  }

  function deleteExpense(id) {
    setData((prev) => ({
      ...prev,
      expenses: prev.expenses.filter(
        (item) => item.id !== id
      ),
    }));
  }

  // =============================================
  // PERSONAL NOTES FUNCTIONS
  // =============================================

  async function saveNote(e) {
    e.preventDefault();

    if (!noteTitle.trim() || !noteContent.trim()) return;

    try {
      if (editingNote !== null) {
        // Update existing note in MySQL.
        const updated = await updatePersonalNote({
          id: editingNote,
          title: noteTitle.trim(),
          content: noteContent.trim(),
        });

        setData((prev) => ({
          ...prev,
          notes: prev.notes.map((note) =>
            note.id === editingNote
              ? {
                ...note,
                title: updated.title,
                content: updated.content,
              }
              : note
          ),
        }));
      } else {
        // Create new note in MySQL.
        const created = await createPersonalNote({
          title: noteTitle.trim(),
          content: noteContent.trim(),
        });

        setData((prev) => ({
          ...prev,
          notes: [
            {
              id: Number(created.id),
              title: created.title,
              content: created.content,
              date: new Date().toLocaleDateString("en-IN"),
            },
            ...prev.notes,
          ],
        }));
      }

      setEditingNote(null);
      setNoteTitle("");
      setNoteContent("");

    } catch (error) {
      console.error("Unable to save personal note:", error);
      alert(error.message || "Unable to save your note.");
    }
  }

  function editNote(note) {
    setEditingNote(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
  }

  async function deleteNote(id) {
    if (!window.confirm("Delete this travel note?")) return;

    try {
      // Delete note from MySQL.
      await deletePersonalNote(id);

      // Update frontend state after successful deletion.
      setData((prev) => ({
        ...prev,
        notes: prev.notes.filter(
          (note) => Number(note.id) !== Number(id)
        ),
      }));

      if (Number(editingNote) === Number(id)) {
        setEditingNote(null);
        setNoteTitle("");
        setNoteContent("");
      }
    } catch (error) {
      console.error("Unable to delete personal note:", error);
      alert(error.message || "Unable to delete your note.");
    }
  }

  // =============================================
  // OPEN DESTINATION NOTES
  // =============================================

  async function openDestinationNotes(booking) {
    setWeatherBooking(null);
    setNotesBooking(booking);
    setPlaceNoteContent("");

    window.scrollTo({ top: 0, behavior: "instant" });

    const bookingId = booking.databaseId;

    if (!bookingId) {
      alert("Booking database ID is missing.");
      return;
    }

    try {
      const result = await getBookingTravelNote(bookingId);

      setPlaceNoteContent(result.note?.content || "");
    } catch (error) {
      console.error("Unable to load destination notes:", error);
      alert(error.message || "Unable to load travel notes.");
    }
  }

  // =============================================
  // SAVE DESTINATION NOTES
  // =============================================

  async function saveDestinationNotes() {
    if (!notesBooking) return;

    const bookingId = notesBooking.databaseId;

    if (!bookingId) {
      alert("Booking database ID is missing.");
      return;
    }

    const title = `${getBookingPlaceName(notesBooking)} Travel Notes`;
    const content = placeNoteContent.trim();

    try {
      await saveBookingTravelNote({
        booking_id: bookingId,
        title,
        content,
      });

      alert("Travel notes saved successfully!");
    } catch (error) {
      console.error("Unable to save destination notes:", error);
      alert(error.message || "Unable to save travel notes.");
    }
  }

  // =============================================
  // LOADING SCREEN
  // =============================================

  if (!loaded || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Travel Notes...
      </div>
    );
  }

  // =============================================
  // SEPARATE DESTINATION NOTES SCREEN
  // =============================================


  if (notesBooking) {
    return (
      <DestinationNotesView
        booking={notesBooking}
        noteContent={placeNoteContent}
        setNoteContent={setPlaceNoteContent}
        onSave={saveDestinationNotes}
        onBack={() => {
          setNotesBooking(null);
          setPlaceNoteContent("");
        }}
      />
    );
  }
  // =============================================
  // MAIN PAGE
  // =============================================

  return (
    <main className="min-h-screen bg-[#FAF5EB] text-slate-800">

      {/* HERO */}

      <section className="relative -mt-20 w-full overflow-hidden bg-[#102e28]">
        <img
          src="/images/travel.png"
          alt="Travel Smarter Explore Better"
          className="block h-auto w-full object-contain"
        />

        <div className="absolute inset-0 bg-black/15" />
      </section>

      {/* INTRODUCTION */}

      <section className="bg-[#FAF5EB] px-5 py-14 md:px-8 md:py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mx-auto max-w-3xl text-center">

            <span className="inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-800">
              Your Personal Travel Companion
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight text-[#153d32] md:text-6xl">
              Plan Your Journey.
              <br />
              <span className="text-emerald-600">
                Travel With Confidence.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
              Your complete travel planning companion.
              Discover useful guides, understand travel rules,
              prepare your checklist and organise your next
              Maharashtra adventure.
            </p>

            <button
              type="button"
              onClick={() => {
                setActiveTab("guides");

                setTimeout(() => {
                  document
                    .getElementById("travel-navigation")
                    ?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                }, 100);
              }}
              className="mt-8 rounded-xl bg-[#153d32] px-7 py-4 font-bold text-white shadow-lg transition hover:bg-emerald-800"
            >
              Explore Travel Guides →
            </button>

          </div>

          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              ["🧭", "Travel Guides"],
              ["📋", "Travel Rules"],
              ["🎒", "Travel Checklist"],
              ["💰", "Trip Budget"],
            ].map(([icon, title]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-[#F8F0E2] p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <span className="text-4xl">{icon}</span>
                <h3 className="mt-4 font-bold text-[#153d32]">
                  {title}
                </h3>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* MAIN CONTENT */}

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">

        {/* STATISTICS */}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

          <StatCard
            icon="🎒"
            title="Checklist Progress"
            value={`${progress}%`}
            subtitle={`${completedTasks} of ${data.checklist.length} completed`}
          />

          <StatCard
            icon="📅"
            title="Planned Activities"
            value={data.itinerary.length}
            subtitle="Activities in your itinerary"
          />

          <StatCard
            icon="💰"
            title="Total Expenses"
            value={`₹${totalExpenses.toLocaleString("en-IN")}`}
            subtitle="Recorded trip expenses"
          />

          <StatCard
            icon="📝"
            title="Personal Notes"
            value={data.notes.length}
            subtitle="Notes saved in your planner"
          />

          <StatCard
            icon="🎫"
            title="My Bookings"
            value={bookings.length}
            subtitle="Your Plan My Trip bookings"
          />

        </div>

        {/* MY BOOKINGS */}

        <div className="mt-6 rounded-2xl border border-slate-200 bg-[#F8F0E2] p-5">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h3 className="text-xl font-bold text-[#153d32]">
                My Bookings
              </h3>

              <p className="text-sm text-slate-500">
                Search and manage your travel bookings.
              </p>
            </div>

            <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-bold text-emerald-800">
              {bookings.length} Total Bookings
            </span>

          </div>

          <input
            type="text"
            value={bookingSearch}
            onChange={(e) => setBookingSearch(e.target.value)}
            placeholder="Search destination, booking ID, passenger..."
            className="mb-4 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />

          <div className="mb-4 flex flex-wrap gap-2">
            {[
              ["all", "All Bookings"],
              ["confirmed", "Confirmed"],
              ["pending", "Pending"],
              ["cancelled", "Cancelled"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                onClick={() => setBookingFilter(value)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition ${bookingFilter === value
                  ? "bg-[#153d32] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50"
                  }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="max-h-[450px] space-y-4 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-3">

            {(() => {
              const search = bookingSearch.trim().toLowerCase();

              const filteredBookings = bookings.filter((booking) => {
                const status = String(
                  booking.status || "pending"
                ).toLowerCase();

                const matchesFilter =
                  bookingFilter === "all" ||
                  status === bookingFilter;

                const searchableText = [
                  booking.id,
                  booking.from,
                  booking.to,
                  booking.passengerName,
                  booking.bookedBy,
                  ...(Array.isArray(booking.destinationSlugs)
                    ? booking.destinationSlugs
                    : []),
                ]
                  .filter(Boolean)
                  .join(" ")
                  .toLowerCase();

                return (
                  matchesFilter &&
                  searchableText.includes(search)
                );
              });

              if (filteredBookings.length === 0) {
                return (
                  <div className="py-10 text-center">
                    <span className="text-4xl">🔎</span>

                    <p className="mt-3 font-semibold text-slate-600">
                      No bookings found.
                    </p>

                    <p className="mt-1 text-sm text-slate-400">
                      Try another search or filter.
                    </p>
                  </div>
                );
              }

              return filteredBookings.map((booking, index) => (
                <BookingCard
                  key={booking.id || index}
                  booking={booking}
                  onWeather={() => {
                    setWeatherBooking(booking);
                  }}
                  onTakeNotes={() => {
                    openDestinationNotes(booking);
                  }}
                  onDelete={() => {
                    deleteCancelledBooking(booking);
                  }}
                />
              ));
            })()}

          </div>

          <p className="mt-3 text-center text-xs text-slate-400">
            Scroll inside this section to view all your bookings.
          </p>

        </div>

        {/* SELECTED DESTINATION WEATHER */}

        {weatherBooking && (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">

            <div className="bg-[#153d32] p-6 text-white">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2">

                    <p className="text-sm font-semibold tracking-wider text-emerald-200">
                      CURRENT DESTINATION WEATHER
                    </p>

                    <h2 className="text-2xl font-black md:text-3xl">
                      🌤️ Weather Information
                    </h2>

                  </div>

                  <p className="mt-2 text-sm text-emerald-100">
                    Current weather for every destination in your booking.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setWeatherBooking(null);
                    setWeatherResults([]);
                  }}
                  className="shrink-0 rounded-xl border border-white/30 px-4 py-2 text-sm font-bold hover:bg-white/10"
                >
                  Close ✕
                </button>

              </div>
            </div>

            <div className="p-6">

              {weatherLoading && (
                <div className="py-12 text-center">

                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

                  <p className="mt-4 text-lg font-bold text-[#153d32]">
                    Fetching Live Weather...
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    Finding destination locations and checking current weather.
                  </p>

                </div>
              )}

              {!weatherLoading && weatherResults.length === 0 && (
                <div className="py-10 text-center">
                  <p className="font-semibold text-slate-600">
                    Weather information is currently unavailable.
                  </p>
                </div>
              )}

              {!weatherLoading && weatherResults.length > 0 && (

                <div
                  className={`grid items-stretch gap-6 ${weatherResults.length === 1
                    ? "grid-cols-1"
                    : weatherResults.length === 2
                      ? "grid-cols-1 md:grid-cols-2"
                      : "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                    }`}
                >

                  {weatherResults.map((item, index) => (

                    <div
                      key={`${item.name}-${index}`}
                      className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >

                      <div className="flex min-h-[125px] flex-col justify-center bg-emerald-50 px-5 py-5">

                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                          DESTINATION {index + 1}
                        </p>

                        <h3 className="mt-2 break-words text-xl font-black leading-tight text-[#153d32]">
                          📍 {item.name}
                        </h3>

                        {item.success && (
                          <p className="mt-2 text-sm leading-relaxed text-slate-500">
                            {item.locationName}
                            {item.country ? `, ${item.country}` : ""}
                          </p>
                        )}

                      </div>

                      <div
                        className={`flex flex-1 p-5 ${weatherResults.length === 1
                          ? "flex-col gap-6 lg:flex-row lg:items-center"
                          : "flex-col justify-between"
                          }`}
                      >

                        {item.success ? (

                          <>
                            <div
                              className={`flex items-center gap-5 ${weatherResults.length === 1
                                ? "min-h-[150px] flex-1 justify-center"
                                : "min-h-[110px]"
                                }`}
                            >

                              <span className="flex h-20 w-20 shrink-0 items-center justify-center text-6xl">
                                {getWeatherIcon(item.current.weather_code)}
                              </span>

                              <div className="min-w-0">
                                <p className="text-5xl font-black leading-none tracking-tight text-[#153d32]">
                                  {Math.round(item.current.temperature_2m)}°C
                                </p>

                                <p className="mt-2 text-sm font-semibold text-emerald-800">
                                  {getWeatherDescription(item.current.weather_code)}
                                </p>
                              </div>

                            </div>

                            <div
                              className={`grid flex-1 grid-cols-2 gap-4 ${weatherResults.length === 1
                                ? "mt-0 lg:grid-cols-4"
                                : "mt-6"
                                }`}
                            >

                              <WeatherInfo
                                icon="💧"
                                label="Humidity"
                                value={`${item.current.relative_humidity_2m}%`}
                              />

                              <WeatherInfo
                                icon="💨"
                                label="Wind Speed"
                                value={`${item.current.wind_speed_10m} km/h`}
                              />

                              <WeatherInfo
                                icon="🌧️"
                                label="Precipitation"
                                value={`${item.current.precipitation} mm`}
                              />

                              <WeatherInfo
                                icon="🌡️"
                                label="Feels Like"
                                value={`${Math.round(
                                  item.current.apparent_temperature
                                )}°C`}
                              />

                            </div>

                          </>

                        ) : (

                          <div className="rounded-xl bg-amber-50 p-5">

                            <p className="font-bold text-amber-900">
                              🌦️ Weather unavailable
                            </p>

                            <p className="mt-2 text-sm text-amber-700">
                              {item.error}
                            </p>
                            <p className="mt-2 text-xs text-amber-600">
                              Please check your internet connection or try again later.
                            </p>

                          </div>

                        )}

                      </div>

                    </div>

                  ))}

                </div>

              )}

              <p className="mt-6 text-xs text-slate-400">
                Current weather data provided by Open-Meteo. Weather
                conditions may change.
              </p>

            </div>

          </div>
        )}

        {/* NAVIGATION TABS */}

        <div
          id="travel-navigation"
          className="mt-10 scroll-mt-24 overflow-x-auto rounded-2xl border border-slate-200 bg-[#F8F0E2] p-2 shadow-sm"
        >
          <div className="flex min-w-max gap-2">
            {tabs.map(([id, icon, label]) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${activeTab === id
                  ? "bg-[#153d32] text-white"
                  : "text-slate-600 hover:bg-emerald-50"
                  }`}
              >
                {icon} {label}
              </button>
            ))}
          </div>
        </div>

        {/* OVERVIEW */}

        {activeTab === "overview" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="YOUR JOURNEY STARTS HERE"
              title="Your Travel Planning Space"
              description="Everything you need to prepare for a comfortable and organised journey."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                [
                  "🧭",
                  "Travel Guide",
                  "Learn how to plan your trip and choose transport.",
                  "guides",
                ],
                [
                  "📋",
                  "Travel Rules",
                  "Understand safety guidelines and responsible tourism.",
                  "rules",
                ],
                [
                  "🎒",
                  "Travel Checklist",
                  "Prepare everything you need before travelling.",
                  "checklist",
                ],
                [
                  "📅",
                  "Trip Itinerary",
                  "Organise your activities and travel schedule.",
                  "itinerary",
                ],
                [
                  "💰",
                  "Trip Budget",
                  "Record expenses and manage your spending.",
                  "budget",
                ],
                [
                  "📝",
                  "My Travel Notes",
                  "Save your personal reminders and travel ideas.",
                  "notes",
                ],
              ].map(([icon, title, description, tab]) => (
                <button
                  type="button"
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className="rounded-3xl border border-slate-200 bg-[#F8F0E2] p-7 text-left shadow-sm transition hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg"
                >
                  <span className="text-4xl">{icon}</span>

                  <h3 className="mt-5 text-xl font-bold">
                    {title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {description}
                  </p>

                  <span className="mt-6 inline-block font-bold text-emerald-700">
                    Open Section →
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TRAVEL GUIDES */}

        {activeTab === "guides" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="TRAVEL SMARTER"
              title="Complete Travel Guide"
              description="Useful guidance to help you prepare for your journey."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <InfoCard key={guide.title} item={guide} />
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-amber-50 p-7 ring-1 ring-amber-200">
              <h3 className="text-xl font-bold text-amber-900">
                💡 Before You Leave
              </h3>

              <p className="mt-3 text-sm leading-7 text-amber-800">
                Confirm your bookings, check local weather,
                verify opening hours and check official travel
                advisories for your destination.
              </p>
            </div>
          </div>
        )}

        {/* TRAVEL RULES */}

        {activeTab === "rules" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="RESPONSIBLE TOURISM"
              title="Travel Rules & Guidelines"
              description="Important guidelines to keep yourself, other visitors and destinations safe."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {rules.map((rule) => (
                <InfoCard key={rule.title} item={rule} />
              ))}
            </div>

            <div className="mt-8 rounded-3xl bg-red-50 p-7 ring-1 ring-red-100">
              <h3 className="text-xl font-bold text-red-900">
                ⚠️ Important Safety Reminder
              </h3>

              <p className="mt-3 text-sm leading-7 text-red-800">
                Never enter restricted areas, climb closed
                structures or ignore weather and safety warnings.
                Always follow instructions from local authorities.
              </p>
            </div>
          </div>
        )}

        {/* CHECKLIST */}

        {activeTab === "checklist" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="GET READY"
              title="My Travel Checklist"
              description="Add your travel essentials and tick them off as you prepare."
            />

            <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_300px]">
              <div className="rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm">
                <form
                  onSubmit={addChecklistItem}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    value={checklistInput}
                    onChange={(e) =>
                      setChecklistInput(e.target.value)
                    }
                    placeholder="Add an item..."
                    className="min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                  />

                  <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                    + Add Item
                  </button>
                </form>

                <div className="mt-7 space-y-3">
                  {data.checklist.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl bg-slate-50 p-4"
                    >
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleChecklist(item.id)}
                        className="h-5 w-5 accent-emerald-700"
                      />

                      <span
                        className={`flex-1 text-sm ${item.done
                          ? "text-slate-400 line-through"
                          : "font-medium"
                          }`}
                      >
                        {item.text}
                      </span>

                      <button
                        type="button"
                        onClick={() => deleteChecklist(item.id)}
                        className="text-sm font-bold text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  ))}

                  {data.checklist.length === 0 && (
                    <EmptyState text="Your checklist is empty. Add your first item!" />
                  )}
                </div>
              </div>

              <div className="h-fit rounded-3xl bg-[#153d32] p-7 text-white">
                <p className="text-sm text-emerald-200">
                  Preparation Progress
                </p>

                <p className="mt-3 text-5xl font-black">
                  {progress}%
                </p>

                <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#F8F0E2]/20">
                  <div
                    className="h-full rounded-full bg-emerald-400"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="mt-4 text-sm text-slate-300">
                  {completedTasks} completed out of{" "}
                  {data.checklist.length} items.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ITINERARY */}

        {activeTab === "itinerary" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="ORGANISE YOUR JOURNEY"
              title="My Travel Itinerary"
              description="Add places and activities to organise your upcoming trip."
            />

            <div className="mt-8 rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm">
              <form
                onSubmit={addItinerary}
                className="grid gap-3 md:grid-cols-[1fr_220px_auto]"
              >
                <input
                  value={planInput}
                  onChange={(e) => setPlanInput(e.target.value)}
                  placeholder="Example: Visit Gateway of India"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <input
                  type="date"
                  value={planDate}
                  onChange={(e) => setPlanDate(e.target.value)}
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                  + Add Plan
                </button>
              </form>

              <div className="mt-8 space-y-4">
                {data.itinerary.map((item, index) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-2xl border p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 font-black text-emerald-800">
                      {String(index + 1).padStart(2, "0")}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-bold">
                        {item.activity}
                      </h3>

                      <p className="mt-1 text-sm text-slate-400">
                        {item.date || "Date not selected"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteItinerary(item.id)}
                      className="text-sm font-bold text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}

                {data.itinerary.length === 0 && (
                  <EmptyState text="No activities planned yet. Start creating your itinerary!" />
                )}
              </div>
            </div>
          </div>
        )}

        {/* BUDGET */}

        {activeTab === "budget" && (
          <div className="mt-12">
            <SectionHeading
              eyebrow="MANAGE YOUR SPENDING"
              title="My Trip Budget"
              description="Record your travel expenses and keep track of your spending."
            />

            <div className="mt-8 rounded-3xl bg-[#153d32] p-8 text-white">
              <p className="text-sm text-emerald-200">
                Total Recorded Expenses
              </p>

              <h2 className="mt-3 text-5xl font-black">
                ₹{totalExpenses.toLocaleString("en-IN")}
              </h2>
            </div>

            <div className="mt-7 rounded-3xl border bg-[#F8F0E2] p-6">
              <h3 className="text-xl font-bold">
                Add New Expense
              </h3>

              <form
                onSubmit={addExpense}
                className="mt-5 grid gap-3 md:grid-cols-[1fr_220px_auto]"
              >
                <input
                  value={expenseName}
                  onChange={(e) => setExpenseName(e.target.value)}
                  placeholder="Expense name (e.g. Hotel)"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <input
                  type="number"
                  min="1"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="Amount in ₹"
                  className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                  + Add Expense
                </button>
              </form>

              <div className="mt-7 space-y-3">
                {data.expenses.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-xl bg-slate-50 p-4"
                  >
                    <span className="text-2xl">💳</span>

                    <span className="flex-1 font-semibold">
                      {item.name}
                    </span>

                    <span className="font-bold">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </span>

                    <button
                      type="button"
                      onClick={() => deleteExpense(item.id)}
                      className="text-sm font-bold text-red-500"
                    >
                      Delete
                    </button>
                  </div>
                ))}

                {data.expenses.length === 0 && (
                  <EmptyState text="No expenses added yet." />
                )}
              </div>
            </div>
          </div>
        )}

        {/* MY NOTES */}

        {activeTab === "notes" && (
          <div className="mt-12">

            <SectionHeading
              eyebrow="YOUR PERSONAL SPACE"
              title="My Travel Notes"
              description="Save personal reminders, destination ideas and important travel information."
            />

            {/* SELECTED BOOKING DESTINATION NOTES */}

            {notesBooking && (
              <div className="mt-8 rounded-3xl border border-emerald-200 bg-white p-6 shadow-lg">

                <div className="rounded-2xl bg-[#153d32] p-6 text-white">
                  <p className="text-sm font-semibold text-emerald-200">
                    YOUR SELECTED DESTINATION
                  </p>

                  <h2 className="mt-2 text-3xl font-black">
                    📍 {getBookingPlaceName(notesBooking)}
                  </h2>

                  <p className="mt-2 text-sm text-emerald-100">
                    Your personal destination guide and travel notes.
                  </p>
                </div>

                <h3 className="mt-7 text-xl font-bold text-[#153d32]">
                  Important Things to Remember
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  These are general travel reminders. Check the destination's
                  official website for actual entry conditions, opening times
                  and local restrictions.
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {[
                    [
                      "📋",
                      "Entry Rules",
                      "Check entry fees, permits and visiting restrictions.",
                    ],
                    [
                      "👕",
                      "Dress Code",
                      "Check whether the destination has clothing requirements.",
                    ],
                    [
                      "📸",
                      "Photography",
                      "Confirm photography and videography permissions.",
                    ],
                    [
                      "🕒",
                      "Opening Hours",
                      "Verify visiting hours and weekly closing days.",
                    ],
                    [
                      "🛡️",
                      "Safety Rules",
                      "Follow local authority instructions and warning signs.",
                    ],
                    [
                      "♻️",
                      "Environment",
                      "Avoid littering and respect local surroundings.",
                    ],
                  ].map(([icon, title, description]) => (
                    <div
                      key={title}
                      className="rounded-2xl bg-[#F8F0E2] p-5"
                    >
                      <span className="text-2xl">{icon}</span>

                      <h4 className="mt-2 font-bold text-[#153d32]">
                        {title}
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-slate-600">
                        {description}
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="mt-8 text-xl font-bold text-[#153d32]">
                  My Notes for This Destination
                </h3>

                <textarea
                  value={placeNoteContent}
                  onChange={(e) =>
                    setPlaceNoteContent(e.target.value)
                  }
                  placeholder={`Write important information about ${getBookingPlaceName(
                    notesBooking
                  )}...`}
                  rows={6}
                  className="mt-4 w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-emerald-600"
                />

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={saveDestinationNotes}
                    className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white hover:bg-emerald-800"
                  >
                    💾 Save Destination Notes
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNotesBooking(null);
                      setPlaceNoteContent("");
                    }}
                    className="rounded-xl border px-6 py-3 font-semibold text-slate-600"
                  >
                    Close
                  </button>
                </div>

              </div>
            )}

            {/* GENERAL PERSONAL NOTES */}

            <div className="mt-8 grid grid-cols-1 gap-7">

              <form
                onSubmit={saveNote}
                className="h-fit rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm"
              >
                <h3 className="text-xl font-bold">
                  {editingNote !== null
                    ? "Edit Note"
                    : "Create New Note"}
                </h3>

                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title"
                  className="mt-5 w-full rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <textarea
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write your travel information here..."
                  rows={7}
                  className="mt-4 w-full resize-y rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
                />

                <button className="mt-4 w-full rounded-xl bg-[#153d32] px-5 py-3 font-bold text-white">
                  {editingNote !== null
                    ? "Update Note"
                    : "Save Note"}
                </button>

                {editingNote !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingNote(null);
                      setNoteTitle("");
                      setNoteContent("");
                    }}
                    className="mt-3 w-full rounded-xl border px-5 py-3 font-semibold"
                  >
                    Cancel Editing
                  </button>
                )}
              </form>

              {/* SAVED NOTES */}

              <div className="space-y-4">
                {data.notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-3xl border bg-[#F8F0E2] p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-bold">
                          {note.title}
                        </h3>

                        <p className="mt-1 text-xs text-slate-400">
                          Created on {note.date}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => editNote(note)}
                          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteNote(note.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-red-600"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                      {note.content}
                    </p>
                  </div>
                ))}

                {data.notes.length === 0 && (
                  <EmptyState text="You haven't saved any personal travel notes yet." />
                )}
              </div>

            </div>
          </div>
        )}

      </section>

      {/* EXPLORE DESTINATIONS */}

      <div className="mx-auto flex max-w-7xl justify-end px-5 pb-8 md:px-8">
        <a
          href="/destinations"
          className="inline-flex items-center gap-2 rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white shadow-md transition hover:bg-emerald-800 hover:shadow-lg"
        >
          Explore Destinations →
        </a>
      </div>

      {/* FOOTER */}

      <footer className="border-t border-[#E2D3B9] bg-[#F3E8D5] px-5 py-6 text-center">
        <p className="text-sm font-medium text-[#153D32]">
          Travel Smarter. Explore Better.
        </p>

        <p className="mt-1 text-xs text-slate-600">
          © 2026 Vizitorz Maharashtra Tourism. All rights reserved.
        </p>
      </footer>

    </main>
  );
}

// =============================================
// GET DESTINATION NAME FROM BOOKING
// =============================================

function getBookingPlaceName(booking) {
  const places = getBookingDestinations(booking);

  if (!places.length) {
    return "Your Destination";
  }

  return places.map((place) => place.name).join(" → ");
}

// =============================================
// WEATHER DESCRIPTION
// =============================================

function getWeatherDescription(code) {
  const descriptions = {
    0: "Clear Sky",
    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",
    45: "Foggy",
    48: "Rime Fog",
    51: "Light Drizzle",
    53: "Drizzle",
    55: "Heavy Drizzle",
    61: "Light Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",
    71: "Light Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",
    80: "Rain Showers",
    81: "Moderate Showers",
    82: "Heavy Showers",
    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Heavy Thunderstorm",
  };

  return descriptions[code] || "Weather information";
}

// =============================================
// WEATHER ICON
// =============================================

function getWeatherIcon(code) {
  if (code === 0) return "☀️";
  if ([1, 2].includes(code)) return "🌤️";
  if (code === 3) return "☁️";
  if ([45, 48].includes(code)) return "🌫️";
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
    return "🌧️";
  }
  if ([71, 73, 75].includes(code)) return "❄️";
  if ([95, 96, 99].includes(code)) return "⛈️";

  return "🌤️";
}

// =============================================
// BOOKING CARD
// =============================================

function BookingCard({ booking, onWeather, onTakeNotes, onDelete, }) {
  const status = String(
    booking.status || "pending"
  ).toLowerCase();

  const isCancelled = status === "cancelled";

  const destinationsText =
    booking.to ||
    (Array.isArray(booking.destinationSlugs)
      ? booking.destinationSlugs
        .map((slug) =>
          String(slug).replace(/[-_]/g, " ")
        )
        .join(", ")
      : "Destination not available");

  const bookedOn = booking.createdAt
    ? new Date(booking.createdAt).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    })
    : "Not available";

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-500 hover:shadow-md">

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Booking ID
          </p>

          <h3 className="mt-1 text-lg font-black text-[#153d32]">
            {booking.id || "Booking"}
          </h3>
        </div>

        <span
          className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${isCancelled
            ? "bg-red-100 text-red-700"
            : status === "confirmed"
              ? "bg-emerald-100 text-emerald-800"
              : "bg-amber-100 text-amber-800"
            }`}
        >
          {status}
        </span>
      </div>

      <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
        <BookingDetail
          label="From"
          value={booking.from || "Not available"}
        />

        <BookingDetail
          label="Destination(s)"
          value={destinationsText}
        />

        <BookingDetail
          label="Travel date"
          value={booking.travelDate || "Not selected"}
        />

        <BookingDetail
          label="Departure time"
          value={booking.travelTime || "Not selected"}
        />

        <BookingDetail
          label="Travellers"
          value={booking.travelers ?? "Not available"}
        />

        <BookingDetail
          label="Transport"
          value={booking.mode || "Not available"}
        />

        <BookingDetail
          label="Comfort tier"
          value={booking.tier || "Not available"}
        />

        <BookingDetail
          label="Amount"
          value={
            booking.amountPaid != null
              ? `₹${Number(booking.amountPaid).toLocaleString("en-IN")}`
              : "Not available"
          }
        />

        <BookingDetail
          label="Booked on"
          value={bookedOn}
        />

        <BookingDetail
          label="Passenger"
          value={
            booking.passengerName ||
            booking.bookedBy ||
            "Not available"
          }
        />
      </div>

      {booking.cancelReason && (
        <div className="mx-5 mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          Cancellation reason: {booking.cancelReason}
        </div>
      )}

      <div className="flex flex-wrap gap-3 border-t border-slate-100 px-5 py-4">

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onWeather();
          }}
          className="rounded-xl bg-[#153d32] px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
        >
          🌤️ View Destination Weather →
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTakeNotes();
          }}
          className="rounded-xl border border-[#153d32] px-5 py-3 text-sm font-bold text-[#153d32] hover:bg-[#153d32] hover:text-white"
        >
          📝 Take Notes
        </button>

        {isCancelled && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100"
          >
            🗑️ Delete Booking
          </button>
        )}

      </div>
    </article>
  );
}

// =============================================
// WEATHER INFORMATION CARD
// =============================================

function WeatherInfo({ icon, label, value }) {
  return (
    <div className="flex min-h-[105px] flex-col justify-center rounded-2xl border border-slate-200 bg-[#FAF5EB] p-4 transition-all hover:border-emerald-300 hover:bg-emerald-50">

      <div className="flex items-center gap-2">

        <span className="text-xl">
          {icon}
        </span>

        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
          {label}
        </p>

      </div>

      <p className="mt-3 break-words text-xl font-black leading-tight text-[#153d32]">
        {value}
      </p>

    </div>
  );
}
// =============================================
// BOOKING DETAIL
// =============================================

function BookingDetail({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-bold text-slate-800">
        {String(value)}
      </p>
    </div>
  );
}

// =============================================
// SECTION HEADING
// =============================================

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
        {eyebrow}
      </p>

      <h2 className="mt-3 text-3xl font-black text-slate-900 md:text-4xl">
        {title}
      </h2>

      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500 md:text-base">
        {description}
      </p>
    </div>
  );
}

// =============================================
// STAT CARD
// =============================================

function StatCard({ icon, title, value, subtitle }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-[#F8F0E2] p-5 shadow-sm">
      <span className="text-3xl">{icon}</span>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {title}
      </p>

      <h3 className="mt-1 text-2xl font-black text-slate-900">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-400">
        {subtitle}
      </p>
    </div>
  );
}
// =============================================
// PROFESSIONAL BOOKING VOUCHER
// =============================================

function BookingVoucher({ booking }) {
  const bookedDestinations = getBookingDestinations(booking);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "Not available";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) {
      return "Not available";
    }

    return `₹${Number(amount).toLocaleString("en-IN")}`;
  };

  const status = String(booking.status || "pending").toLowerCase();

  const statusClass =
    status === "confirmed"
      ? "bg-emerald-100 text-emerald-800"
      : status === "cancelled"
        ? "bg-red-100 text-red-700"
        : "bg-amber-100 text-amber-800";

  const downloadPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf");

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const margin = 16;
      const contentWidth = pageWidth - margin * 2;

      let y = 18;

      const addText = (text, options = {}) => {
        const {
          size = 10,
          bold = false,
          color = [45, 55, 55],
          gap = 7,
        } = options;

        pdf.setFont("helvetica", bold ? "bold" : "normal");
        pdf.setFontSize(size);
        pdf.setTextColor(...color);

        const lines = pdf.splitTextToSize(
          String(text || "Not available"),
          contentWidth
        );

        const requiredHeight = lines.length * (size * 0.45) + gap;

        if (y + requiredHeight > pageHeight - 18) {
          pdf.addPage();
          y = 18;
        }

        pdf.text(lines, margin, y);

        y += requiredHeight;
      };

      const addSection = (title) => {
        y += 3;

        if (y > pageHeight - 30) {
          pdf.addPage();
          y = 18;
        }

        pdf.setFillColor(21, 61, 50);
        pdf.roundedRect(
          margin,
          y - 5,
          contentWidth,
          10,
          2,
          2,
          "F"
        );

        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(10);
        pdf.setTextColor(255, 255, 255);
        pdf.text(title, margin + 3, y + 1);

        y += 13;
      };

      // HEADER
      pdf.setFillColor(21, 61, 50);
      pdf.rect(0, 0, pageWidth, 42, "F");

      pdf.setTextColor(255, 255, 255);
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(19);

      pdf.text("VIZITORZ", margin, 17);

      pdf.setFontSize(11);
      pdf.text("MAHARASHTRA TOURISM", margin, 25);

      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(9);

      pdf.text("TRAVEL BOOKING VOUCHER", margin, 33);

      y = 53;

      // BOOKING INFORMATION
      addSection("BOOKING CONFIRMATION");

      addText(`Booking ID: ${booking.id || "Not available"}`, {
        bold: true,
        size: 12,
      });

      addText(`Status: ${status.toUpperCase()}`);
      addText(`Booking Date: ${formatDateTime(booking.createdAt)}`);
      addText(`Travel Date: ${formatDate(booking.travelDate)}`);
      addText(`Departure Time: ${booking.travelTime || "Not available"}`);

      // TRAVELLER
      addSection("TRAVELLER INFORMATION");

      addText(`Passenger: ${booking.passengerName || "Not available"}`);
      addText(`Phone: ${booking.phone || "Not available"}`);
      addText(`Travellers: ${booking.travelers ?? "Not available"}`);
      addText(
        `Booking For: ${booking.bookedFor === "other" ? "Someone else" : "Self"
        }`
      );

      // JOURNEY
      addSection("JOURNEY INFORMATION");

      addText(`Starting Point: ${booking.from || "Not available"}`);
      addText(`Transport: ${booking.mode || "Not available"}`);
      addText(`Travel Category: ${booking.tier || "Not available"}`);
      addText(`Trip Duration: ${booking.days || "Not available"} days`);
      addText(
        `Journey Type: ${booking.roundTrip ? "Round Trip" : "One Way"
        }`
      );

      // DESTINATIONS
      addSection("DESTINATION-WISE DETAILS");

      bookedDestinations.forEach((place, index) => {
        addText(`${index + 1}. ${place.name}`, {
          bold: true,
          size: 11,
        });

        addText(`Category: ${place.data?.category || "Not available"}`);
        addText(`District: ${place.data?.district || "Not available"}`);

        addText(
          `Opening Hours: ${place.data?.openingHours || "Check official source"
          }`
        );

        addText(
          `Entry Fee: ${place.data?.entryFee || "Check official source"
          }`
        );

        addText("Visit timings should be confirmed before travel.", {
          size: 9,
          color: [110, 110, 110],
        });
      });

      // PAYMENT
      addSection("PAYMENT INFORMATION");

      addText(`Amount Paid: ${formatAmount(booking.amountPaid)}`, {
        bold: true,
        size: 12,
      });

      // FOOTER
      if (y > pageHeight - 35) {
        pdf.addPage();
        y = 18;
      }

      y += 8;

      pdf.setDrawColor(210, 220, 215);
      pdf.line(margin, y, pageWidth - margin, y);

      y += 8;

      addText("Thank you for choosing Vizitorz Maharashtra Tourism.", {
        bold: true,
        size: 10,
      });

      addText(
        "Please verify destination timings, entry fees and local travel instructions with official authorities before your visit.",
        {
          size: 9,
          color: [100, 100, 100],
        }
      );

      const safeBookingId = String(booking.id || "booking")
        .replace(/[^a-zA-Z0-9-_]/g, "");

      pdf.save(`Vizitorz-Booking-${safeBookingId}.pdf`);
    } catch (error) {
      console.error("PDF generation failed:", error);
      alert("Unable to generate booking voucher. Please try again.");
    }
  };

  return (
    <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">

      {/* HEADER */}
      <div className="bg-[#153d32] p-6 text-white md:p-8">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-200">
              VIZITORZ MAHARASHTRA TOURISM
            </p>

            <h3 className="mt-2 text-2xl font-black md:text-3xl">
              Travel Booking Voucher
            </h3>

            <p className="mt-2 text-sm text-emerald-100">
              Your booking details and journey information
            </p>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-black uppercase ${statusClass}`}
          >
            {status}
          </span>

        </div>

        <div className="mt-7 border-t border-white/20 pt-5">

          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
            Booking Reference
          </p>

          <p className="mt-2 break-all text-xl font-black md:text-2xl">
            {booking.id || "Not available"}
          </p>

        </div>

      </div>

      <div className="space-y-8 p-5 md:p-8">

        {/* BOOKING SUMMARY */}
        <section>

          <h4 className="mb-4 text-lg font-black text-[#153d32]">
            Booking Summary
          </h4>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <VoucherDetail
              label="Booking Date"
              value={formatDateTime(booking.createdAt)}
              icon="📅"
            />

            <VoucherDetail
              label="Travel Date"
              value={formatDate(booking.travelDate)}
              icon="🗓️"
            />

            <VoucherDetail
              label="Departure Time"
              value={booking.travelTime || "Not available"}
              icon="⏰"
            />

            <VoucherDetail
              label="Number of Travellers"
              value={booking.travelers ?? "Not available"}
              icon="👥"
            />

            <VoucherDetail
              label="Travel Category"
              value={booking.tier || "Not available"}
              icon="⭐"
            />

            <VoucherDetail
              label="Trip Duration"
              value={
                booking.days
                  ? `${booking.days} Days`
                  : "Not available"
              }
              icon="⌛"
            />

          </div>

        </section>

        {/* JOURNEY DETAILS */}
        <section>

          <h4 className="mb-4 text-lg font-black text-[#153d32]">
            Journey Information
          </h4>

          <div className="rounded-2xl border border-slate-200 bg-[#FAF8F2] p-5">

            <div className="grid gap-5 sm:grid-cols-2">

              <VoucherDetail
                label="Starting Point"
                value={booking.from || "Not available"}
                icon="📍"
              />

              <VoucherDetail
                label="Transportation"
                value={booking.mode || "Not available"}
                icon="🚍"
              />

              <VoucherDetail
                label="Journey Type"
                value={
                  booking.roundTrip
                    ? "Round Trip"
                    : "One Way"
                }
                icon="🔄"
              />

              <VoucherDetail
                label="Booking For"
                value={
                  booking.bookedFor === "other"
                    ? "Someone else"
                    : "Self"
                }
                icon="🎫"
              />

            </div>

          </div>

        </section>

        {/* PASSENGER DETAILS */}
        <section>

          <h4 className="mb-4 text-lg font-black text-[#153d32]">
            Traveller Information
          </h4>

          <div className="grid gap-4 sm:grid-cols-2">

            <VoucherDetail
              label="Passenger Name"
              value={booking.passengerName || "Not available"}
              icon="👤"
            />

            <VoucherDetail
              label="Contact Number"
              value={booking.phone || "Not available"}
              icon="📞"
            />

          </div>

        </section>

        {/* DESTINATION DETAILS */}
        <section>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <h4 className="text-lg font-black text-[#153d32]">
              Destination-wise Journey
            </h4>

            <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
              {bookedDestinations.length} Destinations
            </span>

          </div>

          <div className="space-y-4">

            {bookedDestinations.length > 0 ? (
              bookedDestinations.map((place, index) => (

                <div
                  key={`${place.slug}-${index}`}
                  className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >

                  <div className="flex items-center gap-4 bg-[#FAF8F2] p-5">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#153d32] text-lg font-black text-white">
                      {index + 1}
                    </div>

                    <div className="min-w-0">

                      <h5 className="text-lg font-black text-[#153d32]">
                        {place.name}
                      </h5>

                      <p className="mt-1 text-sm text-slate-500">
                        {place.data?.district || "District not available"}
                      </p>

                    </div>

                  </div>

                  <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">

                    <VoucherDetail
                      label="Destination Category"
                      value={place.data?.category || "Not available"}
                      icon="🏛️"
                    />

                    <VoucherDetail
                      label="District"
                      value={place.data?.district || "Not available"}
                      icon="📍"
                    />

                    <VoucherDetail
                      label="Best Season"
                      value={
                        Array.isArray(place.data?.bestSeason)
                          ? place.data.bestSeason.join(", ")
                          : "Not available"
                      }
                      icon="🌤️"
                    />

                    <VoucherDetail
                      label="Opening Hours"
                      value={
                        place.data?.openingHours ||
                        "Check official source"
                      }
                      icon="🕒"
                    />

                    <VoucherDetail
                      label="Entry Fee"
                      value={
                        place.data?.entryFee ??
                        "Check official source"
                      }
                      icon="🎟️"
                    />

                  </div>

                </div>

              ))
            ) : (
              <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                Destination information is not available.
              </p>
            )}

          </div>

        </section>

        {/* PAYMENT DETAILS */}
        <section>

          <h4 className="mb-4 text-lg font-black text-[#153d32]">
            Payment Summary
          </h4>

          <div className="rounded-2xl bg-[#153d32] p-6 text-white">

            <p className="text-sm text-emerald-100">
              Total Amount Paid
            </p>

            <p className="mt-2 text-3xl font-black">
              {formatAmount(booking.amountPaid)}
            </p>

            <p className="mt-3 text-xs text-emerald-200">
              Amount shown as recorded in your booking.
            </p>

          </div>

        </section>

        {/* IMPORTANT INFORMATION */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

          <h4 className="font-black text-amber-900">
            Important Travel Information
          </h4>

          <ul className="mt-3 space-y-2 text-sm leading-6 text-amber-900">

            <li>
              • Verify destination opening hours before departure.
            </li>

            <li>
              • Confirm current entry fees and ticket availability.
            </li>

            <li>
              • Carry valid identification documents.
            </li>

            <li>
              • Follow local authority instructions and visitor guidelines.
            </li>

          </ul>

        </div>

        {/* DOWNLOAD */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6">

          <div>
            <p className="font-black text-[#153d32]">
              Your travel voucher is ready
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Download a PDF copy for your records.
            </p>
          </div>

          <button
            type="button"
            onClick={downloadPDF}
            className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white shadow-md transition hover:bg-emerald-800"
          >
            📄 Download Booking PDF
          </button>

        </div>

      </div>

    </div>
  );
}


// =============================================
// VOUCHER DETAIL ITEM
// =============================================

function VoucherDetail({ label, value, icon }) {
  return (
    <div className="flex min-w-0 items-start gap-3">

      <span className="text-xl">
        {icon}
      </span>

      <div className="min-w-0">

        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-bold text-slate-800">
          {String(value ?? "Not available")}
        </p>

      </div>

    </div>
  );
}

// =============================================
// INFO CARD
// =============================================

function InfoCard({ item }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-[#F8F0E2] p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <span className="text-4xl">{item.icon}</span>

      <h3 className="mt-5 text-xl font-bold">
        {item.title}
      </h3>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        {item.description}
      </p>
    </div>
  );
}


function EmptyState({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
      <span className="text-3xl">📌</span>

      <p className="mt-3 text-sm text-slate-500">
        {text}
      </p>
    </div>
  );
}
// =============================================
// DESTINATION-SPECIFIC NOTES PAGE
// =============================================




function DestinationNotesView({
  booking,
  noteContent,
  setNoteContent,
  onSave,
  onBack,
}) {
  const [activeTab, setActiveTab] = useState("overview");

  const destination = getBookingPlaceName(booking);

  // Show destination image only for single-place bookings
  // Get booked destination slugs
  const bookedSlugs = Array.isArray(booking.destinationSlugs)
    ? booking.destinationSlugs
    : [];

  // Show destination image only for single-place bookings
  const isSingleDestination = bookedSlugs.length === 1;

  const destinationSlug = isSingleDestination
    ? bookedSlugs[0]
    : null;

  // Find destination data
  const destinationData = destinationSlug
    ? destinations.find(
      (place) => place.slug === destinationSlug
    )
    : null;

  // Destination image
  const destinationImage = isSingleDestination
    ? destinationData?.image
      ? `/images/${destinationData.image}`
      : "/images/travel.png"
    : null;

  // Route origin
  const routeOrigin =
    ORIGIN_CITIES.find(
      (city) => city.id === booking.originId
    ) || ORIGIN_CITIES[0];

  const bookedDestinations = getBookingDestinations(booking);

  const routeLegs = bookedSlugs.map((slug, index) => {
    const place = bookedDestinations.find(
      (item) => item.slug === slug
    );

    return {
      legNumber: index + 1,
      toSlug: slug,
      toName: place?.name || slug,
      roadKm: 0,
      roadEta: "Route distance",
    };
  });

  const notesTripPlan = {
    origin: routeOrigin,
    legs: routeLegs,
    roundTrip: Boolean(booking.roundTrip),
  };

  const destinationTabs = [
    ["overview", "🏠", "Overview"],
    ["route", "🗺️", "Route Map"],
    ["guides", "🧭", "Travel Guide"],
    ["rules", "📋", "Travel Rules"],
    ["checklist", "🎒", "Checklist"],
    ["itinerary", "📅", "Itinerary"],
    ["budget", "💰", "Budget"],
    ["notes", "📝", "My Notes"],
  ];

  const destinationGuides = [
    {
      icon: "📍",
      title: "About the Destination",
      description: `Learn about ${destination}, its attractions, surroundings and visitor facilities before your trip.`,
    },
    {
      icon: "🚆",
      title: "Transportation",
      description: `Check available transportation options, routes and local connectivity for reaching ${destination}.`,
    },
    {
      icon: "🏨",
      title: "Accommodation",
      description: "Check nearby accommodation, facilities, reviews and booking conditions.",
    },
    {
      icon: "🌦️",
      title: "Weather Preparation",
      description: "Check the latest weather forecast and carry suitable clothing for your journey.",
    },
    {
      icon: "🎫",
      title: "Entry Information",
      description: "Verify ticket prices, entry permissions and visitor requirements through official sources.",
    },
    {
      icon: "📸",
      title: "Photography",
      description: "Check photography and videography permissions before taking pictures.",
    },
  ];

  const destinationRules = [
    {
      icon: "🎫",
      title: "Entry Rules",
      description: "Verify entry fees, permits and visitor restrictions.",
    },
    {
      icon: "👕",
      title: "Dress Code",
      description: "Check whether any specific clothing requirements apply.",
    },
    {
      icon: "📸",
      title: "Photography Rules",
      description: "Follow photography and videography restrictions.",
    },
    {
      icon: "🕒",
      title: "Opening Hours",
      description: "Confirm visiting hours and weekly closing days.",
    },
    {
      icon: "🛡️",
      title: "Safety Guidelines",
      description: "Follow warning signs and instructions from local authorities.",
    },
    {
      icon: "♻️",
      title: "Responsible Tourism",
      description: "Keep the destination clean and respect its surroundings.",
    },
  ];

  const destinationChecklist = [
    "Confirm destination booking",
    "Check travel route",
    "Check weather forecast",
    "Carry government ID",
    "Check entry tickets and permissions",
    "Keep emergency contacts available",
    "Carry essential items",
  ];

  const [checkedItems, setCheckedItems] = useState([]);

  const [itinerary, setItinerary] = useState([]);
  const [activity, setActivity] = useState("");
  const [activityDate, setActivityDate] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [expenseName, setExpenseName] = useState("");
  const [expenseAmount, setExpenseAmount] = useState("");



  const [plannerLoading, setPlannerLoading] = useState(true);
  const [plannerLoaded, setPlannerLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadDestinationPlanner() {
      const bookingId = booking.databaseId;

      if (!bookingId) {
        setPlannerLoading(false);
        console.error("Booking database ID is missing.");
        return;
      }

      try {
        const result = await getDestinationPlanner(bookingId);

        if (cancelled) return;

        // Restore checklist progress.
        const savedChecklist = Array.isArray(result.checklist)
          ? result.checklist
          : [];

        const completedItems = destinationChecklist
          .map((text, index) => {
            const savedItem = savedChecklist.find(
              (item) => item.text === text
            );

            return savedItem?.done ? index : null;
          })
          .filter((index) => index !== null);

        setCheckedItems(completedItems);

        // Restore itinerary.
        setItinerary(
          (Array.isArray(result.itinerary) ? result.itinerary : []).map(
            (item) => ({
              id: Number(item.id),
              name: item.activity,
              date: item.date || "",
            })
          )
        );

        // Restore expenses.
        setExpenses(
          (Array.isArray(result.expenses) ? result.expenses : []).map(
            (item) => ({
              id: Number(item.id),
              name: item.name,
              amount: Number(item.amount),
              category: item.category || "General",
              date: item.date || "",
            })
          )
        );
        setPlannerLoaded(true);
      } catch (error) {
        console.error("Unable to load destination planner:", error);
        alert(error.message || "Unable to load destination planner.");
      } finally {
        if (!cancelled) {
          setPlannerLoading(false);
        }
      }
    }

    loadDestinationPlanner();

    return () => {
      cancelled = true;
    };
  }, [booking.databaseId]);











  useEffect(() => {
    if (!plannerLoaded || plannerLoading) return;

    const checklistData = destinationChecklist.map((text, index) => ({
      text,
      done: checkedItems.includes(index),
    }));

    const timeout = setTimeout(async () => {
      try {
        await saveDestinationChecklist(
          booking.databaseId,
          checklistData
        );
      } catch (error) {
        console.error("Unable to save destination checklist:", error);
      }
    }, 500);

    return () => clearTimeout(timeout);
  }, [
    checkedItems,
    plannerLoaded,
    plannerLoading,
    booking.databaseId,
  ]);

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  async function addActivity(e) {
    e.preventDefault();

    if (!activity.trim()) return;

    const nextItinerary = [
      ...itinerary,
      {
        id: Date.now(),
        name: activity.trim(),
        date: activityDate,
      },
    ];

    setItinerary(nextItinerary);
    setActivity("");
    setActivityDate("");

    try {
      await saveDestinationItinerary(
        booking.databaseId,
        nextItinerary.map((item) => ({
          activity: item.name,
          description: "",
          date: item.date || null,
          time: null,
        }))
      );
    } catch (error) {
      console.error("Unable to save destination itinerary:", error);
      alert(error.message || "Unable to save itinerary.");
    }
  }

  async function addDestinationExpense(e) {
    e.preventDefault();

    const amount = Number(expenseAmount);

    if (
      !expenseName.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      return;
    }

    const nextExpenses = [
      ...expenses,
      {
        id: Date.now(),
        name: expenseName.trim(),
        amount,
        category: "General",
        date: "",
      },
    ];

    setExpenses(nextExpenses);
    setExpenseName("");
    setExpenseAmount("");

    try {
      await saveDestinationExpenses(
        booking.databaseId,
        nextExpenses.map((item) => ({
          name: item.name,
          category: item.category || "General",
          amount: item.amount,
          date: item.date || null,
        }))
      );
    } catch (error) {
      console.error("Unable to save destination expenses:", error);
      alert(error.message || "Unable to save expense.");
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF5EB] text-slate-800">


      {/* DYNAMIC DESTINATION IMAGE HERO */}

      <section className="relative -mt-20 min-h-[480px] overflow-hidden bg-[#153d32] text-white">

        {destinationImage && (
          <div className="absolute inset-0">
            <img
              src={destinationImage}
              alt={destination}
              className="h-full w-full object-cover object-center"
            />

            <div className="absolute inset-0 bg-black/45" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent" />
          </div>
        )}

        <div className="relative z-10 mx-auto flex min-h-[480px] max-w-7xl flex-col justify-center px-5 pb-12 pt-28 md:px-10">

          <p className="mt-16 text-sm font-bold uppercase tracking-[0.2em] text-white/90">
            YOUR BOOKED DESTINATION
          </p>

          <h1 className="mt-4 text-4xl font-black md:text-6xl">
            {destination}
          </h1>



          <div className="mt-7 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-white/30 bg-black/30 px-4 py-2">
              🎫 Booking: {booking.id || "Available"}
            </span>

            <span className="rounded-full border border-white/30 bg-black/30 px-4 py-2">
              📅 Travel Date: {booking.travelDate || "Not selected"}
            </span>

            <span className="rounded-full border border-white/30 bg-black/30 px-4 py-2">
              👥 Travellers: {booking.travelers ?? "Not available"}
            </span>
          </div>

        </div>
      </section>

      {/* DESTINATION NAVIGATION */}

      <section className="sticky top-0 z-30 border-b border-slate-200 bg-[#FAF5EB]/95 px-4 py-3 backdrop-blur">

        <div className="mx-auto max-w-7xl overflow-x-auto">

          <div className="flex min-w-max gap-2">

            {destinationTabs.map(([id, icon, label]) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`rounded-xl px-5 py-3 text-sm font-bold transition ${activeTab === id
                  ? "bg-[#153d32] text-white shadow-md"
                  : "text-slate-600 hover:bg-emerald-50"
                  }`}
              >
                {icon} {label}
              </button>
            ))}

          </div>

        </div>

      </section>

      {/* DESTINATION CONTENT */}

      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">

        {activeTab === "route" && (
          <div>
            <SectionHeading
              eyebrow="YOUR TRAVEL ROUTE"
              title="Your Journey Map"
              description={`Starting from ${routeOrigin.name} to ${bookedDestinations
                .map((place) => place.name)
                .join(" → ")}.`}
            />

            {routeLegs.length > 0 ? (
              <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">

                {/* MAP HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="text-xl font-bold text-[#153d32]">
                      🗺️ Your Route
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      Starting Point: {routeOrigin.name}
                    </p>
                  </div>

                  <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
                    {routeLegs.length} Destinations
                  </span>
                </div>


                {/* EXISTING PLAN MY TRIP MAP */}
                <div className="relative">

                  <TripRouteMap
                    tripPlan={notesTripPlan}
                    selectedMode={booking.modeId || "roadways"}
                  />

                  {/* GOOGLE MAPS BUTTON - TOP LEFT */}
                  <a
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(
                      routeOrigin.name
                    )}/${bookedDestinations
                      .map((place) => encodeURIComponent(place.name))
                      .join("/")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute left-3 top-3 z-[1000] rounded-xl bg-white px-4 py-3 text-sm font-bold text-[#153d32] shadow-lg transition hover:bg-[#153d32] hover:text-white"
                  >
                    Open Google Maps ↗
                  </a>

                </div>

                {/* ROUTE DESTINATIONS */}
                <div className="border-t border-slate-200 p-5">

                  <h4 className="mb-4 font-bold text-[#153d32]">
                    Your Selected Route
                  </h4>

                  <div className="flex flex-wrap items-center gap-2">

                    <span className="rounded-full bg-[#153d32] px-4 py-2 text-sm font-bold text-white">
                      {routeOrigin.name}
                    </span>

                    {bookedDestinations.map((place, index) => (
                      <div
                        key={`${place.slug}-${index}`}
                        className="flex items-center gap-2"
                      >
                        <span className="text-slate-400">→</span>

                        <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900">
                          {place.name}
                        </span>
                      </div>
                    ))}

                  </div>

                </div>

              </div>
            ) : (
              <div className="mt-8 rounded-2xl bg-white p-8 text-center">
                <p className="text-slate-600">
                  Route information is not available for this booking.
                </p>
              </div>
            )}
          </div>
        )}

        {/* OVERVIEW */}

        {activeTab === "overview" && (
          <div>

            <BookingVoucher booking={booking} />



            <div className="mt-8 rounded-3xl bg-[#153d32] p-8 text-white">

              <h3 className="text-2xl font-black">
                🧭 Prepare for Your Visit
              </h3>

              <p className="mt-4 leading-8 text-emerald-100">
                Before visiting {destination}, verify entry
                requirements, visiting hours, weather conditions,
                local transportation and safety instructions.
              </p>

              <button
                type="button"
                onClick={() => setActiveTab("guides")}
                className="mt-6 rounded-xl bg-white px-6 py-3 font-bold text-[#153d32]"
              >
                Explore Travel Guide →
              </button>

            </div>

          </div>
        )}

        {/* TRAVEL GUIDE */}

        {activeTab === "guides" && (
          <div>

            <SectionHeading
              eyebrow="PLAN YOUR VISIT"
              title={`${destination} Travel Guide`}
              description={`Important things to check before travelling to ${destination}.`}
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">

              {destinationGuides.map((item) => (
                <InfoCard key={item.title} item={item} />
              ))}

            </div>

          </div>
        )}

        {/* TRAVEL RULES */}

        {activeTab === "rules" && (
          <div>

            <SectionHeading
              eyebrow="VISITOR INFORMATION"
              title={`${destination} Travel Rules`}
              description="Important visitor reminders. Verify actual destination-specific rules with official authorities."
            />

            <div className="mt-8 grid gap-5 md:grid-cols-2">

              {destinationRules.map((item) => (
                <InfoCard key={item.title} item={item} />
              ))}

            </div>

            <div className="mt-8 rounded-3xl bg-amber-50 p-7 ring-1 ring-amber-200">

              <h3 className="text-xl font-bold text-amber-900">
                ⚠️ Important Reminder
              </h3>

              <p className="mt-3 leading-7 text-amber-800">
                Entry fees, permits, opening hours and restrictions
                can change. Confirm the latest information before
                visiting {destination}.
              </p>

            </div>

          </div>
        )}

        {/* CHECKLIST */}

        {activeTab === "checklist" && (
          <div>

            <SectionHeading
              eyebrow="GET READY"
              title={`${destination} Checklist`}
              description="Prepare these essentials before your visit."
            />

            <div className="mt-8 rounded-3xl border bg-[#F8F0E2] p-6">

              <div className="mb-5 flex justify-between gap-3">

                <h3 className="text-xl font-bold text-[#153d32]">
                  Travel Preparation
                </h3>

                <span className="font-bold text-emerald-700">
                  {checkedItems.length}/{destinationChecklist.length}
                </span>

              </div>

              <div className="mb-6 h-3 overflow-hidden rounded-full bg-slate-200">

                <div
                  className="h-full rounded-full bg-emerald-600 transition-all"
                  style={{
                    width: `${(checkedItems.length / destinationChecklist.length) * 100
                      }%`,
                  }}
                />

              </div>

              <div className="space-y-3">

                {destinationChecklist.map((item, index) => (
                  <label
                    key={item}
                    className="flex cursor-pointer items-center gap-3 rounded-xl bg-white p-4"
                  >

                    <input
                      type="checkbox"
                      checked={checkedItems.includes(index)}
                      onChange={() =>
                        setCheckedItems((prev) =>
                          prev.includes(index)
                            ? prev.filter((id) => id !== index)
                            : [...prev, index]
                        )
                      }
                      className="h-5 w-5 accent-emerald-700"
                    />

                    <span
                      className={
                        checkedItems.includes(index)
                          ? "text-slate-400 line-through"
                          : "font-medium"
                      }
                    >
                      {item}
                    </span>

                  </label>
                ))}

              </div>

            </div>

          </div>
        )}

        {/* ITINERARY */}

        {activeTab === "itinerary" && (
          <div>

            <SectionHeading
              eyebrow="ORGANISE YOUR VISIT"
              title={`${destination} Itinerary`}
              description="Plan activities for this booked destination."
            />

            <form
              onSubmit={addActivity}
              className="mt-8 grid gap-3 rounded-3xl bg-[#F8F0E2] p-6 md:grid-cols-[1fr_220px_auto]"
            >

              <input
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                placeholder="Add an activity..."
                className="rounded-xl border px-4 py-3 outline-none focus:border-emerald-500"
              />

              <input
                type="date"
                value={activityDate}
                onChange={(e) => setActivityDate(e.target.value)}
                className="rounded-xl border px-4 py-3"
              />

              <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                + Add Activity
              </button>

            </form>

            <div className="mt-6 space-y-3">

              {itinerary.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-5"
                >

                  <div>
                    <h3 className="font-bold">{item.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      {item.date || "Date not selected"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const nextItinerary = itinerary.filter(
                        (activityItem) => activityItem.id !== item.id
                      );

                      setItinerary(nextItinerary);

                      try {
                        await saveDestinationItinerary(
                          booking.databaseId,
                          nextItinerary.map((item) => ({
                            activity: item.name,
                            description: "",
                            date: item.date || null,
                            time: null,
                          }))
                        );
                      } catch (error) {
                        console.error("Unable to delete itinerary activity:", error);
                        alert(error.message || "Unable to update itinerary.");
                      }
                    }}
                    className="font-bold text-red-500"
                  >
                    Delete
                  </button>

                </div>
              ))}

              {itinerary.length === 0 && (
                <EmptyState text={`No activities planned for ${destination} yet.`} />
              )}

            </div>

          </div>
        )}

        {/* BUDGET */}

        {activeTab === "budget" && (
          <div>

            <SectionHeading
              eyebrow="MANAGE YOUR SPENDING"
              title={`${destination} Budget`}
              description="Track expenses for this destination."
            />

            <div className="mt-8 rounded-3xl bg-[#153d32] p-8 text-white">

              <p className="text-emerald-200">
                Total Destination Expenses
              </p>

              <h2 className="mt-3 text-5xl font-black">
                ₹{totalExpenses.toLocaleString("en-IN")}
              </h2>

            </div>

            <form
              onSubmit={addDestinationExpense}
              className="mt-6 grid gap-3 rounded-3xl bg-[#F8F0E2] p-6 md:grid-cols-[1fr_220px_auto]"
            >

              <input
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                placeholder="Expense name"
                className="rounded-xl border px-4 py-3"
              />

              <input
                type="number"
                min="1"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="Amount in ₹"
                className="rounded-xl border px-4 py-3"
              />

              <button className="rounded-xl bg-[#153d32] px-6 py-3 font-bold text-white">
                + Add Expense
              </button>

            </form>

            <div className="mt-6 space-y-3">

              {expenses.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border bg-white p-4"
                >

                  <span className="font-semibold">{item.name}</span>

                  <div className="flex items-center gap-4">

                    <span className="font-bold">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </span>

                    <button
                      type="button"
                      onClick={async () => {
                        const nextExpenses = expenses.filter(
                          (expenseItem) => expenseItem.id !== item.id
                        );

                        setExpenses(nextExpenses);

                        try {
                          await saveDestinationExpenses(
                            booking.databaseId,
                            nextExpenses.map((item) => ({
                              name: item.name,
                              category: item.category || "General",
                              amount: item.amount,
                              date: item.date || null,
                            }))
                          );
                        } catch (error) {
                          console.error("Unable to delete destination expense:", error);
                          alert(error.message || "Unable to update expenses.");
                        }
                      }}
                      className="text-sm font-bold text-red-500"
                    >
                      Delete
                    </button>

                  </div>

                </div>
              ))}

              {expenses.length === 0 && (
                <EmptyState text="No expenses recorded for this destination." />
              )}

            </div>

          </div>
        )}

        {/* MY NOTES */}

        {activeTab === "notes" && (
          <div>

            <SectionHeading
              eyebrow="YOUR PERSONAL SPACE"
              title={`${destination} Notes`}
              description={`Save important reminders and personal information about ${destination}.`}
            />

            <div className="mt-8 rounded-3xl border border-emerald-200 bg-white p-6 shadow-sm">

              <h3 className="text-xl font-bold text-[#153d32]">
                📝 My Notes for {destination}
              </h3>

              <textarea
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder={`Write your important travel notes for ${destination}...`}
                rows={10}
                className="mt-5 w-full rounded-xl border border-slate-200 p-4 outline-none focus:border-emerald-600"
              />

              <button
                type="button"
                onClick={onSave}
                className="mt-4 rounded-xl bg-[#153d32] px-7 py-3 font-bold text-white hover:bg-emerald-800"
              >
                💾 Save Destination Notes
              </button>

            </div>

          </div>
        )}

        <div className="mt-10">
          <button
            type="button"
            onClick={onBack}
            className="rounded-xl border border-[#153d32] px-6 py-3 font-bold text-[#153d32] hover:bg-[#153d32] hover:text-white"
          >
            ← Back to Travel Notes
          </button>
        </div>

      </section>

      <footer className="border-t border-[#E2D3B9] bg-[#F3E8D5] px-5 py-6 text-center">
        <p className="text-sm font-medium text-[#153D32]">
          Travel Smarter. Explore Better.
        </p>
      </footer>

    </main>
  );
}
