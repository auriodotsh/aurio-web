import type { Metadata, Viewport } from "next";
import { Noto_Sans_SC, Nunito_Sans } from "next/font/google";
import { LangProvider } from "@/lib/i18n";
import { X_HANDLE } from "@/lib/links";
import { SITE, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/meta";
import "./globals.css";

const sans = Nunito_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap", axes: ["opsz"] });
const sc = Noto_Sans_SC({ weight: ["400", "500"], variable: "--f-sc", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: SITE_TITLE, template: "%s | AURIO" },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "AURIO",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", site: `@${X_HANDLE}`, creator: `@${X_HANDLE}` },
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
