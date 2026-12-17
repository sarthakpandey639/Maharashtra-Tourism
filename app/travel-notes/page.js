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

  return names.map((name) => ({
    slug: "",
    name,
    data: {},
  }));
}

// =============================================
// GET LOCATION INFORMATION DYNAMICALLY
// =============================================

function getDestinationLocationInfo(destination, booking) {
  const place = destination.data || {};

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
    null;

  const longitude =
    place.longitude ??
    place.lng ??
    place.lon ??
    place.coordinates?.longitude ??
    place.coordinates?.lng ??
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
// GET WEATHER LOCATION THROUGH GEOCODING
// =============================================

async function findWeatherLocation(destination, booking, signal) {
  const info = getDestinationLocationInfo(
    destination,
    booking
  );

  // Use coordinates from destination data if available.
  if (
    Number.isFinite(Number(info.latitude)) &&
    Number.isFinite(Number(info.longitude)) &&
    info.latitude !== null &&
    info.longitude !== null
  ) {
    return {
      latitude: Number(info.latitude),
      longitude: Number(info.longitude),
      name: destination.name,
      country: info.country,
      admin1: info.state,
    };
  }

  // Search individual destination names and their locality.
  const searchNames = [
    destination.name,
    info.city,
    info.district,
    [info.city, info.state].filter(Boolean).join(", "),
    [info.district, info.state].filter(Boolean).join(", "),
  ].filter(Boolean);

  const uniqueNames = [...new Set(searchNames)];

  for (const searchName of uniqueNames) {
    const url = new URL(
      "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
      name: searchName,
      count: "10",
      language: "en",
      format: "json",
      countryCode: "IN",
    }).toString();

    const response = await fetch(url.toString(), {
      signal,
    });

    if (!response.ok) continue;

    const result = await response.json();

    const locations = Array.isArray(result.results)
      ? result.results
      : [];

    if (!locations.length) continue;

    const normalizedState = info.state.toLowerCase();

    const bestMatch =
      locations.find((item) =>
        item.admin1?.toLowerCase().includes(normalizedState)
      ) ||
      locations.find((item) =>
        item.country_code === "IN"
      ) ||
      locations[0];

    if (
      Number.isFinite(bestMatch.latitude) &&
      Number.isFinite(bestMatch.longitude)
    ) {
      return {
        ...bestMatch,
        name: destination.name,
        country: bestMatch.country || info.country,
      };
    }
  }

  throw new Error("Location not found");
}


