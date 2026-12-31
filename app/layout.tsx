import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import ServiceWorker from "@/components/ServiceWorker";
import FeedbackProvider from "@/components/ui/Feedback";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Roulette Pay - ルーレット割り勘アプリ",
  description: "ルーレットで支払者を決定し、割り勘記録を正確に管理するアプリ",
  manifest: "/manifest.json",
  icons: { apple: "/icon-192.png" },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Roulette Pay",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d0b24",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${geistSans.variable} antialiased`}
      >
        <FeedbackProvider>{children}</FeedbackProvider>
        <ServiceWorker />
      </body>
    </html>
  );
}
