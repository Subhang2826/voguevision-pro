"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Settings, Bell, Sparkles, Sun, Moon, Monitor, Check, TrendingUp, Tag, Zap, ShoppingBag, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/",               label: "Dashboard"  },
  { href: "/analysis",       label: "Analytics"  },
  { href: "/scan",           label: "Scan"        },
  { href: "/trends",         label: "Trends"      },
  { href: "/chatbot",        label: "VogueBot"    },
  { href: "/sustainability",  label: "ESG"         },
];

const THEMES = [
  { id: "light",  label: "Light",  icon: Sun   },
  { id: "dark",   label: "Dark",   icon: Moon  },
  { id: "system", label: "System", icon: Monitor },
] as const;

const ACCENTS = [
  { id: "purple", color: "#a855f7", label: "Purple" },
  { id: "pink",   color: "#ec4899", label: "Pink"   },
  { id: "blue",   color: "#3b82f6", label: "Blue"   },
  { id: "green",  color: "#22c55e", label: "Green"  },
  { id: "orange", color: "#f97316", label: "Orange" },
];

const NOTIFICATIONS = [
  {
    id: 1, type: "trend", unread: true,
    icon: TrendingUp, iconColor: "#a855f7", iconBg: "#f3e8ff",
    title: "Coord Sets hit #1 trending",
    body: "+410% search volume on Myntra this week",
    time: "2m ago",
  },
  {
    id: 2, type: "sale", unread: true,
    icon: Tag, iconColor: "#E2445C", iconBg: "#fde8ec",
    title: "Myntra End of Season Sale",
    body: "Up to 70% off on 500+ brands — live now",
    time: "18m ago",
    link: "https://www.myntra.com/end-of-reason-sale",
  },
  {
    id: 3, type: "trend", unread: true,
    icon: Zap, iconColor: "#f97316", iconBg: "#fff0e6",
    title: "Oversized Hoodies viral alert",
    body: "Punjab & Delhi demand up 85% — risk of stockout",
    time: "1h ago",
  },
  {
    id: 4, type: "sale", unread: false,
    icon: ShoppingBag, iconColor: "#3b82f6", iconBg: "#eff6ff",
    title: "AJIO Flash Sale — 40% off",
    body: "Y2K Crop Tops & Coord Sets included",
    time: "3h ago",
    link: "https://www.ajio.com/sale",
  },
  {
    id: 5, type: "sale", unread: false,
    icon: Tag, iconColor: "#22c55e", iconBg: "#f0fdf4",
    title: "Amazon Fashion Deals",
    body: "Athleisure Sets from ₹799 · Limited stock",
    time: "5h ago",
    link: "https://www.amazon.in/s?k=athleisure+set+women&rh=p_36%3A-100000",
  },
  {
    id: 6, type: "trend", unread: false,
    icon: TrendingUp, iconColor: "#eab308", iconBg: "#fefce8",
    title: "Maxi Skirts Y2K comeback",
    body: "+280% TikTok mentions in the last 72 hours",
    time: "8h ago",
  },
];