// =============================================
// GET CURRENT WEATHER FOR ONE DESTINATION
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

    const url = new URL(
      "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
      latitude: location.latitude,
      longitude: location.longitude,
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
      timezone: "auto",
    }).toString();

    const response = await fetch(url.toString(), {
      signal,
    });

    if (!response.ok) {
      throw new Error("Weather service unavailable");
    }

    const result = await response.json();

    if (!result.current) {
      throw new Error("Weather information unavailable");
    }

    return {
      success: true,
      name: destination.name,
      locationName: location.name || destination.name,
      country: location.country || "",
      current: result.current,
    };
  } catch (error) {
    if (error.name === "AbortError") throw error;

    return {
      success: false,
      name: destination.name,
      error: "Current weather is unavailable for this destination.",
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
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        setData({
          ...initialData,
          ...parsed,
          checklist: Array.isArray(parsed.checklist)
            ? parsed.checklist
            : initialData.checklist,
          itinerary: Array.isArray(parsed.itinerary)
            ? parsed.itinerary
            : [],
          expenses: Array.isArray(parsed.expenses)
            ? parsed.expenses
            : [],
          notes: Array.isArray(parsed.notes)
            ? parsed.notes
            : [],
        });
      }
    } catch (error) {
      console.error("Unable to load travel planner:", error);
    }

    setLoaded(true);
  }, []);

  // =============================================
  // SAVE TRAVEL PLANNER DATA
  // =============================================

  useEffect(() => {
    if (!loaded) return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Unable to save travel planner:", error);
    }
  }, [data, loaded]);

  // =============================================
  // REFRESH USER BOOKINGS
  // =============================================

  const refreshBookings = useCallback(() => {
    if (!user?.email) {
      setBookings([]);
      return;
    }

    try {
      const userBookings = getUserBookings(
        user.email.trim().toLowerCase()
      );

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
      console.error("Unable to load bookings:", error);
      setBookings([]);
    }
  }, [user?.email]);


  const deleteCancelledBooking = useCallback(
    (booking) => {
      if (!user?.email || !booking?.id) return;

      const confirmed = window.confirm(
        `Are you sure you want to delete booking ${booking.bookingId || booking.id
        }? This action cannot be undone.`
      );

      if (!confirmed) return;

      const deleted = deleteCancelledUserBooking(
        user.email,
        booking.id
      );

      if (deleted) {
        refreshBookings();
      } else {
        window.alert(
          "Booking could not be deleted. Please refresh and try again."
        );
      }
    },
    [user?.email, refreshBookings]
  )

  // =============================================
  // BOOKING EVENT LISTENERS
  // =============================================

  useEffect(() => {
    if (authLoading) return;

    refreshBookings();

    const handleFocus = () => refreshBookings();

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === BOOKINGS_STORAGE_KEY
      ) {
        refreshBookings();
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

        const results = await Promise.all(
          selectedDestinations.map((destination) =>
            getCurrentDestinationWeather(
              destination,
              weatherBooking,
              controller.signal
            )
          )
        );

        if (!controller.signal.aborted) {
          setWeatherResults(results);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Weather loading error:", error);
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

  function saveNote(e) {
    e.preventDefault();

    if (!noteTitle.trim() || !noteContent.trim()) return;

    if (editingNote !== null) {
      setData((prev) => ({
        ...prev,
        notes: prev.notes.map((note) =>
          note.id === editingNote
            ? {
              ...note,
              title: noteTitle.trim(),
              content: noteContent.trim(),
            }
            : note
        ),
      }));
    } else {
      setData((prev) => ({
        ...prev,
        notes: [
          {
            id: newId(),
            title: noteTitle.trim(),
            content: noteContent.trim(),
            date: new Date().toLocaleDateString("en-IN"),
          },
          ...prev.notes,
        ],
      }));
    }

    setEditingNote(null);
    setNoteTitle("");
    setNoteContent("");
  }

  function editNote(note) {
    setEditingNote(note.id);
    setNoteTitle(note.title);
    setNoteContent(note.content);
  }

  function deleteNote(id) {
    if (!window.confirm("Delete this travel note?")) return;

    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter(
        (note) => note.id !== id
      ),
    }));

    if (editingNote === id) {
      setEditingNote(null);
      setNoteTitle("");
      setNoteContent("");
    }
  }

  // =============================================
  // OPEN DESTINATION NOTES
  // =============================================

  function openDestinationNotes(booking) {
    setWeatherBooking(null);
    setNotesBooking(booking);

    const existingNote = data.notes.find(
      (note) => note.bookingId === booking.id
    );

    setPlaceNoteContent(existingNote?.content || "");
    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  // =============================================
  // SAVE DESTINATION NOTES
  // =============================================

  function saveDestinationNotes() {
    if (!notesBooking) return;

    setData((prev) => {
      const existingNote = prev.notes.find(
        (note) => note.bookingId === notesBooking.id
      );

      const destinationNote = {
        id: existingNote?.id || newId(),
        bookingId: notesBooking.id,
        title: `${getBookingPlaceName(notesBooking)} Travel Notes`,
        content: placeNoteContent.trim(),
        date: new Date().toLocaleDateString("en-IN"),
      };

      return {
        ...prev,
        notes: [
          ...prev.notes.filter(
            (note) => note.bookingId !== notesBooking.id
          ),
          destinationNote,
        ],
      };
    });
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

                <div>
                  <p className="text-sm font-semibold text-emerald-200">
                    CURRENT DESTINATION WEATHER
                  </p>

                  <h2 className="mt-2 text-3xl font-black">
                    🌤️ Weather Information
                  </h2>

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
                  className="rounded-xl border border-white/30 px-4 py-2 text-sm font-bold hover:bg-white/10"
                >
                  Close ✕
                </button>

              </div>
            </div>

            <div className="p-6">

              {weatherLoading && (
                <div className="py-12 text-center">

                  <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-700" />

                  <p className="mt-4 font-semibold text-slate-600">
                    Loading weather for your destinations...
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

                <div className="grid gap-5 md:grid-cols-2">

                  {weatherResults.map((item, index) => (

                    <div
                      key={`${item.name}-${index}`}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FAF5EB]"
                    >

                      <div className="bg-emerald-50 p-5">

                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                          DESTINATION {index + 1}
                        </p>

                        <h3 className="mt-2 text-xl font-black text-[#153d32]">
                          📍 {item.name}
                        </h3>

                        {item.success && (
                          <p className="mt-1 text-sm text-slate-500">
                            {item.locationName}
                            {item.country ? `, ${item.country}` : ""}
                          </p>
                        )}

                      </div>

                      <div className="p-5">

                        {item.success ? (

                          <>
                            <div className="flex items-center gap-4">

                              <span className="text-6xl">
                                {getWeatherIcon(
                                  item.current.weather_code
                                )}
                              </span>

                              <div>
                                <p className="text-5xl font-black text-[#153d32]">
                                  {Math.round(
                                    item.current.temperature_2m
                                  )}°C
                                </p>

                                <p className="mt-1 font-semibold text-emerald-800">
                                  {getWeatherDescription(
                                    item.current.weather_code
                                  )}
                                </p>
                              </div>

                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">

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
    <div className="rounded-2xl border border-slate-200 bg-[#FAF5EB] p-4">
      <span className="text-2xl">{icon}</span>

      <p className="mt-3 text-xs font-semibold text-slate-500">
        {label}
      </p>

      <p className="mt-1 text-lg font-black text-[#153d32]">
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

  const routeLegs = bookedSlugs.map((slug, index) => {

    return {
      legNumber: index + 1,
      toSlug: slug,
      toName: slug
        .replace(/-/g, " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase()),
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

  const totalExpenses = expenses.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  function addActivity(e) {
    e.preventDefault();

    if (!activity.trim()) return;

    setItinerary((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: activity.trim(),
        date: activityDate,
      },
    ]);

    setActivity("");
    setActivityDate("");
  }

  function addDestinationExpense(e) {
    e.preventDefault();

    const amount = Number(expenseAmount);

    if (!expenseName.trim() || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setExpenses((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: expenseName.trim(),
        amount,
      },
    ]);

    setExpenseName("");
    setExpenseAmount("");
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

          <p className="mt-5 max-w-2xl leading-7 text-white/90">
            Your personal travel guide for {destination}.
            Explore important information, prepare your trip
            and save your destination-specific notes.
          </p>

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
              description={`Starting from ${routeOrigin.name} to ${destination}.`}
            />
            {routeLegs.length > 0 ? (
              <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-[#153d32]">
                      🗺️ Your Route
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Starting Point: {routeOrigin.name}
                    </p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/${encodeURIComponent(routeOrigin.name)}/${bookedSlugs.map(encodeURIComponent).join("/")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl bg-[#153d32] px-5 py-3 text-sm font-bold text-white"
                  >
                    Open Google Maps ↗
                  </a>
                </div>
                <TripRouteMap
                  tripPlan={notesTripPlan}
                  selectedMode={booking.modeId || "roadways"}
                />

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

            <SectionHeading
              eyebrow="YOUR SELECTED PLACE"
              title={`Explore ${destination}`}
              description={`Everything you need to organise your visit to ${destination}.`}
            />

            <div className="mt-8 grid gap-5 md:grid-cols-3">

              <StatCard
                icon="📍"
                title="Destination"
                value={destination}
                subtitle="Your selected place"
              />

              <StatCard
                icon="📅"
                title="Travel Date"
                value={booking.travelDate || "Not selected"}
                subtitle="Your booked travel date"
              />

              <StatCard
                icon="👥"
                title="Travellers"
                value={booking.travelers ?? "N/A"}
                subtitle="Number of travellers"
              />

            </div>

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
                    onClick={() =>
                      setItinerary((prev) =>
                        prev.filter((entry) => entry.id !== item.id)
                      )
                    }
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
                      onClick={() =>
                        setExpenses((prev) =>
                          prev.filter((entry) => entry.id !== item.id)
                        )
                      }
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