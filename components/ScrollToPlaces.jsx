"use client";

import { useEffect } from "react";

export default function ScrollToPlaces({ shouldScroll }) {
  useEffect(() => {
    if (!shouldScroll) return;

    const timer = setTimeout(() => {
      document
        .getElementById("places-to-remember")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [shouldScroll]);

  return null;
}