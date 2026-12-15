import { Inter, Krona_One } from "next/font/google";
import "./globals.css";

// Krona One for the YEAR CREATORS header and the bottom bar chrome.
const display = Krona_One({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: "400",
});

// Site sans. Weight 600 is what font-medium resolves to.
const sans = Inter({
  variable: "--font-sans-face",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "C-LAB CREATORS", template: "%s | C-LAB CREATORS" },
  description: "C-LAB CREATORS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-Hant" className={`${display.variable} ${sans.variable} antialiased`}>
      <body className="min-h-dvh bg-paper font-sans text-ink">{children}</body>
    </html>
  );
}
