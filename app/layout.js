import { Inter, Unbounded } from "next/font/google";
import "./globals.css";

// Unbounded stands in for Termina until Termina-Medium/Bold.woff2 are in public/fonts/.
const display = Unbounded({
  variable: "--font-display-face",
  subsets: ["latin"],
  weight: ["500", "700"],
});

const sans = Inter({
  variable: "--font-sans-face",
  subsets: ["latin"],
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
