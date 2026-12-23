"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAllBookings } from "../../utils/bookings";
import { getUserHotelBookings } from "../../utils/hotelBookings";
import { useRouter } from "next/navigation";
import ProtectedRoute from "../../components/ProtectedRoute";
import PasswordInput from "../../components/PasswordInput";
import { useAuth } from "../../context/AuthContext";
import destinations from "../../data/destinations";
import { ORIGIN_CITIES } from "../../data/tripPlannerData";
import MyReviews from "../../components/MyReviews";
import { triggerGoogleTranslate } from "../../components/GoogleTranslate";

const LANDMARK_BANNERS = [
  { id: "default", label: "Forest Classic", src: "" },
  { id: "lonavala", label: "Lonavala", src: "/images/lonavala.png" },
  { id: "ajanta", label: "Ajanta Caves", src: "/images/ajanta caves.png" },
  {
    id: "gateway",
    label: "Gateway of India",
    src: "/images/Gateway of India.jpg",
  },
  { id: "ellora", label: "Ellora Caves", src: "/images/Ellora Caves.png" },
  {
    id: "mahabaleshwar",
    label: "Mahabaleshwar",
    src: "/images/Mahabaleshwar.png",
  },
  { id: "raigad", label: "Raigad Fort", src: "/images/Raigad Fort.png" },
];

const TRANSPORT_OPTIONS = [
  { id: "roadways", label: "Roadways" },
  { id: "railways", label: "Railways" },
  { id: "airways", label: "Airways" },
];

const LANGUAGE_LABELS = {
  en: "English",
  hi: "हिन्दी",
  mr: "मराठी",
};

function buildReopenUrl(trip, hash) {
  if (!trip.destinationSlugs?.length) return "/plan-my-trip";
  const params = new URLSearchParams({
    destinations: trip.destinationSlugs.join(","),
    origin: trip.originId || "mumbai",
    days: String(trip.days || trip.destinationSlugs.length),
    travelers: String(trip.travelers || 2),
    roundTrip: trip.roundTrip === false ? "0" : "1",
    mode: trip.modeId || "roadways",
    autoGenerate: "1",
  });
  return `/plan-my-trip?${params.toString()}#${hash}`;
}

