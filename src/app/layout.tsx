import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/auth/SessionProvider";
import { AuthRedirectProvider } from "@/components/auth/AuthRedirectProvider";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { SiteChrome } from "@/components/layout/SiteChrome";
import { ServiceWorkerRegister } from "@/components/pwa/ServiceWorkerRegister";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  axes: ["opsz", "SOFT", "WONK"],
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const siteUrl = "https://durga-jewellery.example";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Durga Jewellery — Hand-crafted Gold & Silver",
    template: "%s · Durga Jewellery",
  },
  description:
    "Heirloom jewellery hand-worked in 22k gold and 925 sterling silver. BIS-hallmarked, transparently priced, made by hand in Jaipur since 1952.",
  keywords: ["gold jewellery", "silver jewellery", "22k gold", "hallmarked", "Jaipur", "handmade jewellery"],
  openGraph: {
    type: "website",
    title: "Durga Jewellery — Hand-crafted Gold & Silver",
    description:
      "Heirloom gold & silver, made by hand in Jaipur. BIS-hallmarked and transparently priced.",
    url: siteUrl,
    siteName: "Durga Jewellery",
  },
  twitter: {
    card: "summary_large_image",
    title: "Durga Jewellery — Hand-crafted Gold & Silver",
    description: "Heirloom gold & silver, made by hand in Jaipur.",
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg" }],
  },
  applicationName: "Durga Jewellery",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Durga" },
};

export const viewport: Viewport = {
  themeColor: "#F8F4EE",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <body className="min-h-dvh overflow-x-hidden">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-burgundy focus:px-5 focus:py-3 focus:text-sm focus:text-ivory"
        >
          Skip to content
        </a>
        <SessionProvider>
          <AuthRedirectProvider>
            <CartProvider>
              <WishlistProvider>
                <SiteChrome>{children}</SiteChrome>
              </WishlistProvider>
            </CartProvider>
          </AuthRedirectProvider>
        </SessionProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
