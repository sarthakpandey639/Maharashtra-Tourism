import "./globals.css";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import GoogleTranslate from "../components/GoogleTranslate";
import { AuthProvider } from "../context/AuthContext";
import "leaflet/dist/leaflet.css";
import RouteHistoryTracker from "../components/RouteHistoryTracker";

export const metadata = {
  title: {
    default: "Vizitorz | Discover Maharashtra",
    template: "%s | Vizitorz",
  },
  description:
    "Explore Maharashtra's diverse landscapes, rich culture, and unforgettable destinations with Vizitorz.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning> 
      <body>
        <AuthProvider>
          <GoogleTranslate />
          <RouteHistoryTracker />
          <Navbar />
          {children}
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}