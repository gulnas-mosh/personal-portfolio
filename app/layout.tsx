import type { Metadata } from "next";
import { instrumentSerif, jetBrainsMono } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gulnas Moshkovich",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${jetBrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
