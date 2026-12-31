import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RentalHub — Property Marketplace",
  description: "Find, manage and administer properties across Zimbabwe."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
