"use client";

import { useState } from "react";
import { TrendingUp, Zap, Leaf, AlertTriangle, ArrowRight, Flame, TrendingDown, Package, MapPin, ExternalLink } from "lucide-react";
import Link from "next/link";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, CartesianGrid, ReferenceLine, Legend,
} from "recharts";

// 8 weekly dates: Mar 10 → Apr 28, 2026
const DATES = ["Mar 10", "Mar 17", "Mar 24", "Mar 31", "Apr 7", "Apr 14", "Apr 21", "Apr 28"];

const CATEGORIES = [
  { name: "Coord Sets",        color: "#a855f7", scores: [45, 52, 60, 68, 74, 80, 85, 90] },
  { name: "Oversized Hoodies", color: "#ec4899", scores: [58, 63, 71, 78, 82, 85, 88, 91] },
  { name: "Athleisure Sets",   color: "#f97316", scores: [62, 66, 70, 74, 77, 80, 83, 86] },
  { name: "Maxi Skirts",       color: "#22c55e", scores: [40, 46, 53, 61, 68, 74, 78, 82] },
  { name: "Y2K Crop Tops",     color: "#eab308", scores: [72, 76, 81, 85, 88, 84, 80, 77] },
];

// Build multi-series data keyed by date
const MULTI_LINE_DATA = DATES.map((date, i) => {
  const row: Record<string, string | number> = { date };
  CATEGORIES.forEach((c) => { row[c.name] = c.scores[i]; });
  return row;
});

const BAR_DATA = [
  { cat: "Coord Sets",        score: 90, change: +45, color: "#a855f7" },
  { cat: "Hoodies",           score: 91, change: +33, color: "#ec4899" },
  { cat: "Athleisure Sets",   score: 86, change: +24, color: "#f97316" },
  { cat: "Maxi Skirts",       score: 82, change: +42, color: "#22c55e" },
  { cat: "Blazer Sets",       score: 84, change:  +9, color: "#3b82f6" },
  { cat: "Y2K Crop Tops",     score: 77, change:  -5, color: "#eab308" },
];

