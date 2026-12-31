import type { Metadata } from "next";
import { instrumentSerif, jetBrainsMono, marcellus } from "./fonts";
import { Nav } from "@/components/nav/Nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gulnas Moshkovich",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${instrumentSerif.variable} ${jetBrainsMono.variable} ${marcellus.variable}`}>
      <body>
        <Nav />
        {children}
      </body>
    </html>
  );
}
