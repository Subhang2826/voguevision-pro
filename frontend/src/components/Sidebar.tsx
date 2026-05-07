"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Camera, TrendingUp, MessageSquare, Package, Sparkles, Leaf, BarChart2 } from "lucide-react";

const nav = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis", label: "Analytics", icon: BarChart2 },
  { href: "/scan", label: "Scan Item", icon: Camera },
  { href: "/trends", label: "Trend Analytics", icon: TrendingUp },
  { href: "/chatbot", label: "VogueBot", icon: MessageSquare },
  { href: "/inventory", label: "Inventory", icon: Package },
  { href: "/tryon", label: "Magic Mirror", icon: Sparkles },
  { href: "/sustainability", label: "ESG Scores", icon: Leaf },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 flex flex-col border-r border-white/8 bg-[#0d0d14] z-50">
      <div className="p-6 border-b border-white/8">
        <h1 className="text-xl font-bold gradient-text">VogueVision Pro</h1>
        <p className="text-xs text-white/40 mt-1">Fashion Intelligence Suite v3.0</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/8">
        <div className="glass rounded-xl p-3 text-xs text-white/40">
          <p className="font-medium text-white/60 mb-1">Live Data Feed</p>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            Connected to trend APIs
          </span>
        </div>
      </div>
    </aside>
  );
}
