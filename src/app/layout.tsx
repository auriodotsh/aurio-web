import type { Metadata, Viewport } from "next";
import { Noto_Sans_SC, Nunito_Sans } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const sans = Nunito_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap", axes: ["opsz"] });
const sc = Noto_Sans_SC({ weight: ["400", "500"], variable: "--f-sc", display: "swap", preload: false });

const description = "All-in-one launch infrastructure on BNB Chain, with a fair start for every coin.";

export const metadata: Metadata = {
  metadataBase: new URL("https://aurio.sh"),
  title: { default: "AURIO | More than a launch.", template: "%s | AURIO" },
  description,
  openGraph: {
    type: "website",
    siteName: "AURIO",
    url: "/",
    title: "AURIO | More than a launch.",
    description,
  },
  twitter: { card: "summary_large_image", site: "@Auriodotsh", creator: "@Auriodotsh" },
};
export const viewport: Viewport = {
  themeColor: "#fcf6ef",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${sc.variable}`} suppressHydrationWarning>
      <body>
        <LangProvider>{children}</LangProvider>
      </body>
    </html>
  );
}