// Custom tooltip for the multi-line chart
function TrendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const sorted = [...payload].sort((a, b) => b.value - a.value);
  return (
    <div className="bg-white border border-gray-200 rounded-2xl shadow-lg p-4 min-w-[200px]">
      <p className="text-xs font-semibold text-gray-500 mb-3">Week of {label}</p>
      {sorted.map((p: any) => {
        const prev = MULTI_LINE_DATA[DATES.indexOf(label) - 1];
        const delta = prev ? (p.value as number) - (prev[p.name] as number) : 0;
        return (
          <div key={p.name} className="flex items-center justify-between gap-4 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }} />
              <span className="text-xs text-gray-700">{p.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-gray-900">{p.value}</span>
              {delta > 0 && <span className="text-[10px] text-green-600">+{delta}</span>}
              {delta < 0 && <span className="text-[10px] text-red-500">{delta}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const STATS = [
  { label: "Trending Items",  value: "312",  change: "+24%",       color: "text-purple-600", bg: "bg-purple-100" },
  { label: "Viral Alerts",    value: "8",    change: "Live",        color: "text-pink-600",   bg: "bg-pink-100"   },
  { label: "Avg Trend Score", value: "74",   change: "+6 pts",      color: "text-orange-600", bg: "bg-orange-100" },
  { label: "Eco Score Index", value: "58",   change: "This Season", color: "text-green-600",  bg: "bg-green-100"  },
];

const TRENDING_ITEMS = [
  {
    name: "Coord Sets",
    trend: 90, viral: 94,
    badge: "🔥 #1 This Week",
    platforms: ["Instagram", "TikTok"],
    gradient: "from-purple-500 to-pink-500",
    emoji: "👗",
    priceRange: "₹1,200–₹4,500",
    myntra: "https://www.myntra.com/coord-sets",
    ajio: "https://www.ajio.com/s/coord-set",
    amazon: "https://www.amazon.in/s?k=coord+sets+women",
  },
  {
    name: "Oversized Hoodies",
    trend: 91, viral: 88,
    badge: "📈 Fastest Rising",
    platforms: ["TikTok", "Instagram"],
    gradient: "from-pink-500 to-rose-500",
    emoji: "🧥",
    priceRange: "₹800–₹3,200",
    myntra: "https://www.myntra.com/oversized-hoodies",
    ajio: "https://www.ajio.com/s/oversized-hoodies",
    amazon: "https://www.amazon.in/s?k=oversized+hoodie+women",
  },
  {
    name: "Athleisure Sets",
    trend: 86, viral: 82,
    badge: "💪 Gym to Street",
    platforms: ["Instagram", "YouTube"],
    gradient: "from-orange-400 to-amber-500",
    emoji: "🏃‍♀️",
    priceRange: "₹1,500–₹6,000",
    myntra: "https://www.myntra.com/athleisure",
    ajio: "https://www.ajio.com/s/athleisure-sets",
    amazon: "https://www.amazon.in/s?k=athleisure+set+women",
  },
  {
    name: "Maxi Skirts",
    trend: 82, viral: 79,
    badge: "✨ Y2K Comeback",
    platforms: ["TikTok", "Pinterest"],
    gradient: "from-green-400 to-emerald-500",
    emoji: "👘",
    priceRange: "₹900–₹3,800",
    myntra: "https://www.myntra.com/maxi-skirts",
    ajio: "https://www.ajio.com/s/maxi-skirts",
    amazon: "https://www.amazon.in/s?k=maxi+skirt+women",
  },
  {
    name: "Blazer Sets",
    trend: 84, viral: 71,
    badge: "💼 Office Chic",
    platforms: ["Instagram", "Pinterest"],
    gradient: "from-blue-500 to-indigo-500",
    emoji: "🧣",
    priceRange: "₹2,500–₹8,000",
    myntra: "https://www.myntra.com/blazer-sets",
    ajio: "https://www.ajio.com/s/blazer-set",
    amazon: "https://www.amazon.in/s?k=blazer+set+women",
  },
  {
    name: "Cargo Pants",
    trend: 73, viral: 65,
    badge: "🛹 Streetwear Staple",
    platforms: ["TikTok", "Instagram"],
    gradient: "from-slate-500 to-gray-600",
    emoji: "👖",
    priceRange: "₹1,000–₹3,500",
    myntra: "https://www.myntra.com/cargo-pants",
    ajio: "https://www.ajio.com/s/cargo-pants",
    amazon: "https://www.amazon.in/s?k=cargo+pants+women",
  },
  {
    name: "Ethnic Fusion Kurtas",
    trend: 80, viral: 68,
    badge: "🪔 Festive Season",
    platforms: ["Instagram", "Pinterest"],
    gradient: "from-yellow-500 to-orange-500",
    emoji: "🥻",
    priceRange: "₹600–₹4,200",
    myntra: "https://www.myntra.com/kurtas",
    ajio: "https://www.ajio.com/s/kurta-sets",
    amazon: "https://www.amazon.in/s?k=ethnic+fusion+kurta",
  },
  {
    name: "Y2K Crop Tops",
    trend: 77, viral: 76,
    badge: "📸 Reels Favourite",
    platforms: ["TikTok", "Instagram"],
    gradient: "from-fuchsia-500 to-purple-600",
    emoji: "👚",
    priceRange: "₹400–₹1,800",
    myntra: "https://www.myntra.com/crop-tops",
    ajio: "https://www.ajio.com/s/crop-tops",
    amazon: "https://www.amazon.in/s?k=y2k+crop+top",
  },
];

const REBALANCE = [
  { item: "Oversized Hoodies",    from: "Delhi",     to: "Punjab",    units: 200, diff: 40, urgency: "high",   days: 2  },
  { item: "Coord Sets",           from: "Delhi",     to: "Mumbai",    units: 80,  diff: 45, urgency: "high",   days: 3  },
  { item: "Y2K Crop Tops",        from: "Chennai",   to: "Mumbai",    units: 180, diff: 38, urgency: "high",   days: 5  },
  { item: "Ethnic Fusion Kurtas", from: "Hyderabad", to: "Jaipur",    units: 200, diff: 35, urgency: "medium", days: 4  },
  { item: "Cargo Pants",          from: "Hyderabad", to: "Bengaluru", units: 150, diff: 31, urgency: "medium", days: 6  },
  { item: "Blazer Sets",          from: "Kolkata",   to: "Delhi",     units: 75,  diff: 22, urgency: "low",    days: 14 },
];

const CRITICAL_STOCK = [
  { region: "Punjab",  item: "Oversized Hoodies",    stock: 60,  demand: 98, days: 2  },
  { region: "Mumbai",  item: "Coord Sets",           stock: 45,  demand: 95, days: 3  },
  { region: "Jaipur",  item: "Ethnic Fusion Kurtas", stock: 75,  demand: 94, days: 4  },
  { region: "Mumbai",  item: "Y2K Crop Tops",        stock: 65,  demand: 93, days: 5  },
  { region: "Delhi",   item: "Coord Sets",           stock: 180, demand: 92, days: 7  },
  { region: "Bengaluru",item:"Cargo Pants",          stock: 85,  demand: 87, days: 6  },
];

const ALERTS = [
  { text: "Coord Sets +410% search volume on Myntra — fastest growing category of 2026", type: "hot" },
  { text: "Oversized Hoodies viral on Instagram Reels — Punjab & Delhi demand up 85%",   type: "hot" },
  { text: "Maxi Skirts Y2K comeback: +280% TikTok mentions in 72 hours",                 type: "warn" },
];

export default function Dashboard() {
  const [tab, setTab] = useState<"trend" | "category">("trend");

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold gradient-text">Fashion Intelligence Hub</h2>
          <p className="text-gray-500 mt-1 text-sm">Real-time India fashion trend monitoring — May 2026 season</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-50 border border-green-300 text-green-700 text-xs font-medium">
          <Flame size={12} /> Live Market Data
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {STATS.map((s) => (
          <div key={s.label} className="glass rounded-2xl p-5 glow">
            <p className="text-xs text-gray-500 mb-3">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            <span className={`text-xs px-2 py-0.5 rounded-full mt-2 inline-block ${s.bg} ${s.color}`}>
              {s.change}
            </span>
          </div>
        ))}
      </div>

      {/* Trending Now — Shop the Look */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              🛍️ Trending Now — Shop the Look
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">Live category links · opens on Myntra, AJIO or Amazon India</p>
          </div>
          <span className="text-xs text-gray-400">Scroll →</span>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {TRENDING_ITEMS.map((item) => (
            <div key={item.name}
              className="shrink-0 w-56 rounded-2xl overflow-hidden shadow-sm border border-gray-100 bg-white flex flex-col">
              {/* Gradient header */}
              <div className={`bg-gradient-to-br ${item.gradient} p-5 flex flex-col gap-2`}>
                <span className="text-3xl">{item.emoji}</span>
                <div>
                  <p className="text-white font-bold text-sm leading-tight">{item.name}</p>
                  <span className="text-[10px] text-white/80 bg-white/20 px-2 py-0.5 rounded-full mt-1 inline-block">
                    {item.badge}
                  </span>
                </div>
              </div>

              {/* Details */}
              <div className="p-4 flex flex-col gap-3 flex-1">
                {/* Scores */}
                <div className="flex gap-2">
                  <div className="flex-1 bg-purple-50 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold text-purple-600">{item.trend}</p>
                    <p className="text-[9px] text-gray-400">Trend</p>
                  </div>
                  <div className="flex-1 bg-pink-50 rounded-lg p-2 text-center">
                    <p className="text-lg font-bold text-pink-600">{item.viral}%</p>
                    <p className="text-[9px] text-gray-400">Viral</p>
                  </div>
                </div>

                {/* Price + platforms */}
                <div>
                  <p className="text-xs font-semibold text-gray-700">{item.priceRange}</p>
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {item.platforms.map((p) => (
                      <span key={p} className="text-[9px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500">{p}</span>
                    ))}
                  </div>
                </div>

                {/* Shop buttons */}
                <div className="flex flex-col gap-1.5 mt-auto">
                  <a href={item.myntra} target="_blank" rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#FF3F6C] hover:bg-[#e5355f] text-white text-xs font-semibold transition-colors">
                    <ExternalLink size={11} /> Shop on Myntra
                  </a>
                  <div className="flex gap-1.5">
                    <a href={item.ajio} target="_blank" rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-gray-900 hover:bg-gray-700 text-white text-[10px] font-medium transition-colors">
                      <ExternalLink size={9} /> AJIO
                    </a>
                    <a href={item.amazon} target="_blank" rel="noopener noreferrer"
                      className="flex-1 flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg bg-[#FF9900] hover:bg-[#e8890a] text-white text-[10px] font-medium transition-colors">
                      <ExternalLink size={9} /> Amazon
                    </a>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="glass rounded-2xl p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="font-semibold text-gray-800">Market Trend Overview</h3>
            <p className="text-xs text-gray-400 mt-0.5">Mar 10 – Apr 28, 2026 &nbsp;·&nbsp; 5 top categories</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {(["trend", "category"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)}
                  className={`text-xs px-3 py-1 rounded-md transition-all ${tab === t ? "bg-white text-purple-600 shadow-sm font-medium" : "text-gray-500"}`}>
                  {t === "trend" ? "Weekly Trend" : "Category Scores"}
                </button>
              ))}
            </div>
            <TrendingUp size={16} className="text-purple-500" />
          </div>
        </div>

        {tab === "trend" ? (
          <>
            {/* Mini legend */}
            <div className="flex flex-wrap gap-4 mb-4 mt-3">
              {CATEGORIES.map((c) => {
                const first = c.scores[0];
                const last  = c.scores[c.scores.length - 1];
                const delta = last - first;
                return (
                  <div key={c.name} className="flex items-center gap-2">
                    <span className="w-3 h-0.5 rounded-full inline-block" style={{ background: c.color }} />
                    <span className="text-xs text-gray-600">{c.name}</span>
                    <span className="text-[10px] font-semibold" style={{ color: c.color }}>{last}</span>
                    <span className={`text-[10px] ${delta >= 0 ? "text-green-500" : "text-red-400"}`}>
                      {delta >= 0 ? "+" : ""}{delta}
                    </span>
                  </div>
                );
              })}
            </div>

            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={MULTI_LINE_DATA} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={[35, 100]} tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} width={28} />
                <ReferenceLine y={80} stroke="#e5e7eb" strokeDasharray="4 4" label={{ value: "Viral zone", position: "insideTopRight", fontSize: 9, fill: "#d1d5db" }} />
                <Tooltip content={<TrendTooltip />} />
                {CATEGORIES.map((c) => (
                  <Line key={c.name} type="monotone" dataKey={c.name}
                    stroke={c.color} strokeWidth={2.5} dot={false}
                    activeDot={{ r: 5, strokeWidth: 0 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>

            {/* Date range footer */}
            <div className="flex justify-between mt-2 text-[10px] text-gray-300 px-1">
              <span>← 8 weeks ago</span>
              <span>Latest →</span>
            </div>
          </>
        ) : (
          <>
            <div className="mb-4 mt-3" />
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={BAR_DATA} layout="vertical" margin={{ left: 0, right: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fill: "#9ca3af", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="cat" type="category" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
                <Tooltip
                  cursor={{ fill: "#f9fafb" }}
                  contentStyle={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, color: "#1f2937", fontSize: 12 }}
                  formatter={(val: number, name: string, props: any) => {
                    const item = BAR_DATA.find((b) => b.cat === props.payload.cat);
                    return [`Score: ${val}  (8-wk Δ ${item && item.change >= 0 ? "+" : ""}${item?.change})`, ""];
                  }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} label={{ position: "right", fontSize: 11, fill: "#6b7280", formatter: (v: number) => v }}>
                  {BAR_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-3 text-xs text-gray-500 justify-end">
              {BAR_DATA.map((b) => (
                <span key={b.cat} className="flex items-center gap-1">
                  {b.change >= 0 ? <TrendingUp size={11} className="text-green-500" /> : <TrendingDown size={11} className="text-red-400" />}
                  {b.cat}: {b.change >= 0 ? "+" : ""}{b.change} pts
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Compact Inventory Rebalancer */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold text-gray-800 flex items-center gap-2">
              <Package size={15} className="text-purple-500" /> Inventory Rebalancer
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">6 urgent stock moves · 8 cities</p>
          </div>
          <div className="flex gap-3 text-xs">
            <span className="px-2 py-1 rounded-full bg-red-100 text-red-700 font-medium">3 Critical</span>
            <span className="px-2 py-1 rounded-full bg-yellow-100 text-yellow-700 font-medium">2 Medium</span>
            <span className="px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">1 Low</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Rebalance moves */}
          <div className="space-y-2">
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Recommended Moves</p>
            {REBALANCE.map((r, i) => (
              <div key={i} className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs ${
                r.urgency === "high"   ? "bg-red-50 border-red-200"    :
                r.urgency === "medium" ? "bg-yellow-50 border-yellow-200" :
                                         "bg-green-50 border-green-200"}`}>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{r.item}</p>
                  <div className="flex items-center gap-1 text-gray-500 mt-0.5">
                    <MapPin size={9} /><span>{r.from}</span>
                    <ArrowRight size={9} />
                    <MapPin size={9} /><span>{r.to}</span>
                    <span className="ml-1 text-gray-700 font-medium">{r.units} u</span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className={`font-bold ${
                    r.urgency === "high" ? "text-red-600" : r.urgency === "medium" ? "text-yellow-600" : "text-green-600"
                  }`}>+{r.diff}%</span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                    r.days <= 4  ? "bg-red-100 text-red-700" :
                    r.days <= 7  ? "bg-orange-100 text-orange-700" :
                                   "bg-gray-100 text-gray-500"
                  }`}>{r.days}d left</span>
                </div>
              </div>
            ))}
          </div>

          {/* Critical stock table */}
          <div>
            <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Critical Low Stock</p>
            <div className="rounded-xl overflow-hidden border border-gray-100">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-gray-50 text-gray-400 text-[10px]">
                    <th className="text-left p-2 pl-3">Region</th>
                    <th className="text-left p-2">Item</th>
                    <th className="text-right p-2">Stock</th>
                    <th className="text-right p-2 pr-3">Days</th>
                  </tr>
                </thead>
                <tbody>
                  {CRITICAL_STOCK.map((row, i) => (
                    <tr key={i} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="p-2 pl-3 font-medium text-gray-800">{row.region}</td>
                      <td className="p-2 text-gray-500 max-w-[100px] truncate">{row.item}</td>
                      <td className="p-2 text-right font-medium text-gray-800">{row.stock}</td>
                      <td className="p-2 pr-3 text-right">
                        <span className={`px-1.5 py-0.5 rounded-full font-semibold ${row.days <= 4 ? "bg-red-100 text-red-700" : "bg-orange-100 text-orange-700"}`}>
                          {row.days}d
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Viral Alerts + Quick Actions */}
      <div className="grid grid-cols-2 gap-6">
        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Zap size={16} className="text-yellow-500" /> Viral Alerts
          </h3>
          <div className="space-y-3">
            {ALERTS.map((a, i) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${a.type === "hot" ? "bg-pink-50 border border-pink-200" : "bg-yellow-50 border border-yellow-200"}`}>
                <AlertTriangle size={14} className={`${a.type === "hot" ? "text-pink-500" : "text-yellow-600"} mt-0.5 shrink-0`} />
                <p className="text-sm text-gray-700">{a.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Leaf size={16} className="text-green-500" /> Quick Actions
          </h3>
          <div className="space-y-3">
            {[
              { href: "/scan",          label: "Scan a garment",      desc: "AI vision — trend + eco score"          },
              { href: "/trends",        label: "Trend Analytics",      desc: "8-week velocity across 8 categories"    },
              { href: "/chatbot",       label: "Ask VogueBot",         desc: "Gemini-powered fashion AI"              },
              { href: "/sustainability",label: "ESG Material Scores",  desc: "14 materials rated A → D"               },
            ].map((item) => (
              <Link key={item.href} href={item.href}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 hover:border-purple-300 transition-all group">
                <div>
                  <p className="text-sm font-medium text-gray-800">{item.label}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
                <ArrowRight size={14} className="text-gray-400 group-hover:text-purple-500 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
