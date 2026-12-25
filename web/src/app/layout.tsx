import type { Metadata } from "next";
import { Familjen_Grotesk, Figtree } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { site } from "@/lib/site";
import "./globals.css";

const title = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-title" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Villora: villa di seluruh Indonesia", template: "%s | Villora" },
  description: site.description,
  openGraph: { siteName: site.name, locale: "id_ID", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${title.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#isi">Langsung ke isi</a>
        <Header />
        <main id="isi">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
