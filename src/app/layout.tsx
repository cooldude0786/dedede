import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "System Design Workshop — V0 to V3",
  description:
    "Interactive progressive workshop: follow a URL shortener from a monolith to load balancers, Redis caching, and message queues.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#141414] text-white antialiased selection:bg-[#E50914] selection:text-white">
        {children}
      </body>
    </html>
  );
}
