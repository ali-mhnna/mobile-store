import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";

import { Providers } from "@/app/providers";
import { APP_NAME } from "@/lib/constants";

import "./globals.css";

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-plex-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} | هواتف أصلية بالدفع عند الاستلام`,
    template: `%s | ${APP_NAME}`,
  },
  description:
    "متجر هواتف آيفون وسامسونج وشاومي الأصلية بضمان معتمد، مع الدفع عند الاستلام وتوصيل سريع.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" data-scroll-behavior="smooth" className={plexArabic.variable}>
      <body className="min-h-screen bg-paper font-sans text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
