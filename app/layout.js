import "./globals.css";
import Navbar from "../components/Navbar";
import { AuthProvider } from "../context/AuthContext";
import "leaflet/dist/leaflet.css";
import RouteHistoryTracker from "../components/RouteHistoryTracker";
import GoogleTranslate from "../components/GoogleTranslate";
import "leaflet/dist/leaflet.css";

export const metadata = {
  title: {
    default: "Vizitorz | Discover Maharashtra",
    template: "%s | Vizitorz",
  },
  description:
    "Explore Maharashtra's diverse landscapes, rich culture, and unforgettable destinations with Vizitorz.",

  icons: {
    icon: "/favicon.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      
      <body>
        <AuthProvider>
          <RouteHistoryTracker />
          <GoogleTranslate />
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}