"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { triggerGoogleTranslate } from "./GoogleTranslate"; // Centralized translation helper

const navLabels = {
  en: {
    destinations: "Destinations",
    experiences: "Experiences",
    ourStory: "Our Story",
    travelNotes: "Travel Notes",
    planTrip: "Plan my trip",
    searchPlaceholder: "Search destinations...",
  },
  hi: {
    destinations: "गंतव्य",
    experiences: "अनुभव",
    ourStory: "हमारी कहानी",
    travelNotes: "यात्रा नोट्स",
    planTrip: "यात्रा की योजना",
    searchPlaceholder: "गंतव्य खोजें...",
  },
  mr: {
    destinations: "ठिकाणे",
    experiences: "अनुभव",
    ourStory: "आमची गोष्ट",
    travelNotes: "प्रवास नोंदी",
    planTrip: "प्रवासाचे नियोजन",
    searchPlaceholder: "ठिकाणे शोधा...",
  },
};

export default function Navbar() {
  const { user, updateProfile } = useAuth();
  const pathname = usePathname();
  const isDestinationsPage = pathname === "/destinations";
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const saved = user?.language || localStorage.getItem("vizitorz_lang") || "en";
    setLang(saved);
  }, [user?.language]);

  const t = navLabels[lang] || navLabels.en;
  const navigation = [
    { label: t.destinations, href: "/destinations" },
    { label: t.experiences, href: "/experiences" },
    { label: t.ourStory, href: "/#our-story" },
    { label: t.travelNotes, href: "/#travel-notes" },
  ];

  const applyPageLanguage = (nextLang) => {
    setLang(nextLang);
    localStorage.setItem("vizitorz_lang", nextLang);
    if (user) updateProfile({ language: nextLang });

    // Cleanly set googtrans cookie and dispatch bubbling change event with retry/fallback
    triggerGoogleTranslate(nextLang);
  };

  return (
    <header
      translate="no" // Prevent Google Translate from double-translating navLabels and crashing React
      className={`notranslate ${
        isDestinationsPage
          ? "absolute top-0 left-0 z-50 w-full bg-transparent"
          : "relative bg-forest"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3 lg:px-10"
      >
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2 text-3xl font-extrabold tracking-wide no-underline drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] ${
            isDestinationsPage ? "text-white" : "text-white"
          }`}
        >
          <img
            src="/images/logo1.gif"
            alt=""
            width="48"
            height="48"
            className="h-12 w-12 rounded-full object-cover"
          />
          Vizitorz
        </Link>

        <div className="order-3 flex w-full items-center justify-center gap-5 text-sm md:order-2 md:w-auto lg:gap-7 lg:text-base">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap font-bold drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] transition ${
                isDestinationsPage
                  ? "text-white hover:text-yellow-300"
                  : "text-white/85 hover:text-leaf"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/plan-my-trip"
            className="hidden whitespace-nowrap rounded-full bg-leaf px-4 py-2 font-semibold text-forest transition hover:bg-white sm:inline-flex"
          >
            {t.planTrip}
          </Link>
        </div>

        <div className="order-2 flex items-center gap-3 md:order-3">
          <form
            action="/destinations"
            role="search"
            className="relative hidden sm:block"
          >
            <label htmlFor="destination-search" className="sr-only">
              Search destinations
            </label>
            <input
              id="destination-search"
              name="q"
              type="search"
              placeholder={t.searchPlaceholder}
              className="h-10 w-44 rounded-full border border-white/35 bg-white/10 py-2 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/65 focus:border-leaf lg:w-52"
            />
            <svg
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/80"
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="16" y1="16" x2="21" y2="21" />
            </svg>
          </form>

          <label htmlFor="language" className="sr-only">
            Language
          </label>
          <select
            id="language"
            value={lang}
            onChange={(e) => applyPageLanguage(e.target.value)}
            className="hidden h-10 rounded-full border border-white/35 bg-forest px-3 text-sm text-white outline-none focus:border-leaf md:block"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mr">मराठी</option>
          </select>

          <Link
            href={user ? "/profile" : "/login"}
            title={user ? `${user.name}'s Profile` : "Log in"}
            className="relative shrink-0 rounded-full transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-leaf"
          >
            <img
              src={user?.avatar || "/images/avatar.gif"}
              alt={user ? `${user.name} profile` : "Log in"}
              width="40"
              height="40"
              className="h-10 w-10 rounded-full border border-white/40 bg-forest object-cover p-1"
            />
            {user && (
              <span
                aria-label="Logged in"
                className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-forest bg-leaf"
              />
            )}
          </Link>
        </div>
      </nav>
    </header>
  );
}