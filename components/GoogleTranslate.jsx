"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useAuth } from "../context/AuthContext";

const SUPPORTED_LANGS = new Set(["en", "hi", "mr"]);

function setGoogTransCookie(lang) {
  if (typeof document === "undefined") return;
  const host = window.location.hostname;
  const isLocal = host === "localhost" || host === "127.0.0.1";

  // Clear existing host-only and domain cookies to prevent conflicting googtrans values
  document.cookie = "googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
  if (!isLocal) {
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${host}`;
    document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${host}`;
  }

  if (lang && lang !== "en") {
    const val = `/en/${lang}`;
    document.cookie = `googtrans=${val}; path=/`;
    if (!isLocal) {
      document.cookie = `googtrans=${val}; path=/; domain=.${host}`;
    }
  }
}

export function triggerGoogleTranslate(
  nextLang,
  { reloadOnFallback = true } = {}
) {
  if (typeof window === "undefined") return;
  const targetLang = SUPPORTED_LANGS.has(nextLang) ? nextLang : "en";
  setGoogTransCookie(targetLang);

  // Cleanly reset to English and restore original React DOM text nodes
  if (targetLang === "en") {
    const combo = document.querySelector(".goog-te-combo");
    if (combo && combo.value !== "") {
      combo.value = "";
      combo.dispatchEvent(new Event("change", { bubbles: true }));
    }
    if (reloadOnFallback) {
      window.location.reload();
    }
    return;
  }

  // Poll until .goog-te-combo and the target language option ("mr"/"hi") are ready
  let attempts = 0;
  const maxAttempts = 15;

  const tryTranslate = () => {
    const combo = document.querySelector(".goog-te-combo");
    const hasOption =
      combo && Array.from(combo.options).some((opt) => opt.value === targetLang);

    if (combo && hasOption) {
      if (combo.value === targetLang) {
        // Force re-translation on route changes if combo already holds targetLang
        combo.value = "";
        combo.dispatchEvent(new Event("change", { bubbles: true }));
        setTimeout(() => {
          combo.value = targetLang;
          combo.dispatchEvent(new Event("change", { bubbles: true }));
        }, 50);
      } else {
        combo.value = targetLang;
        combo.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }

    attempts += 1;
    if (attempts < maxAttempts) {
      setTimeout(tryTranslate, 150);
    } else if (reloadOnFallback) {
      // Fallback reload applies the googtrans=/en/<lang> cookie on load
      window.location.reload();
    }
  };

  tryTranslate();
}

export default function GoogleTranslate() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const { user } = useAuth();

  const initWidget = () => {
    if (typeof window === "undefined") return;
    if (!window.google?.translate?.TranslateElement) return;
    const container = document.getElementById("google_translate_element");
    // Guard against duplicate widget creation in React Strict Mode
    if (!container || container.childElementCount > 0) return;

    new window.google.translate.TranslateElement(
      {
        pageLanguage: "en",
        includedLanguages: "en,hi,mr",
        autoDisplay: false,
      },
      "google_translate_element"
    );
  };

  useEffect(() => {
    window.googleTranslateElementInit = initWidget;
    initWidget();
  }, []);

  // Re-apply active translation when navigating between Next.js App Router pages
 // Re-apply active translation when navigating between pages
useEffect(() => {
  if (isFirstRender.current) {
    isFirstRender.current = false;
    return;
  }

  const saved = user
    ? user.language || "en"
    : localStorage.getItem("vizitorz_lang") || "en";

  if (saved !== "en") {
    const timer = setTimeout(() => {
      triggerGoogleTranslate(saved, {
        reloadOnFallback: false,
      });
    }, 300);

    return () => clearTimeout(timer);
  }
}, [pathname, user?.id, user?.language]);

  return (
    <>
      {/* Visually hidden instead of display:none so Google Translate populates .goog-te-combo */}
      <div
        id="google_translate_element"
        className="notranslate"
        translate="no"
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 0,
          height: 0,
          overflow: "hidden",
          opacity: 0,
          pointerEvents: "none",
        }}
      />
      <Script
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="afterInteractive"
        onReady={initWidget}
      />
    </>
  );
}