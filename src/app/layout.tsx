import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import "leaflet/dist/leaflet.css";
import GlobalLoading from "@/components/globalloading";

export const metadata: Metadata = {
  title: "RESTIFY | Find the best deals for hotels, motels, and more",
  description:
    "Find the best deals for hotels, motels, and more. Compare prices easily with Restify.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="antialiased bg-[#FFFAFA] text-[#25171A] flex flex-col min-h-screen font-sans"
        suppressHydrationWarning
      >
         <GlobalLoading />
        <Navbar />
        <main className="flex-1 bg-[#ffffff]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
