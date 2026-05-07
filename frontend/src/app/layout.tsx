import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TopNav from "@/components/TopNav";

const inter = Inter({ subsets: ["latin"], weight: ["400","500","600","700","800","900"] });

export const metadata: Metadata = {
  title: "VogueVision Pro",
  description: "AI-Powered Fashion Intelligence & Future-Retail Suite",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} min-h-full bg-[#f0f0f0] text-[#1c1d21]`}>
        <TopNav />
        <main className="pt-[68px] min-h-screen">
          <div className="max-w-[1380px] mx-auto px-8 py-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
