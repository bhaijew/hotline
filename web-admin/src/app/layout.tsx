import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pizzaa Hotline — Good Food .. Good Mood",
  description: "Pizzaa Hotline — Good Food .. Good Mood. Live online menu, ordering, cost & profit closing, and Bluetooth POS.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#ea580c",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-screen bg-[#fafafa] font-sans text-slate-900 antialiased selection:bg-orange-100 selection:text-orange-950">
        {children}
      </body>
    </html>
  );
}
