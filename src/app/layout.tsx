import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Rubik, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { CompareBar } from "@/components/Compare";

const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"], weight: ["600", "700", "800"] });
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });
const scp = Source_Code_Pro({ variable: "--font-scp", subsets: ["latin"], weight: ["600"] });

export const metadata: Metadata = {
  title: "ChefCart — Cook louder. Crisp faster.",
  description: "Compare kitchen appliances by specs and warranty, not just price.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${rubik.variable} ${scp.variable}`}>
      <body className="min-h-screen antialiased">
        <Header />
        <main className="pb-24">{children}</main>
        <footer className="border-t border-line bg-surface py-8 text-center text-sm text-muted">
          <div className="container-x">
            ChefCart · Masai AI Residency Evaluation 1 · Payments are a demo only. No real money moves.
          </div>
        </footer>
        <CompareBar />
      </body>
    </html>
  );
}
