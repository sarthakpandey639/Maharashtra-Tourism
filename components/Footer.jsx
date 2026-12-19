"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const popularDestinations = [
  { name: "Ellora Caves", slug: "ellora-caves" },
  { name: "Ajanta Caves", slug: "ajanta-caves" },
  { name: "Raigad Fort", slug: "raigad-fort" },
  { name: "Gateway of India", slug: "gateway-of-india" },
  { name: "Lonavala", slug: "lonavala" },
  { name: "Mahabaleshwar", slug: "mahabaleshwar" },
];

const categories = [
  { label: "Forts", value: "Forts" },
  { label: "Caves", value: "Caves" },
  { label: "Heritage", value: "Heritage" },
  { label: "Wildlife", value: "Wildlife" },
  { label: "Hill Stations", value: "Hill Stations" },
  { label: "Festivals", value: "Festivals" },
  { label: "Culture", value: "Culture" },
  { label: "Food", value: "Food" },
  { label: "Spiritual", value: "Spiritual" },
  { label: "Big Cities", value: "Big Cities" },
  { label: "Lakes", value: "Lakes", hi: "झीलें", mr: "तलाव" },
  { label: "Beaches", value: "Beaches" },
  { label: "Nature", value: "Nature" },
  { label: "Coastal Town", value: "Coastal Town" },
  { label: "Museums", value: "Museums" },
];

const linkStyle = {
  display: "block",
  color: "#d0d8d2",
  textDecoration: "none",
  fontSize: "14px",
  marginBottom: "12px",
};

const headingStyle = {
  color: "#f4b942",
  fontSize: "18px",
  fontWeight: "700",
  marginBottom: "20px",
};

const faqs = [
  {
    question: "What can I explore on Maharashtra Tourism?",
    answer:
      "Explore Maharashtra's historical forts, ancient caves, beaches, hill stations, waterfalls and spiritual destinations.",
  },
  {
    question: "How can I view destination details?",
    answer:
      "Click on any destination to open its dedicated information page.",
  },
  {
    question: "Can I find destinations by category?",
    answer:
      "Yes. Select a category such as Heritage, Coast or Nature to view destinations belonging to that category.",
  },
  {
    question: "Can I view destinations on a map?",
    answer:
      "Yes. Use the interactive map to explore tourist destinations across Maharashtra.",
  },
];

export default function Footer() {
  const [lang, setLang] = useState("en");
  const { user } = useAuth();

  useEffect(() => {
    const syncLang = () => {
      const current = user
        ? user.language || "en"
        : localStorage.getItem("vizitorz_lang") ||
          document.documentElement.lang ||
          "en";

      setLang(current);
    };

    syncLang();

    const observer = new MutationObserver(syncLang);

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang"],
    });

    return () => observer.disconnect();
  }, [user?.id, user?.language]);

  return (
    <footer
      style={{
        background: "#10251d",
        color: "#fff",
        padding: "45px 6% 20px",
        marginTop: "60px",
      }}
    >
      <div style={{ maxWidth: "1400px", margin: "auto" }}>

        {/* FAQ FIRST */}
        <section style={{ maxWidth: "900px", margin: "0 auto 50px" }}>
          <h2
            style={{
              textAlign: "center",
              color: "#f4b942",
              fontSize: "28px",
              marginBottom: "25px",
            }}
          >
            Frequently Asked Questions
          </h2>

          {faqs.map((faq, index) => (
            <details
              key={index}
              style={{
                background: "#1b382c",
                border: "1px solid #345443",
                borderRadius: "8px",
                padding: "16px 20px",
                marginBottom: "12px",
              }}
            >
              <summary
                style={{
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "15px",
                }}
              >
                {faq.question}
              </summary>

              <p
                style={{
                  color: "#c5d3ca",
                  fontSize: "14px",
                  lineHeight: "1.7",
                  marginTop: "12px",
                }}
              >
                {faq.answer}
              </p>
            </details>
          ))}
        </section>

        {/* FOOTER CONTENT */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "35px",
          }}
        >
          {/* ABOUT */}
          <div>
            <h2 style={{ ...headingStyle, fontSize: "24px" }}>
              Maharashtra Tourism
            </h2>

            <p
              style={{
                color: "#c5d3ca",
                fontSize: "14px",
                lineHeight: "1.8",
              }}
            >
              Discover the beauty of Maharashtra. Explore its culture,
              history, natural beauty and unforgettable destinations.
            </p>

            <Link
              href="/destinations"
              style={{
                display: "inline-block",
                marginTop: "12px",
                padding: "10px 16px",
                background: "#f4b942",
                color: "#10251d",
                borderRadius: "6px",
                textDecoration: "none",
                fontWeight: "700",
              }}
            >
              Explore Destinations →
            </Link>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3 style={headingStyle}>Quick Links</h3>

            <Link href="/" style={linkStyle}>Home</Link>
            <Link href="/destinations" style={linkStyle}>All Destinations</Link>
            <Link href="/#maharashtra-map" style={linkStyle}>Explore Map</Link>
          </div>

          {/* POPULAR DESTINATIONS */}
          <div>
            <h3 style={headingStyle}>Popular Destinations</h3>

            {popularDestinations.map((place) => (
              <Link
                key={place.slug}
                href={`/destinations/${place.slug}`}
                style={linkStyle}
              >
                {place.name} →
              </Link>
            ))}
          </div>

          {/* EXPLORE CATEGORIES */}
          <div>
            <h3 style={headingStyle}>Explore Categories</h3>
            <div className="grid grid-cols-2 gap-x-4">


              {categories.map((category) => {
                const customLabel = lang !== "en" ? category[lang] : null;
                return (
                  <Link
                    key={category.value}
                    href={`/destinations?category=${encodeURIComponent(category.value)}#destination-results`}
                    style={linkStyle}
                  >
                    {customLabel ? (
                      <span translate="no" className="notranslate">
                        {customLabel}
                      </span>
                    ) : (
                      category.label
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <h3 style={headingStyle}>
            legal
          </h3>
          <Link href="/terms-and-conditions" style={linkStyle}>
            Terms & Conditions
          </Link>
          <Link href="/privacy-policy" style={linkStyle}>
            Privacy Policy
          </Link>
        </div>

        {/* COPYRIGHT */}
        <div
          style={{
            borderTop: "1px solid #345443",
            marginTop: "35px",
            paddingTop: "20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "15px",
          }}
        >
          <p style={{ color: "#aebfb4", fontSize: "13px", margin: 0 }}>
            © {new Date().getFullYear()} Maharashtra Tourism. All rights reserved.
          </p>

          <button
            onClick={() =>
              window.scrollTo({ top: 0, behavior: "smooth" })
            }
            style={{
              background: "#f4b942",
              color: "#10251d",
              border: "none",
              borderRadius: "6px",
              padding: "10px 16px",
              fontWeight: "700",
              cursor: "pointer",
            }}
          >
            ↑ Move to Top
          </button>
        </div>
      </div>
    </footer>
  );
}