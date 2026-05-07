"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  ResponsiveContainer, XAxis, YAxis, Tooltip, ReferenceLine,
} from "recharts";
import {
  TrendingUp, TrendingDown, ArrowUpRight, RefreshCw,
  Package, Leaf, Settings2, Percent, CalendarDays,
  LayoutGrid, ListChecks, Users,
} from "lucide-react";

// ── Palette ────────────────────────────────────────────────────────────────
const GREEN  = "#00C875";
const BLUE   = "#579BFC";
const PINK   = "#E2445C";
const ORANGE = "#FDAB3D";

// ── Types ──────────────────────────────────────────────────────────────────
interface TrendPoint { week: string; score: number }
interface CategoryTrend {
  category: string; current_score: number; viral_probability: number;
  trend_data: TrendPoint[];
}
interface TrendData { top_trends: CategoryTrend[]; viral_alerts: string[]; sentiment_pulse: Record<string,number> }
interface InvItem { region: string; item: string; stock: number; demand_score: number; days_of_supply: number }
interface InvData { recommendations: { item:string; from_region:string; to_region:string; units:number }[]; inventory_status: InvItem[] }

// ── Fallbacks ──────────────────────────────────────────────────────────────
const T0: TrendData = {
  top_trends: [
    { category:"Y2K Crop Tops",       current_score:93, viral_probability:91, trend_data:[72,76,80,85,88,91,93,93].map((s,i)=>({week:`W${i+1}`,score:s})) },
    { category:"Oversized Hoodies",   current_score:87, viral_probability:82, trend_data:[65,68,72,76,80,83,86,87].map((s,i)=>({week:`W${i+1}`,score:s})) },
    { category:"Blazer Sets",         current_score:78, viral_probability:72, trend_data:[64,66,68,70,72,74,76,78].map((s,i)=>({week:`W${i+1}`,score:s})) },
  ],
  viral_alerts:["Y2K Crop Tops trending +320%","Hoodies velocity spike","Blazers crossing threshold"],
  sentiment_pulse:{ positive:68, neutral:22, negative:10 },
};
const I0: InvData = {
  recommendations:[
    { item:"Oversized Hoodies", from_region:"Delhi",   to_region:"Punjab",    units:200 },
    { item:"Y2K Crop Tops",     from_region:"Chennai", to_region:"Mumbai",    units:150 },
    { item:"Cargo Pants",       from_region:"Hyderabad",to_region:"Bengaluru",units:100 },
  ],
  inventory_status:[
    { region:"Delhi",    item:"Oversized Hoodies", stock:420, demand_score:87, days_of_supply:12 },
    { region:"Mumbai",   item:"Y2K Crop Tops",     stock:180, demand_score:94, days_of_supply:6  },
    { region:"Punjab",   item:"Blazer Sets",       stock: 95, demand_score:82, days_of_supply:8  },
    { region:"Bengaluru",item:"Cargo Pants",       stock:310, demand_score:76, days_of_supply:18 },
    { region:"Hyderabad",item:"Graphic Tees",      stock:250, demand_score:71, days_of_supply:22 },
    { region:"Chennai",  item:"Denim Jackets",     stock:140, demand_score:65, days_of_supply:15 },
  ],
};

// ── Hatched bar (SVG) ──────────────────────────────────────────────────────
const HatchedBar = ({ x, y, width, height, fill, value }: any) => {
  if (!height || height <= 0 || !width || width <= 0) return null;
  const pid = `h${String(fill).replace(/[^a-z0-9]/gi,"").slice(-6)}`;
  const bw = Math.max(30, String(value).length * 9 + 10);
  return (
    <g>
      <defs>
        <pattern id={pid} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="5" y1="0" x2="5" y2="10" stroke="rgba(255,255,255,0.28)" strokeWidth="4" />
        </pattern>
      </defs>
      <rect x={x} y={y} width={width} height={height} rx={12} fill={fill} />
      <rect x={x} y={y} width={width} height={height} rx={12} fill={`url(#${pid})`} />
      <rect x={x+(width-bw)/2} y={y+8} width={bw} height={22} rx={11} fill="rgba(255,255,255,0.28)" />
      <text x={x+width/2} y={y+23} textAnchor="middle" fill="white" fontSize={12} fontWeight={700} fontFamily="Inter,sans-serif">
        {value}
      </text>
    </g>
  );
};