export default function TopNav() {
  const path = usePathname();
  const [showSettings, setShowSettings]     = useState(false);
  const [showNotifs,   setShowNotifs]       = useState(false);
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("vv-theme") as "light" | "dark" | "system") ?? "light";
    }
    return "light";
  });
  const [accent,       setAccent]           = useState("purple");
  const [notifs,       setNotifs]           = useState(NOTIFICATIONS);
  const [activeTab,    setActiveTab]        = useState<"all" | "trend" | "sale">("all");

  const settingsRef = useRef<HTMLDivElement>(null);
  const notifsRef   = useRef<HTMLDivElement>(null);

  const unreadCount = notifs.filter((n) => n.unread).length;

  // Close panels on outside click
  useEffect(() => {
    function handle(e: MouseEvent) {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) setShowSettings(false);
      if (notifsRef.current   && !notifsRef.current.contains(e.target as Node))   setShowNotifs(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, []);

  // Apply dark/light class to <html>, respecting System preference
  useEffect(() => {
    const root = document.documentElement;
    const mq   = window.matchMedia("(prefers-color-scheme: dark)");

    function apply() {
      const isDark = theme === "dark" || (theme === "system" && mq.matches);
      root.classList.toggle("dark-mode", isDark);
    }

    apply();
    localStorage.setItem("vv-theme", theme);
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);

  function markAllRead() {
    setNotifs((prev) => prev.map((n) => ({ ...n, unread: false })));
  }

  function dismiss(id: number) {
    setNotifs((prev) => prev.filter((n) => n.id !== id));
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-[68px] bg-white border-b border-gray-100 flex items-center px-8 gap-4">

      {/* ── Logo ─────────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 shrink-0 mr-2">
        <div className="w-8 h-8 bg-[#1c1d21] rounded-xl flex items-center justify-center">
          <Sparkles size={15} className="text-white" />
        </div>
        <span className="text-[15px] font-bold text-[#1c1d21] tracking-tight">VogueVision</span>
      </div>

      {/* ── Nav tabs ─────────────────────────────────────── */}
      <div className="flex items-center gap-1 flex-1 justify-center">
        {NAV.map(({ href, label }) => {
          const active = path === href;
          return (
            <Link key={href} href={href}
              className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all whitespace-nowrap ${
                active ? "bg-[#1c1d21] text-white" : "text-[#676879] hover:text-[#1c1d21] hover:bg-gray-100"
              }`}>
              {label}
            </Link>
          );
        })}
      </div>

      {/* ── Right icons ──────────────────────────────────── */}
      <div className="flex items-center gap-2 shrink-0">

        {/* Settings */}
        <div ref={settingsRef} className="relative">
          <button
            onClick={() => { setShowSettings((p) => !p); setShowNotifs(false); }}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${showSettings ? "bg-gray-200" : "bg-gray-100 hover:bg-gray-200"}`}>
            <Settings size={15} className="text-[#676879]" />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-12 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50">
              <p className="text-[12px] font-bold text-[#323338] uppercase tracking-wider mb-3">Theme</p>
              <div className="flex gap-2 mb-4">
                {THEMES.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setTheme(id as typeof theme)}
                    className={`flex-1 flex flex-col items-center gap-1.5 py-2.5 rounded-xl border text-xs font-medium transition-all ${
                      theme === id ? "border-purple-400 bg-purple-50 text-purple-700" : "border-gray-100 text-gray-500 hover:border-gray-300"
                    }`}>
                    <Icon size={14} />
                    {label}
                    {theme === id && <Check size={10} className="text-purple-500" />}
                  </button>
                ))}
              </div>

              <p className="text-[12px] font-bold text-[#323338] uppercase tracking-wider mb-2">Accent Colour</p>
              <div className="flex gap-2">
                {ACCENTS.map(({ id, color, label }) => (
                  <button key={id} onClick={() => setAccent(id)} title={label}
                    className="w-7 h-7 rounded-full border-2 transition-all flex items-center justify-center"
                    style={{ background: color, borderColor: accent === id ? "#1c1d21" : "transparent" }}>
                    {accent === id && <Check size={11} className="text-white" strokeWidth={3} />}
                  </button>
                ))}
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <p className="text-[11px] text-gray-400">VogueVision Pro v3.0 · Gemini AI</p>
              </div>
            </div>
          )}
        </div>

        {/* Bell / Notifications */}
        <div ref={notifsRef} className="relative">
          <button
            onClick={() => { setShowNotifs((p) => !p); setShowSettings(false); }}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors relative ${showNotifs ? "bg-gray-200" : "bg-gray-100 hover:bg-gray-200"}`}>
            <Bell size={15} className="text-[#676879]" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 rounded-full bg-[#E2445C] border-2 border-white flex items-center justify-center">
                <span className="text-white text-[9px] font-bold leading-none px-0.5">{unreadCount}</span>
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <div>
                  <p className="text-[13px] font-bold text-[#1c1d21]">Notifications</p>
                  <p className="text-[11px] text-gray-400">{unreadCount} unread</p>
                </div>
                {unreadCount > 0 && (
                  <button onClick={markAllRead}
                    className="text-[11px] font-medium text-purple-600 hover:text-purple-800 transition-colors">
                    Mark all read
                  </button>
                )}
              </div>

              {/* Tabs */}
              <div className="flex border-b border-gray-100 px-4">
                {([["All", "all"], ["Trending", "trend"], ["Sales", "sale"]] as const).map(([label, id]) => {
                  const count = id === "all" ? notifs.length : notifs.filter((n) => n.type === id).length;
                  return (
                    <button key={id} onClick={() => setActiveTab(id)}
                      className={`text-[12px] font-medium py-2 mr-4 border-b-2 transition-colors flex items-center gap-1.5 ${
                        activeTab === id ? "border-purple-500 text-purple-600" : "border-transparent text-gray-400 hover:text-gray-600"
                      }`}>
                      {label}
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
                        activeTab === id ? "bg-purple-100 text-purple-600" : "bg-gray-100 text-gray-400"
                      }`}>{count}</span>
                    </button>
                  );
                })}
              </div>

              {/* Notification list */}
              <div className="max-h-80 overflow-y-auto divide-y divide-gray-50">
                {notifs.filter((n) => activeTab === "all" || n.type === activeTab).map((n) => {
                  const Icon = n.icon;
                  return (
                    <div key={n.id}
                      className={`flex gap-3 px-4 py-3 hover:bg-gray-50 transition-colors relative ${n.unread ? "bg-purple-50/40" : ""}`}>
                      {n.unread && <span className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-purple-500" />}
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: n.iconBg }}>
                        <Icon size={14} style={{ color: n.iconColor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-[#1c1d21] leading-tight">{n.title}</p>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{n.body}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-gray-400">{n.time}</span>
                          {n.link && (
                            <a href={n.link} target="_blank" rel="noopener noreferrer"
                              className="text-[10px] font-medium text-purple-600 hover:underline">
                              Shop now →
                            </a>
                          )}
                        </div>
                      </div>
                      <button onClick={() => dismiss(n.id)}
                        className="shrink-0 w-5 h-5 rounded-full hover:bg-gray-200 flex items-center justify-center transition-colors mt-0.5">
                        <X size={10} className="text-gray-400" />
                      </button>
                    </div>
                  );
                })}
                {notifs.filter((n) => activeTab === "all" || n.type === activeTab).length === 0 && (
                  <div className="py-10 text-center text-gray-400 text-sm">
                    {activeTab === "trend" ? "No trending alerts 📈" : activeTab === "sale" ? "No sale alerts 🛍️" : "All caught up! 🎉"}
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-gray-100 text-center">
                <span className="text-[11px] text-purple-600 font-medium cursor-pointer hover:underline">View all notifications</span>
              </div>
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#579BFC] to-[#A25DDC] flex items-center justify-center">
          <span className="text-white text-[11px] font-bold">VV</span>
        </div>
      </div>
    </nav>
  );
}
