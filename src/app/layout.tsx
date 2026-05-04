import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ট্রাফিক সাইন শনাক্তকরণ | Traffic Sign Recognition",
  description: "Deep CNN দিয়ে ট্রাফিক চিহ্ন শনাক্ত করুন",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn">
      <body>{children}</body>
    </html>
  );
}
