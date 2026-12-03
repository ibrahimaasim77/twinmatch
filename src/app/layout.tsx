import type { Metadata } from "next";
import { Unbounded, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";

const display = Unbounded({ variable: "--font-display", subsets: ["latin"], weight: ["600", "800"] });
const body = Instrument_Sans({ variable: "--font-body", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TwinMatch — find your audio twin",
  description: "Your recap gave you an audio twin. We help you actually find them.",
  openGraph: { title: "TwinMatch: find your audio twin", description: "Your recap gave you an audio twin. We help you actually find them.", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} h-full antialiased`}>
      <body className="min-h-full">
        <div className="aurora" aria-hidden><span className="a" /><span className="b" /><span className="c" /><span className="d" /></div>
        <div className="relative z-10">{children}</div>
        <Analytics />
      </body>
    </html>
  );
}
