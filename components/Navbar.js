"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../context/AuthContext";
import { triggerGoogleTranslate } from "./GoogleTranslate";

const navigation = [
  { label: "Destinations", href: "/destinations" },
  { label: "Experiences", href: "/experiences" },
  { label: "Our Story", href: "/#our-story" },
  { label: "Travel Notes", href: "/travel-notes" },
];

export default function Navbar() {
  const { user, updateProfile } = useAuth();
  const pathname = usePathname();

  const [lang, setLang] = useState("en");

  const isOverlayPage = [
    "/",
    "/destinations",
    "/travel-notes",
  ].includes(pathname);

 useEffect(() => {
  const saved = user
    ? user.language || "en"
    : localStorage.getItem("vizitorz_lang") || "en";

  setLang(saved);
  document.documentElement.lang = saved;

  if (
    saved !== "en" &&
    !document.cookie.includes(`googtrans=/en/${saved}`)
  ) {
    triggerGoogleTranslate(saved, { reloadOnFallback: false });
  }
}, [user?.id, user?.language]);

const handleLanguageChange = async (e) => {
  const nextLang = e.target.value;

  setLang(nextLang);
  document.documentElement.lang = nextLang;

  if (user) {
    const result = await updateProfile({
      name: user.name,
      bio: user.bio || "",
      phone: user.phone || "",
      homeCity: user.homeCity || "mumbai",
      preferredTransport: user.preferredTransport || "roadways",
      banner: user.banner || "",
      language: nextLang,
    });

    if (!result.ok) {
      console.error("Unable to save language:", result.error);
    }
  } else {
    localStorage.setItem("vizitorz_lang", nextLang);
  }

  triggerGoogleTranslate(nextLang);
};

  return (
    <header
      className={`${
        isOverlayPage
          ? "absolute left-0 top-0 z-50 w-full border-b border-white/10 bg-black/10 backdrop-blur-[2px]"
          : "relative z-50 w-full bg-forest"
      }`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-3 lg:px-10"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-3xl font-extrabold tracking-wide text-white no-underline drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)]"
        >
          <img
            src="/images/logo1.gif"
            alt=""
            width="48"
            height="48"
            className="h-12 w-12 rounded-full object-cover"
          />
          <span translate="no" className="notranslate">
            Vizitorz
          </span>
        </Link>

        <div className="order-3 flex w-full items-center justify-center gap-5 text-sm md:order-2 md:w-auto lg:gap-7 lg:text-base">
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="whitespace-nowrap font-bold text-white drop-shadow-[0_2px_3px_rgba(0,0,0,0.9)] transition hover:text-yellow-300"
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/plan-my-trip"
            className="hidden whitespace-nowrap rounded-full bg-leaf px-5 py-2 font-semibold text-forest transition hover:bg-white sm:inline-flex"
          >
            Plan my trip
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
              placeholder="Search destinations..."
              className="h-10 w-44 rounded-full border border-white/40 bg-white/10 py-2 pl-10 pr-4 text-sm text-white outline-none placeholder:text-white/70 focus:border-leaf lg:w-52"
            />

            <svg
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/90"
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
            translate="no"
            value={lang}
            onChange={handleLanguageChange}
            className="notranslate h-10 rounded-full border border-white/35 bg-forest px-3 text-sm text-white outline-none focus:border-leaf"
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