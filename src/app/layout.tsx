import type { Metadata, Viewport } from "next";
import { Geist_Mono, Montserrat, Raleway } from "next/font/google";
import "./globals.css";

/** Body, UI, data labels — brand.kifiya.com */
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

/** Headlines, section titles, nav — brand.kifiya.com */
const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kifiya Admin",
  description: "Kifiya admin portals — brand.kifiya.com",
  // Tab / bookmark icon: served from `public/favicon.svg` at `/favicon.svg`
  icons: {
    icon: [
      {
        url: "/favicon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
    shortcut: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#02404f" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1a1f" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${montserrat.variable} ${raleway.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
