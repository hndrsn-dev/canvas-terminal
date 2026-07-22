import type { Metadata } from "next";
import { JetBrains_Mono, Libre_Baskerville } from "next/font/google";
import "./globals.css";

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Eron Henderson — Portfolio",
  description: "Spatial canvas portfolio",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full ${libreBaskerville.variable} ${jetbrainsMono.variable}`}
    >
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