// ── Trend line tooltip ─────────────────────────────────────────────────────
const LineTip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1c1d21] text-white text-xs px-3 py-2 rounded-full shadow-lg flex items-center gap-2 whitespace-nowrap">
      <span className="w-2 h-2 rounded-full bg-[#579BFC] inline-block" />
      {label}: {payload[0]?.value} pts
    </div>
  );
};

// ── Circled day tick ───────────────────────────────────────────────────────
const DayTick = ({ x, y, payload }: any) => {
  const active = payload?.value === "Wed";
  return (
    <g transform={`translate(${x},${y})`}>
      {active && <rect x={-18} y={-12} width={36} height={24} rx={12} fill="none" stroke="#9ca3af" strokeWidth={1.5} />}
      <text x={0} y={5} textAnchor="middle" fontSize={11} fill={active ? "#1c1d21" : "#9ca3af"} fontWeight={active ? 600 : 400}>
        {payload?.value}
      </text>
    </g>
  );
};

// ── Change badge ───────────────────────────────────────────────────────────
function Badge({ val, up }: { val: string; up: boolean }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-bold ${up ? "text-[#00a65a]" : "text-[#E2445C]"}`}>
      {up ? <TrendingUp size={10}/> : <TrendingDown size={10}/>}{val}
    </span>
  );
}

// ── Segmented progress bar ─────────────────────────────────────────────────
function SegBar({ value, max, color }: { value:number; max:number; color:string }) {
  const pct = Math.round((value / max) * 100);
  const segs = 18;
  const filled = Math.round((pct / 100) * segs);
  return (
    <div className="flex gap-[2px] h-[5px]">
      {Array.from({ length: segs }).map((_, i) => (
        <div key={i} className="flex-1 rounded-full" style={{ background: i < filled ? color : "#e9ebef" }} />
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════════════
export default function AnalysisDashboard() {
  const [trends, setTrends] = useState<TrendData>(T0);
  const [inv,    setInv]    = useState<InvData>(I0);
  const [live,   setLive]   = useState(false);
  const [spin,   setSpin]   = useState(false);

  const load = useCallback(async () => {
    setSpin(true);
    try {
      const [tr, ir] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/trends/dashboard`),
        fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/inventory/rebalancer`),
      ]);
      if (tr.ok && ir.ok) { setTrends(await tr.json()); setInv(await ir.json()); setLive(true); }
    } catch { /* use fallback */ }
    finally { setSpin(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Derived ──────────────────────────────────────────────────────────────
  const cats = trends.top_trends.slice(0, 3);
  const avgScore = Math.round(cats.reduce((s,c) => s+c.current_score, 0) / cats.length);
  const avgViral = Math.round(cats.reduce((s,c) => s+c.viral_probability, 0) / cats.length);

  // Bar chart: top 3 categories
  const barData = cats.map((c,i) => ({ name: c.category.split(" ")[0], val: c.current_score, fill: [PINK,BLUE,GREEN][i] }));

  // Donut: inventory health
  const DNUT = [
    { name:"In Stock",   value:215, color:GREEN },
    { name:"Low Stock",  value:143, color:BLUE  },
    { name:"Critical",   value: 68, color:PINK  },
  ];
  const DTOT = 426;

  // Line chart: 5 points (Mon–Fri) from last 5 weeks of trend data
  const DAYS = ["Mon","Tue","Wed","Thu","Fri"];
  const line1 = trends.top_trends[0];
  const line2 = trends.top_trends[1];
  const lineData = DAYS.map((day, i) => ({
    day,
    trend: line1?.trend_data.slice(-5)[i]?.score ?? 0,
    viral: line2?.trend_data.slice(-5)[i]?.score ?? 0,
  }));

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div>

      {/* ── Page header ─────────────────────────────────── */}
      <div className="flex items-center justify-between mb-7">
        <h1 className="text-[32px] font-black text-[#1c1d21] tracking-tight leading-none">
          Fashion Analytics Overview
        </h1>
        <div className="flex items-center gap-3">
          <div className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full ${
            live ? "bg-[#e5f7ef] text-[#037f4c]" : "bg-gray-100 text-gray-500"
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${live ? "bg-[#00c875] animate-pulse" : "bg-gray-400"}`}/>
            {live ? "Live" : "Demo"}
          </div>
        </div>
      </div>

      {/* ── Row 1: KPI Cards ────────────────────────────── */}
      <div className="grid grid-cols-3 gap-5 mb-5">

        {/* Card 1 — Active SKUs */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#00C875] flex items-center justify-center shrink-0">
                <LayoutGrid size={18} className="text-white"/>
              </div>
              <div>
                <span className="text-[14px] font-semibold text-[#323338] leading-tight block">Active SKUs</span>
                <span className="text-[11px] text-[#676879]">Unique product variants</span>
              </div>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0">
              <ArrowUpRight size={13} className="text-[#676879]"/>
            </button>
          </div>

          <div className="flex items-baseline gap-2 mb-1">
            <span className="text-[48px] font-black text-[#1c1d21] leading-none tracking-tight">426</span>
            <Badge val="12%" up={false}/>
          </div>
          <p className="text-[11px] text-[#9ca3af] mb-4">52 variants delisted this month</p>

          {/* Category breakdown */}
          <div className="flex-1 space-y-2.5">
            {[
              { cat: "Oversized Hoodies",    skus: 72, color: "#ec4899" },
              { cat: "Coord Sets",           skus: 68, color: "#a855f7" },
              { cat: "Ethnic Fusion Kurtas", skus: 65, color: "#f97316" },
              { cat: "Athleisure Sets",      skus: 55, color: "#22c55e" },
              { cat: "Blazer Sets",          skus: 52, color: "#3b82f6" },
              { cat: "Maxi Skirts",          skus: 48, color: "#eab308" },
              { cat: "Y2K Crop Tops",        skus: 38, color: "#E2445C" },
              { cat: "Cargo Pants",          skus: 28, color: "#94a3b8" },
            ].map(({ cat, skus, color }) => (
              <div key={cat}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#676879] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                    {cat}
                  </span>
                  <span className="font-semibold text-[#323338]">{skus} <span className="text-[#9ca3af] font-normal">SKUs</span></span>
                </div>
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.round((skus / 72) * 100)}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
            <span className="text-xs text-[#676879] flex items-center gap-1.5"><RefreshCw size={11}/> Updated monthly</span>
            <span className="text-xs font-medium text-[#323338] bg-gray-100 px-2.5 py-1 rounded-full">8 categories</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="card p-6">
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#579BFC] flex items-center justify-center">
                <ListChecks size={18} className="text-white"/>
              </div>
              <span className="text-[14px] font-semibold text-[#323338] leading-tight">Social<br/>Mentions</span>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
              <ArrowUpRight size={13} className="text-[#676879]"/>
            </button>
          </div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-[52px] font-black text-[#1c1d21] leading-none tracking-tight">1,234</span>
            <Badge val="23%" up={true}/>
          </div>

          {/* Platform breakdown */}
          <div className="space-y-2 mb-4">
            {[
              { platform: "TikTok",    count: 480, color: "#1c1d21", pct: 39 },
              { platform: "Instagram", count: 390, color: "#E2445C", pct: 32 },
              { platform: "Pinterest", count: 210, color: "#FDAB3D", pct: 17 },
              { platform: "Twitter/X", count: 154, color: "#579BFC", pct: 12 },
            ].map(({ platform, count, color, pct }) => (
              <div key={platform}>
                <div className="flex justify-between text-[11px] mb-1">
                  <span className="text-[#676879] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                    {platform}
                  </span>
                  <span className="font-semibold text-[#323338]">{count.toLocaleString()} <span className="text-[#9ca3af] font-normal">({pct}%)</span></span>
                </div>
                <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <span className="text-xs text-[#676879] flex items-center gap-1.5"><RefreshCw size={11}/> Last 7 days</span>
            <span className="text-xs font-medium text-[#323338] bg-gray-100 px-2.5 py-1 rounded-full">Weekly</span>
          </div>
        </div>

        {/* Card 3 — Brand Partners */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-[#E2445C] flex items-center justify-center shrink-0">
                <Users size={18} className="text-white"/>
              </div>
              <div>
                <span className="text-[14px] font-semibold text-[#323338] leading-tight block">Brand Partners</span>
                <span className="text-[11px] text-[#676879]">Active integrations</span>
              </div>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors shrink-0">
              <ArrowUpRight size={13} className="text-[#676879]"/>
            </button>
          </div>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-[48px] font-black text-[#1c1d21] leading-none tracking-tight">102</span>
            <span className="text-xs font-semibold text-[#00a65a] bg-[#e5f7ef] px-2 py-0.5 rounded-full">+3 new</span>
          </div>

          {/* Brand grid */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1" style={{ maxHeight: 220 }}>
            {[
              {
                label: "International",
                brands: [
                  { name: "Zara",      domain: "zara.com"      },
                  { name: "H&M",       domain: "hm.com"        },
                  { name: "Mango",     domain: "mango.com"     },
                  { name: "Levi's",    domain: "levi.com"      },
                  { name: "Forever 21",domain: "forever21.com" },
                ],
              },
              {
                label: "Indian D2C",
                brands: [
                  { name: "Bewakoof",  domain: "bewakoof.com"  },
                  { name: "Snitch",    domain: "snitch.co.in"  },
                  { name: "Myntra",    domain: "myntra.com"    },
                  { name: "AJIO",      domain: "ajio.com"      },
                  { name: "Meesho",    domain: "meesho.com"    },
                ],
              },
              {
                label: "Ethnic & Indian Labels",
                brands: [
                  { name: "Biba",      domain: "biba.in"          },
                  { name: "W Woman",   domain: "wforwoman.com"    },
                  { name: "Libas",     domain: "libasonline.com"  },
                  { name: "Global Desi",domain:"global-desi.com"  },
                  { name: "AND",       domain: "andstyle.com"     },
                ],
              },
              {
                label: "Athleisure & Sport",
                brands: [
                  { name: "Adidas",    domain: "adidas.co.in"  },
                  { name: "Puma",      domain: "puma.com"      },
                  { name: "Nike",      domain: "nike.com"      },
                  { name: "HRX",       domain: "hrxbrand.com"  },
                  { name: "Reebok",    domain: "reebok.com"    },
                ],
              },
            ].map(({ label, brands }) => (
              <div key={label}>
                <p className="text-[10px] font-semibold text-[#9ca3af] uppercase tracking-wider mb-1.5">{label}</p>
                <div className="flex flex-wrap gap-1.5">
                  {brands.map(({ name, domain }) => (
                    <div key={name}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-gray-50 border border-gray-100 hover:border-gray-300 transition-colors">
                      <img
                        src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`}
                        alt={name}
                        className="w-4 h-4 rounded-sm object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                      />
                      <span className="text-[11px] text-[#323338] font-medium">{name}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-3 mt-3 border-t border-gray-100">
            <span className="text-xs text-[#676879]">Showing 20 of 102</span>
            <span className="text-xs font-medium text-[#579BFC] cursor-pointer hover:underline">View all →</span>
          </div>
        </div>
      </div>

      {/* ── Row 2: Chart Panels ──────────────────────────── */}
      <div className="grid grid-cols-3 gap-5">

        {/* Panel 1: Category Scores (Task Progress equivalent) */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-[17px] font-bold text-[#1c1d21]">Category Scores</h3>
            <div className="flex flex-col items-end gap-1.5 text-[12px]">
              {cats.map((c, i) => (
                <span key={c.category} className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background:[PINK,BLUE,GREEN][i]+"22" }}>
                    <span className="w-2 h-2 rounded-full" style={{ background:[PINK,BLUE,GREEN][i] }}/>
                  </span>
                  <span className="text-[#676879] max-w-[72px] truncate">{c.category.split(" ")[0]}</span>
                  <span className="font-bold text-[#1c1d21]">{c.viral_probability}%</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mb-1">
            <span className="text-[58px] font-black text-[#1c1d21] leading-none tracking-tight">{avgScore}%</span>
            <p className="text-[13px] text-[#676879] mt-1">Average trend score</p>
          </div>

          <div className="flex-1 mt-4" style={{ minHeight: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} barCategoryGap="22%">
                <Bar dataKey="val" shape={<HatchedBar/>} isAnimationActive>
                  {barData.map((d,i) => (
                    <Cell key={i} fill={d.fill}/>
                  ))}
                </Bar>
                <XAxis dataKey="name" tick={{ fontSize:11, fill:"#9ca3af" }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={{ borderRadius:10, fontSize:12, border:"1px solid #f0f0f0" }} cursor={{ fill:"rgba(0,0,0,0.02)" }}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Panel 2: Inventory Status (Project Status equivalent) */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[17px] font-bold text-[#1c1d21]">Inventory Status</h3>
            <div className="flex gap-2">
              <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <Settings2 size={13} className="text-[#676879]"/>
              </button>
              <button className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors">
                <Percent size={13} className="text-[#676879]"/>
              </button>
            </div>
          </div>

          {/* Donut + center label + floating annotation */}
          <div className="relative flex-1 flex items-center justify-center" style={{ height: 200 }}>
            {/* Floating label */}
            <div className="absolute top-2 left-1/2 -translate-x-1/2 flex items-center gap-1 z-10 pointer-events-none">
              <span className="w-2 h-2 rounded-full bg-[#00C875]"/>
              <span className="text-[11px] font-semibold text-[#323338]">215 (51%)</span>
            </div>

            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={DNUT} cx="50%" cy="50%"
                  innerRadius={60} outerRadius={88}
                  paddingAngle={3} dataKey="value"
                  startAngle={90} endAngle={-270}
                  strokeWidth={0}
                >
                  {DNUT.map((d,i) => <Cell key={i} fill={d.color}/>)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Center */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[34px] font-black text-[#1c1d21] leading-none">{DTOT}</span>
              <span className="text-[11px] text-[#676879] mt-0.5">units</span>
            </div>
          </div>

          {/* Progress bars */}
          <div className="space-y-3 mt-2">
            {DNUT.map(d => (
              <div key={d.name}>
                <div className="flex justify-between text-[12px] mb-1.5">
                  <span className="text-[#676879]">{d.name}</span>
                  <span className="font-semibold text-[#323338]">{d.value}/{DTOT}</span>
                </div>
                <SegBar value={d.value} max={DTOT} color={d.color}/>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 3: Trend Velocity (Productivity Trend equivalent) */}
        <div className="card p-6 flex flex-col">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[17px] font-bold text-[#1c1d21]">Trend Velocity</h3>
            <button className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-[12px] font-medium text-[#676879] px-3 py-1.5 rounded-full transition-colors">
              <CalendarDays size={12}/> Daily
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 4l3 3 3-3" stroke="#676879" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          {/* Legend pills */}
          <div className="flex items-center gap-3 mb-3 text-[11px] text-[#676879]">
            <span className="flex items-center gap-1.5 bg-[#1c1d21] text-white px-2.5 py-1 rounded-full font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#579BFC]"/>
              Trend Score
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E2445C]"/>
              Viral Rate
            </span>
          </div>

          {/* Chart */}
          <div className="flex-1" style={{ height: 170 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineData}>
                <XAxis dataKey="day" tick={<DayTick/>} axisLine={false} tickLine={false} interval={0}/>
                <YAxis domain={[50,100]} hide />
                <ReferenceLine x="Wed" stroke="#e0e0e0" strokeDasharray="4 3" strokeWidth={1.5}/>
                <Tooltip content={<LineTip/>}/>
                <Line type="monotone" dataKey="trend" stroke={BLUE} strokeWidth={2.5} dot={false} activeDot={{ r:5, fill:BLUE }}/>
                <Line type="monotone" dataKey="viral"  stroke={PINK} strokeWidth={2.5} dot={false} activeDot={{ r:5, fill:PINK }}/>
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom stats */}
          <div className="flex justify-between items-end mt-3 pt-3 border-t border-gray-100">
            <div>
              <p className="text-[11px] text-[#676879] mb-0.5">Total active time</p>
              <p className="text-[26px] font-black text-[#1c1d21] leading-none tracking-tight">
                {avgScore} pts
                <span className="text-[12px] font-bold text-[#00a65a] ml-1.5">↑ 14%</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-[#676879] mb-0.5">Total pause time</p>
              <p className="text-[26px] font-black text-[#1c1d21] leading-none tracking-tight">
                {avgViral}%
                <span className="text-[12px] font-bold text-[#E2445C] ml-1.5">↓ 21%</span>
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
