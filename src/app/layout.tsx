import type { Metadata } from "next";
import { Inter, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store-context";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { SearchOverlay } from "@/components/SearchOverlay";
import { ToastNotice } from "@/components/ToastNotice";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LINKO.MN | Technology, Beautifully Connected",
  description:
    "MOMAX, ESR, Apple accessories, LDNIO, Energizer, VONIKO — таны өдөр тутмын амьдралыг илүү ухаалаг болгох технологийн албан ёсны дэлгүүр. Мишээл сити, HAITEKU K1.",
  openGraph: {
    title: "LINKO.MN — Technology, Beautifully Connected",
    description:
      "MOMAX, ESR, Apple accessories, LDNIO, Energizer & VONIKO smart lifestyle technology store in Mongolia.",
    locale: "mn_MN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn" className={`${manrope.variable} ${inter.variable} ${spaceGrotesk.variable}`}>
      <body>
        <StoreProvider>
          <Header />
          <main style={{ minHeight: "74vh" }}>{children}</main>
          <Footer />
          <CartDrawer />
          <SearchOverlay />
          <ToastNotice />
        </StoreProvider>
      </body>
    </html>
  );
}
