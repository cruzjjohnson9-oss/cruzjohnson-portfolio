import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";
import { label } from "@/lib/server/content";
import { slotString } from "@/lib/slots";

const plexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = localFont({
  src: [{ path: "./fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400", style: "normal" }],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// Removes the no-js class before paint, so CSS can show the graphical
// timeline only when JavaScript runs. With it off, the plain list is the
// timeline.
const noJsSwitch = "document.documentElement.classList.remove('no-js')";

export default function RootLayout({
  children,
  panel,
}: Readonly<{
  children: ReactNode;
  panel: ReactNode;
}>) {
  const skip = slotString(label("nav.skip"));
  return (
    <html
      lang="en"
      className={`no-js ${plexSans.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: noJsSwitch }} />
        {skip !== undefined ? (
          <a href="#main" className="skip-link">
            {skip}
          </a>
        ) : null}
        <div className="site-frame with-panel">
          {children}
          {panel}
        </div>
      </body>
    </html>
  );
}
