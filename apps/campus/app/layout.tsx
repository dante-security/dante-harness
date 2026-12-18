import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dante campus",
  description: "The picture of the fleet.",
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="campus-mark" aria-hidden>
          <img src="/brand/dante-logo-ink.svg" alt="" height={22} />
          <span className="eyebrow">Campus</span>
        </div>
        {children}
      </body>
    </html>
  );
}