function ProfileContent() {
  const {
    user,
    logout,
    updateProfile,
    toggleBookmark,
    changePassword,
    deleteAccount,
  } = useAuth();
  const router = useRouter();

  const [editing, setEditing] = useState(false);
  const [tripTab, setTripTab] = useState("upcoming");
  const [bookings, setBookings] = useState([]);
  const [hotelBookings, setHotelBookings] = useState([]);
  const [prevVizitorzPath, setPrevVizitorzPath] = useState("/");

  // Edit profile form state
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("/images/avatar.gif");
  const [avatarFile, setAvatarFile] = useState(null);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [banner, setBanner] = useState("");
  const [homeCity, setHomeCity] = useState("mumbai");
  const [preferredTransport, setPreferredTransport] = useState("roadways");
  const [phone, setPhone] = useState("");
  const [language, setLanguage] = useState("en");
  const [uploadError, setUploadError] = useState("");

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  // Delete account state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    const savedPrev = sessionStorage.getItem("vizitorz_prev_path");
    if (
      savedPrev &&
      savedPrev.startsWith("/") &&
      !savedPrev.startsWith("//") &&
      !savedPrev.startsWith("/profile")
    ) {
      setPrevVizitorzPath(savedPrev);
    }
  }, []);

  // Load profile information.
  useEffect(() => {
    if (!user) return;

    setName(user.name || "");
    setBio(user.bio || "");
    setAvatar(user.avatar || "/images/avatar.gif");
    setBanner(user.banner || "");
    setHomeCity(user.homeCity || "mumbai");
    setPreferredTransport(user.preferredTransport || "roadways");
    setPhone(user.phone || "");
    setLanguage(user.language || "en");
  }, [user]);

  // Load bookings from MySQL.
  useEffect(() => {
    let active = true;

    async function loadBookings() {
      if (!user?.id) {
        setBookings([]);
        return;
      }

      try {
        const [allBookings, allHotels] = await Promise.all([
          getAllBookings(),
          getUserHotelBookings().catch(() => []),
        ]);

        if (active) {
          setBookings(allBookings);
          setHotelBookings(allHotels);
        }
      } catch (error) {
        console.error("Failed to load profile bookings:", error);

        if (active) {
          setBookings([]);
        }
      }
    }

    loadBookings();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const today = new Date().toISOString().split("T")[0];

  const {
    upcomingTrips,
    pastTrips,
    placesVisitedCount,
    districtsCoveredCount,
  } = useMemo(() => {
    const upcoming = [];
    const past = [];
    const visitedSlugs = new Set();

    bookings.forEach((trip) => {
      if (trip.status === "cancelled") return;
      if (trip.travelDate && trip.travelDate < today) {
        past.push(trip);
        (trip.destinationSlugs || []).forEach((s) => visitedSlugs.add(s));
      } else {
        upcoming.push(trip);
      }
    });

    const districts = new Set();
    visitedSlugs.forEach((slug) => {
      const dest = destinations.find((d) => d.slug === slug);
      if (dest?.district) districts.add(dest.district);
    });

    return {
      upcomingTrips: upcoming,
      pastTrips: past,
      placesVisitedCount: visitedSlugs.size,
      districtsCoveredCount: districts.size,
    };
  }, [bookings, today]);

  const bookmarkedDestinations = useMemo(
    () =>
      (user?.bookmarks || [])
        .map((slug) => destinations.find((d) => d.slug === slug))
        .filter(Boolean),
    [user?.bookmarks],
  );

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 1.5 * 1024 * 1024) {
      setUploadError("Please choose an image under 1.5 MB.");
      e.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    setUploadError("");
    setAvatarFile(file);

    const previewUrl = URL.createObjectURL(file);
    setAvatar(previewUrl);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (profileSaving) return;

    setProfileSaving(true);
    setProfileError("");

    const prevLang = user.language || "en";

    try {
      const result = await updateProfile({
        name,
        bio,
        avatar,
        avatarFile,
        banner,
        homeCity,
        preferredTransport,
        phone,
        language,
      });

      if (!result.ok) {
        setProfileError(result.error || "Unable to update profile.");
        return;
      }

      if (language !== prevLang) {
        triggerGoogleTranslate(language);
      }

      setAvatarFile(null);
      setEditing(false);
    } catch (error) {
      setProfileError(error.message || "Something went wrong.");
    } finally {
      setProfileSaving(false);
    }
  };


 const handlePasswordSubmit = async (e) => {
  e.preventDefault();

  if (newPassword !== confirmPassword) {
    setPasswordMsg({
      type: "error",
      text: "New passwords do not match.",
    });
    return;
  }

  const res = await changePassword({ currentPassword, newPassword });

  if (!res.ok) {
    setPasswordMsg({
      type: "error",
      text: res.error,
    });
    return;
  }

  setPasswordMsg({
    type: "success",
    text: "Password updated successfully.",
  });

  setCurrentPassword("");
  setNewPassword("");
  setConfirmPassword("");
};

  const handleDeleteAccount = async (e) => {
  e.preventDefault();

  setDeleteError("");

  const res = await deleteAccount(deletePassword);

  if (!res.ok) {
    setDeleteError(res.error);
    return;
  }

  router.replace("/register");
  router.refresh();
};

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const homeCityName =
    ORIGIN_CITIES.find((c) => c.id === (user.homeCity || "mumbai"))?.name ||
    "Mumbai";
  const displayedTrips = tripTab === "upcoming" ? upcomingTrips : pastTrips;

  return (
    <main className="min-h-[calc(100svh-80px)] bg-cream px-5 py-10 sm:px-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Feature 7: Vizitorz-only Back Button */}
        <div>
          <button
            type="button"
            onClick={() => router.push(prevVizitorzPath)}
            className="inline-flex items-center gap-2 rounded-full border border-forest/20 bg-white px-4 py-2 text-sm font-semibold text-forest shadow-sm transition hover:bg-forest hover:text-white"
          >
            ← Back to Previous Page
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-forest/15 bg-white shadow-sm">
          {/* Feature 4: Avatar + Landmark Banner Header */}
          <div
            className="relative bg-forest bg-cover bg-center px-8 py-10 text-white"
            style={
              user.banner
                ? { backgroundImage: `url("${encodeURI(user.banner)}")` }
                : undefined
            }
          >
            {user.banner && (
              <div className="absolute inset-0 bg-gradient-to-r from-forest/90 via-forest/75 to-forest/55" />
            )}

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-5">
                <img
                  src={user.avatar || "/images/avatar.gif"}
                  alt={user.name}
                  className={`h-20 w-20 rounded-full border-2 border-leaf bg-forest p-1.5 ${!user.avatar || user.avatar === "/images/avatar.gif"
                    ? "object-contain"
                    : "object-cover"
                    }`}
                />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-leaf">
                    Traveller Profile
                  </p>
                  <h1 className="mt-1 font-display text-3xl font-semibold">
                    {user.name}
                  </h1>
                  <p className="text-sm text-white/80">{user.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="rounded-full border border-white/40 bg-forest/40 px-5 py-2 text-sm font-semibold text-white backdrop-blur transition hover:bg-white hover:text-forest"
              >
                Log out
              </button>
            </div>
          </div>

          <div className="p-8">
            {editing ? (
              <div className="space-y-8">
                {/* Main Profile + Preferences + Avatar/Banner Form */}
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <h2 className="font-display text-2xl font-semibold text-forest">
                    Edit Profile & Travel Preferences
                  </h2>

                  {/* Photo Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-forest">
                      Profile Photo
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-4">
                      <img
                        src={avatar}
                        alt="Avatar preview"
                        className="h-16 w-16 rounded-full border border-forest/20 object-cover"
                      />
                      <label className="cursor-pointer rounded-full border border-forest/25 bg-cream px-4 py-2 text-xs font-semibold text-forest hover:bg-forest/10">
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setAvatar("/images/avatar.gif");
                          setAvatarFile(null);
                          setUploadError("");
                        }}
                        className="text-xs font-semibold text-forest/70 underline hover:text-forest"
                      >
                        Reset Default
                      </button>
                    </div>
                    {uploadError && (
                      <p className="mt-1 text-xs text-red-600">{uploadError}</p>
                    )}
                  </div>

                  {/* Selectable Maharashtra Landmark Banners */}
                  <div>
                    <label className="block text-sm font-semibold text-forest">
                      Profile Banner (Maharashtra Landmarks)
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {LANDMARK_BANNERS.map((item) => {
                        const selected = banner === item.src;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setBanner(item.src)}
                            className={`overflow-hidden rounded-xl border text-left transition ${selected
                              ? "border-forest ring-2 ring-forest"
                              : "border-forest/20 hover:border-forest/50"
                              }`}
                          >
                            {item.src ? (
                              <img
                                src={encodeURI(item.src)}
                                alt={item.label}
                                className="h-14 w-full object-cover"
                              />
                            ) : (
                              <div className="h-14 w-full bg-forest" />
                            )}
                            <p className="truncate px-2 py-1 text-xs font-semibold text-forest">
                              {item.label}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Name & Bio */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="edit-name"
                        className="block text-sm font-semibold text-forest"
                      >
                        Full Name
                      </label>
                      <input
                        id="edit-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="edit-phone"
                        className="block text-sm font-semibold text-forest"
                      >
                        Contact Phone
                      </label>
                      <input
                        id="edit-phone"
                        type="tel"
                        placeholder="+91 98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-4 text-forest outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="edit-bio"
                      className="block text-sm font-semibold text-forest"
                    >
                      Bio
                    </label>
                    <textarea
                      id="edit-bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-forest/20 bg-cream/40 p-4 text-forest outline-none focus:border-forest"
                    />
                  </div>

                  {/* Feature 5: Travel & UI Preferences */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor="edit-city"
                        className="block text-sm font-semibold text-forest"
                      >
                        Home City
                      </label>
                      <select
                        id="edit-city"
                        value={homeCity}
                        onChange={(e) => setHomeCity(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-3 text-sm text-forest outline-none focus:border-forest"
                      >
                        {ORIGIN_CITIES.map((city) => (
                          <option key={city.id} value={city.id}>
                            {city.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="edit-transport"
                        className="block text-sm font-semibold text-forest"
                      >
                        Preferred Transport
                      </label>
                      <select
                        id="edit-transport"
                        value={preferredTransport}
                        onChange={(e) => setPreferredTransport(e.target.value)}
                        className="mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-3 text-sm text-forest outline-none focus:border-forest"
                      >
                        {TRANSPORT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="edit-language"
                        className="block text-sm font-semibold text-forest"
                      >
                        Default UI Language
                      </label>
                      <select
                        id="edit-language"
                        translate="no"
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="notranslate mt-1.5 h-11 w-full rounded-xl border border-forest/20 bg-cream/40 px-3 text-sm text-forest outline-none focus:border-forest"
                      >
                        <option value="en">English</option>
                        <option value="hi">हिन्दी</option>
                        <option value="mr">मराठी</option>
                      </select>
                    </div>
                  </div>

                  {profileError && (
                    <p className="text-sm font-medium text-red-600">
                      {profileError}
                    </p>
                  )}

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {profileSaving ? "Saving..." : "Save changes"}
                    </button>

                    <button
                      type="button"
                      disabled={profileSaving}
                      onClick={() => {
                        setEditing(false);
                        setProfileError("");
                        setAvatarFile(null);
                        setAvatar(user.avatar || "/images/avatar.gif");
                      }}
                      className="rounded-full border border-forest/20 px-6 py-2.5 text-sm font-semibold text-forest hover:bg-cream"
                    >
                      Cancel
                    </button>
                  </div>
                </form>

                {/* Feature 6A: Change Password */}
                <form
                  onSubmit={handlePasswordSubmit}
                  className="space-y-4 border-t border-forest/15 pt-6"
                >
                  <h3 className="font-display text-xl font-semibold text-forest">
                    Change Password
                  </h3>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <PasswordInput
                      id="current-password"
                      label="Current Password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <PasswordInput
                      id="new-password"
                      label="New Password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                    <PasswordInput
                      id="confirm-password"
                      label="Confirm New Password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                  {passwordMsg.text && (
                    <p
                      className={`text-sm font-medium ${passwordMsg.type === "error"
                        ? "text-red-600"
                        : "text-emerald-700"
                        }`}
                    >
                      {passwordMsg.text}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="rounded-full border border-forest px-5 py-2 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                  >
                    Update Password
                  </button>
                </form>

                {/* Feature 6B: Delete Account */}
                <div className="rounded-2xl border border-red-200 bg-red-50/70 p-5">
                  <h3 className="font-display text-lg font-semibold text-red-800">
                    Delete Account
                  </h3>
                  <p className="mt-1 text-xs text-red-700/85">
                    Permanently deletes your Vizitorz account and all associated data from our database.
                  </p>

                  {!showDeleteConfirm ? (
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(true)}
                      className="mt-4 rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                    >
                      Delete My Account
                    </button>
                  ) : (
                    <form
                      onSubmit={handleDeleteAccount}
                      className="mt-4 space-y-3"
                    >
                      <PasswordInput
                        id="delete-confirm-password"
                        label="Enter your password to confirm deletion"
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                      />
                      {deleteError && (
                        <p className="text-xs font-semibold text-red-600">
                          {deleteError}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="rounded-full bg-red-600 px-5 py-2 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Yes, Permanently Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDeleteConfirm(false);
                            setDeletePassword("");
                            setDeleteError("");
                          }}
                          className="rounded-full border border-forest/20 bg-white px-4 py-2 text-xs font-semibold text-forest"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {/* About */}
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-forest/60">
                    About
                  </h2>
                  <p className="mt-2 text-forest/85">{user.bio}</p>
                </div>

                {/* Feature 3: Live Counters alongside Member Since */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl bg-cream/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-forest/60">
                      Member Since
                    </p>
                    <p className="mt-1 font-semibold text-forest">
                      {user.joinedAt}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-forest/60">
                      Trips Planned
                    </p>
                    <p className="mt-1 text-xl font-bold text-forest">
                      {bookings.length}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-forest/60">
                      Places Visited
                    </p>
                    <p className="mt-1 text-xl font-bold text-forest">
                      {placesVisitedCount}
                    </p>
                  </div>
                  <div className="rounded-xl bg-cream/70 p-4">
                    <p className="text-xs uppercase tracking-wider text-forest/60">
                      Districts Covered
                    </p>
                    <p className="mt-1 text-xl font-bold text-forest">
                      {districtsCoveredCount}
                      <span className="text-sm font-medium text-forest/60">
                        /36
                      </span>
                    </p>
                  </div>
                </div>

                {/* Feature 5: Saved Travel Preferences Summary */}
                <div className="rounded-2xl border border-forest/10 bg-cream/40 p-5">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-forest/60">
                    Trip Planner Defaults
                  </h2>
                  <div className="mt-3 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-xs text-forest/60">Home City</p>
                      <p className="font-semibold text-forest">
                        {homeCityName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-forest/60">Preferred Mode</p>
                      <p className="font-semibold capitalize text-forest">
                        {user.preferredTransport || "roadways"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-forest/60">Contact Phone</p>
                      <p className="font-semibold text-forest">
                        {user.phone || "Not set"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-forest/60">UI Language</p>
                      <p className="font-semibold text-forest">
                        {LANGUAGE_LABELS[user.language || "en"]}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setEditing(true)}
                    className="rounded-full bg-leaf px-6 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                  >
                    Edit Profile
                  </button>
                  <Link
                    href="/plan-my-trip"
                    className="rounded-full bg-forest px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-forest/90"
                  >
                    Plan a New Trip →
                  </Link>
                  <Link
                    href="/destinations"
                    className="rounded-full border border-forest/20 px-6 py-2.5 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white"
                  >
                    Explore Destinations
                  </Link>
                </div>

                {/* Feature 1: Upcoming & Past Trips with Quick Links */}
                <section className="border-t border-forest/15 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold text-forest">
                      Your Trips
                    </h2>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setTripTab("upcoming")}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${tripTab === "upcoming"
                          ? "bg-forest text-white"
                          : "bg-cream text-forest hover:bg-forest/10"
                          }`}
                      >
                        Upcoming ({upcomingTrips.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setTripTab("past")}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${tripTab === "past"
                          ? "bg-forest text-white"
                          : "bg-cream text-forest hover:bg-forest/10"
                          }`}
                      >
                        Past ({pastTrips.length})
                      </button>
                    </div>
                  </div>

                  {displayedTrips.length === 0 ? (
                    <p className="mt-4 rounded-xl bg-cream/60 p-5 text-sm text-forest/70">
                      No {tripTab} trips yet. Create one in{" "}
                      <Link
                        href="/plan-my-trip"
                        className="font-semibold text-forest underline"
                      >
                        Plan my trip
                      </Link>
                      .
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {displayedTrips.map((trip) => (
                        <div
                          key={trip.id}
                          className="rounded-xl border border-forest/15 bg-cream/50 p-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-forest/60">
                                {trip.id} · {trip.travelDate}
                              </span>
                              <h3 className="font-display text-lg font-semibold text-forest">
                                {trip.from} → {trip.to}
                              </h3>
                              <p className="text-xs text-forest/75">
                                {trip.mode} ({trip.tier}) · {trip.travelers}{" "}
                                traveler(s) · ₹
                                {trip.amountPaid?.toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-2">
                            <Link
                              href={buildReopenUrl(trip, "route-map")}
                              className="rounded-full border border-forest/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
                            >
                              Route Map
                            </Link>
                            <Link
                              href={buildReopenUrl(trip, "route-schedule")}
                              className="rounded-full border border-forest/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
                            >
                              Schedule
                            </Link>
                            <Link
                              href={buildReopenUrl(trip, "cost-breakdown")}
                              className="rounded-full border border-forest/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest transition hover:bg-forest hover:text-white"
                            >
                              Cost Breakdown
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Hotel Bookings with Post-Booking Details Link */}
                {hotelBookings.length > 0 && (
                  <section className="border-t border-forest/15 pt-6">
                    <h2 className="font-display text-2xl font-semibold text-forest">
                      Your Hotel Bookings ({hotelBookings.length})
                    </h2>
                    <div className="mt-4 space-y-3">
                      {hotelBookings.map((hb) => (
                        <div key={hb.bookingReference} className="rounded-xl border border-forest/15 bg-cream/50 p-4">
                          <span className="text-xs font-bold text-forest/60">
                            {hb.bookingReference} · {hb.checkIn} → {hb.checkOut}
                          </span>
                          <h3 className="font-display text-lg font-semibold text-forest">
                            {hb.hotelName} ({hb.destinationName})
                          </h3>
                          <p className="text-xs text-forest/75">
                            {hb.distanceKm} km from viewpoint · {hb.roomType} · ₹{hb.totalAmount?.toLocaleString("en-IN")}
                          </p>
                          <Link
                            href={`/hotel-bookings/${hb.bookingReference}`}
                            className="mt-3 inline-block rounded-full bg-forest px-4 py-1.5 text-xs font-semibold text-white hover:bg-forest/90"
                          >
                            View Hotel, Map & Nearby Dining →
                          </Link>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Feature 2: Bookmarked Places -> 1-Click Multi-Stop Trip */}
                <section className="border-t border-forest/15 pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-semibold text-forest">
                        Bookmarked Places ({bookmarkedDestinations.length})
                      </h2>
                      <p className="text-xs text-forest/70">
                        Bookmark destinations on the Destinations page to build
                        a trip here.
                      </p>
                    </div>
                    {bookmarkedDestinations.length > 0 && (
                      <Link
                        href={`/plan-my-trip?destinations=${bookmarkedDestinations
                          .map((d) => d.slug)
                          .join(",")}`}
                        className="rounded-full bg-leaf px-5 py-2 text-xs font-semibold text-forest shadow-sm transition hover:bg-forest hover:text-white"
                      >
                        Convert to {bookmarkedDestinations.length}-Stop Trip →
                      </Link>
                    )}
                  </div>

                  {bookmarkedDestinations.length === 0 ? (
                    <p className="mt-4 rounded-xl bg-cream/60 p-5 text-sm text-forest/70">
                      No places bookmarked yet. Visit{" "}
                      <Link
                        href="/destinations"
                        className="font-semibold text-forest underline"
                      >
                        Destinations
                      </Link>{" "}
                      and tap the bookmark icon on places you want to visit.
                    </p>
                  ) : (
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {bookmarkedDestinations.map((place) => (
                        <div
                          key={place.slug}
                          className="flex items-center gap-3 rounded-xl border border-forest/15 bg-cream/40 p-3"
                        >
                          <img
                            src={`/images/${encodeURIComponent(place.image)}`}
                            alt={place.name}
                            className="h-14 w-14 shrink-0 rounded-lg object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-forest">
                              {place.name}
                            </p>
                            <p className="text-xs text-forest/65">
                              {place.district || place.category}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void toggleBookmark(place.slug)}
                            aria-label={`Remove ${place.name}`}
                            className="rounded-full px-2 py-1 text-xs font-semibold text-forest/60 hover:bg-red-50 hover:text-red-600"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* My Reviews */}
                <MyReviews userEmail={user.email} />
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfileContent />
    </ProtectedRoute>
  );
}
