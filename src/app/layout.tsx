import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LINKO.MN | Technology, Beautifully Connected",
  description: "MOMAX, ESR, Apple accessories, LDNIO, Energizer & VONIKO smart lifestyle technology store in Mongolia.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
