"use client";

import { useState } from "react";
import { TrendingUp, Zap, AlertTriangle, Tag } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  PieChart, Pie, Cell, Legend,
} from "recharts";

const WEEKS = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
const COLORS = ["#a855f7", "#ec4899", "#f97316", "#22c55e", "#3b82f6", "#eab308", "#14b8a6", "#f43f5e"];

const CATEGORIES = [
  { name: "Coord Sets",          scores: [45, 52, 60, 68, 74, 80, 85, 90], viral: 94, brands: ["FabAlley", "Zara India", "H&M"],          price: "₹1,200–₹4,500" },
  { name: "Oversized Hoodies",   scores: [58, 63, 71, 78, 82, 85, 88, 91], viral: 88, brands: ["Roadster", "Bewakoof", "Snitch"],          price: "₹800–₹3,200"  },
  { name: "Athleisure Sets",     scores: [62, 66, 70, 74, 77, 80, 83, 86], viral: 82, brands: ["HRX", "Adidas India", "Nike India"],       price: "₹1,500–₹6,000" },
  { name: "Maxi Skirts",         scores: [40, 46, 53, 61, 68, 74, 78, 82], viral: 79, brands: ["W for Woman", "Global Desi", "AND"],       price: "₹900–₹3,800"  },
  { name: "Blazer Sets",         scores: [75, 77, 78, 76, 79, 81, 83, 84], viral: 71, brands: ["Zara India", "Mango India", "H&M"],        price: "₹2,500–₹8,000" },
  { name: "Ethnic Fusion Kurtas",scores: [70, 72, 74, 73, 71, 75, 78, 80], viral: 68, brands: ["Biba", "W for Woman", "Libas"],            price: "₹600–₹4,200"  },
  { name: "Y2K Crop Tops",       scores: [72, 76, 81, 85, 88, 84, 80, 77], viral: 76, brands: ["FabAlley", "Berrylush", "Forever 21"],     price: "₹400–₹1,800"  },
  { name: "Cargo Pants",         scores: [60, 62, 65, 67, 69, 70, 71, 73], viral: 65, brands: ["Roadster", "Snitch", "Jack & Jones"],      price: "₹1,000–₹3,500" },
];

const RADAR_DATA = [
  { platform: "Instagram", value: 85 },
  { platform: "TikTok",    value: 80 },
  { platform: "Myntra",    value: 71 },
  { platform: "YouTube",   value: 58 },
  { platform: "Pinterest", value: 50 },
  { platform: "Twitter/X", value: 32 },
];

const VIRAL_ALERTS = [
  "Coord Sets +410% search on Myntra — fastest growing category of 2026",
  "Oversized Hoodies viral on Reels — Punjab & Delhi demand up 85% this week",
  "Maxi Skirts Y2K comeback: +280% TikTok mentions in 72 hours",
  "Athleisure Sets: 4 celebrity endorsements — demand spike imminent (82% prob.)",
  "Ethnic Fusion Kurtas trending for festive season — Jaipur & Hyderabad at risk",
];

function buildLineData(scores: number[]) {
  return WEEKS.map((week, i) => ({ week, score: scores[i] }));
}

export default function TrendsPage() {
  const [selected, setSelected] = useState<string[]>(["Coord Sets", "Oversized Hoodies", "Athleisure Sets"]);

  const toggle = (name: string) =>
    setSelected((prev) => prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]);

  const activeCat = CATEGORIES.find((c) => selected.length === 1 && selected[0] === c.name);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold gradient-text">Trend Analytics</h2>
        <p className="text-gray-500 mt-1 text-sm">8-week velocity tracking — India fashion market May 2026</p>
      </div>

      {/* Viral Alerts */}
      <div className="glass rounded-2xl p-5">
        <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Zap size={16} className="text-yellow-500" /> Live Viral Alerts
        </h3>
        <div className="flex gap-3 flex-wrap">
          {VIRAL_ALERTS.map((a, i) => (
            <div key={i} className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs border ${i < 2 ? "bg-pink-50 border-pink-200 text-pink-700" : "bg-yellow-50 border-yellow-200 text-yellow-700"}`}>
              <AlertTriangle size={12} /> {a}
            </div>
          ))}
        </div>
      </div>

      {/* Multi-line chart */}
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <TrendingUp size={16} className="text-purple-500" /> Category Trend Lines
          </h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat, i) => (
              <button key={cat.name} onClick={() => toggle(cat.name)}
                className={`text-xs px-3 py-1 rounded-full border transition-all ${selected.includes(cat.name) ? "text-white" : "border-gray-200 text-gray-400"}`}
                style={selected.includes(cat.name) ? { background: COLORS[i], borderColor: COLORS[i] } : {}}>
                {cat.name}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart>
            <XAxis dataKey="week" allowDuplicatedCategory={false} tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis domain={[30, 100]} tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, color: "#1f2937" }} />
            {CATEGORIES.filter((c) => selected.includes(c.name)).map((cat) => (
              <Line key={cat.name} data={buildLineData(cat.scores)} dataKey="score" name={cat.name}
                stroke={COLORS[CATEGORIES.indexOf(cat)]} strokeWidth={2.5} dot={false} type="monotone" />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Brand card (shows when single category selected) */}
      {activeCat && (
        <div className="glass rounded-2xl p-5 border border-purple-200">
          <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Tag size={14} className="text-purple-500" /> {activeCat.name} — Market Detail
          </h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-xs text-gray-400 mb-1">Top Brands</p>
              <div className="flex flex-wrap gap-2">
                {activeCat.brands.map((b) => (
                  <span key={b} className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs">{b}</span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Price Range</p>
              <p className="font-semibold text-gray-800">{activeCat.price}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400 mb-1">Viral Probability</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500 rounded-full" style={{ width: `${activeCat.viral}%` }} />
                </div>
                <span className="font-semibold text-pink-600">{activeCat.viral}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6">
        {/* Radar */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold text-gray-800 mb-1">Platform Engagement</h3>
          <p className="text-xs text-gray-400 mb-4">Where India fashion is being discovered</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={RADAR_DATA}>
              <PolarGrid stroke="#e5e7eb" />
              <PolarAngleAxis dataKey="platform" tick={{ fill: "#4b5563", fontSize: 11 }} />
              <PolarRadiusAxis tick={false} axisLine={false} domain={[0, 100]} />
              <Radar name="Engagement" dataKey="value" stroke="#a855f7" fill="#a855f7" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Sentiment */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-semibold text-gray-800 mb-1">Consumer Sentiment Pulse</h3>
          <p className="text-xs text-gray-400 mb-4">Across Myntra reviews & social mentions</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={[{ name: "Positive", value: 68 }, { name: "Neutral", value: 21 }, { name: "Negative", value: 11 }]}
                cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                <Cell fill="#22c55e" />
                <Cell fill="#94a3b8" />
                <Cell fill="#ef4444" />
              </Pie>
              <Legend formatter={(val) => <span style={{ color: "#374151", fontSize: 12 }}>{val}</span>} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, color: "#1f2937" }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-3 mt-2 text-center">
            {[["Positive", "68%", "text-green-600"], ["Neutral", "21%", "text-gray-500"], ["Negative", "11%", "text-red-500"]].map(([l, v, c]) => (
              <div key={l}>
                <p className={`text-lg font-bold ${c}`}>{v}</p>
                <p className="text-xs text-gray-400">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
