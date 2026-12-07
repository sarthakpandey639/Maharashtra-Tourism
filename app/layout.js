import "./globals.css";
import Navbar from "../components/Navbar";
import { AuthProvider } from "../context/AuthContext";
import "leaflet/dist/leaflet.css";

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
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}