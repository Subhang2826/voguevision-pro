"use client";

import { useState } from "react";
import { ArrowRight, Package, TrendingUp, AlertTriangle, MapPin, Filter } from "lucide-react";

const RECOMMENDATIONS = [
  { item: "Oversized Hoodies",    from: "Delhi",     to: "Punjab",    units: 200, reason: "Punjab demand velocity 85% higher — viral Reels content driving regional surge.", diff: 40, urgency: "high" },
  { item: "Coord Sets",           from: "Delhi",     to: "Mumbai",    units: 80,  reason: "Mumbai Coord Sets at 3-day supply — Instagram viral driving fastest growth in the category.", diff: 45, urgency: "high" },
  { item: "Y2K Crop Tops",        from: "Chennai",   to: "Mumbai",    units: 180, reason: "Mumbai viral probability 87% — Chennai surplus prevents stockout in 5 days.", diff: 38, urgency: "high" },
  { item: "Ethnic Fusion Kurtas", from: "Hyderabad", to: "Jaipur",    units: 200, reason: "Jaipur at 4-day supply ahead of festive season — Hyderabad running 32-day surplus.", diff: 35, urgency: "medium" },
  { item: "Cargo Pants",          from: "Hyderabad", to: "Bengaluru", units: 150, reason: "Bengaluru shows 31% higher demand velocity — tech professionals driving athleisure-adjacent trend.", diff: 31, urgency: "medium" },
  { item: "Blazer Sets",          from: "Kolkata",   to: "Delhi",     units: 75,  reason: "Delhi corporate demand 22% above seasonal average — Q2 office-return driving formal wear.", diff: 22, urgency: "low" },
];

const INVENTORY = [
  { region: "Punjab",      item: "Oversized Hoodies",    stock: 60,  demand: 98, days: 2  },
  { region: "Mumbai",      item: "Coord Sets",           stock: 45,  demand: 95, days: 3  },
  { region: "Jaipur",      item: "Ethnic Fusion Kurtas", stock: 75,  demand: 94, days: 4  },
  { region: "Mumbai",      item: "Y2K Crop Tops",        stock: 65,  demand: 93, days: 5  },
  { region: "Delhi",       item: "Coord Sets",           stock: 180, demand: 92, days: 7  },
  { region: "Bengaluru",   item: "Cargo Pants",          stock: 85,  demand: 87, days: 6  },
  { region: "Bengaluru",   item: "Athleisure Sets",      stock: 110, demand: 89, days: 8  },
  { region: "Kolkata",     item: "Maxi Skirts",          stock: 95,  demand: 84, days: 9  },
  { region: "Delhi",       item: "Blazer Sets",          stock: 340, demand: 85, days: 14 },
  { region: "Mumbai",      item: "Ethnic Fusion Kurtas", stock: 420, demand: 88, days: 12 },
  { region: "Chennai",     item: "Ethnic Fusion Kurtas", stock: 180, demand: 78, days: 18 },
  { region: "Delhi",       item: "Oversized Hoodies",    stock: 420, demand: 82, days: 18 },
  { region: "Bengaluru",   item: "Blazer Sets",          stock: 280, demand: 82, days: 20 },
  { region: "Hyderabad",   item: "Ethnic Fusion Kurtas", stock: 520, demand: 72, days: 32 },
  { region: "Hyderabad",   item: "Cargo Pants",          stock: 390, demand: 60, days: 45 },
  { region: "Punjab",      item: "Graphic Tees",         stock: 380, demand: 55, days: 48 },
  { region: "Chennai",     item: "Y2K Crop Tops",        stock: 310, demand: 48, days: 52 },
  { region: "Kolkata",     item: "Cottagecore Dresses",  stock: 450, demand: 38, days: 78 },
];

const REGIONS = ["All", "Delhi", "Mumbai", "Punjab", "Bengaluru", "Hyderabad", "Chennai", "Kolkata", "Jaipur"];

const urgencyStyle = {
  high:   "bg-red-50    border-red-300    text-red-700",
  medium: "bg-yellow-50 border-yellow-300 text-yellow-700",
  low:    "bg-green-50  border-green-300  text-green-700",
};

function statusOf(days: number) {
  if (days <= 7)  return { label: "Critical Low", cls: "bg-red-100 text-red-700" };
  if (days >= 30) return { label: "Surplus",      cls: "bg-yellow-100 text-yellow-700" };
  return            { label: "Healthy",       cls: "bg-green-100 text-green-700" };
}

export default function InventoryPage() {
  const [applied, setApplied] = useState<number[]>([]);
  const [region, setRegion]   = useState("All");

  const filtered = region === "All" ? INVENTORY : INVENTORY.filter((r) => r.region === region);
  const criticalCount = INVENTORY.filter((r) => r.days <= 7).length;
  const surplusCount  = INVENTORY.filter((r) => r.days >= 30).length;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold gradient-text">Smart Inventory Rebalancer</h2>
          <p className="text-gray-500 mt-1 text-sm">AI-powered stock movement across India — 8 cities, 8 categories</p>
        </div>
        <div className="flex gap-3">
          <div className="text-center px-4 py-2 glass rounded-xl">
            <p className="text-xl font-bold text-red-600">{criticalCount}</p>
            <p className="text-xs text-gray-400">Critical</p>
          </div>
          <div className="text-center px-4 py-2 glass rounded-xl">
            <p className="text-xl font-bold text-yellow-600">{surplusCount}</p>
            <p className="text-xs text-gray-400">Surplus</p>
          </div>
          <div className="text-center px-4 py-2 glass rounded-xl">
            <p className="text-xl font-bold text-purple-600">{RECOMMENDATIONS.length}</p>
            <p className="text-xs text-gray-400">Moves</p>
          </div>
        </div>
      </div>

      {/* Rebalance Recommendations */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-700 flex items-center gap-2">
          <TrendingUp size={16} className="text-purple-500" /> Rebalance Recommendations
        </h3>
        {RECOMMENDATIONS.map((rec, i) => (
          <div key={i} className={`glass rounded-2xl p-5 border ${urgencyStyle[rec.urgency as keyof typeof urgencyStyle]}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                  <Package size={20} className="text-purple-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800">{rec.item}</h4>
                  <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                    <MapPin size={11} className="shrink-0" /><span>{rec.from}</span>
                    <ArrowRight size={12} />
                    <MapPin size={11} className="shrink-0" /><span>{rec.to}</span>
                    <span className="ml-2 font-medium text-gray-700">{rec.units} units</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className={`text-xl font-bold ${rec.urgency === "high" ? "text-red-600" : rec.urgency === "medium" ? "text-yellow-600" : "text-green-600"}`}>
                    +{rec.diff}%
                  </p>
                  <p className="text-xs text-gray-400">demand diff</p>
                </div>
                <button onClick={() => setApplied((p) => p.includes(i) ? p.filter((x) => x !== i) : [...p, i])}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${applied.includes(i) ? "bg-green-600 text-white" : "bg-purple-600 hover:bg-purple-500 text-white"}`}>
                  {applied.includes(i) ? "Applied ✓" : "Apply"}
                </button>
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-500 flex items-center gap-2">
              <AlertTriangle size={12} className="shrink-0" /> {rec.reason}
            </p>
          </div>
        ))}
      </div>

      {/* Live Stock Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-semibold text-gray-700">Stock Status — {region === "All" ? "All India" : region}</h3>
          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-400" />
            <div className="flex gap-1 flex-wrap">
              {REGIONS.map((r) => (
                <button key={r} onClick={() => setRegion(r)}
                  className={`text-xs px-3 py-1 rounded-full border transition-all ${region === r ? "bg-purple-600 text-white border-purple-600" : "border-gray-200 text-gray-500 hover:border-purple-300"}`}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 text-gray-500 text-xs">
              <th className="text-left p-4">Region</th>
              <th className="text-left p-4">Item</th>
              <th className="text-left p-4">Stock</th>
              <th className="text-left p-4">Demand Score</th>
              <th className="text-left p-4">Days of Supply</th>
              <th className="text-left p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row, i) => {
              const s = statusOf(row.days);
              return (
                <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="p-4 text-gray-800 font-medium">{row.region}</td>
                  <td className="p-4 text-gray-600">{row.item}</td>
                  <td className="p-4 text-gray-800 font-medium">{row.stock.toLocaleString()}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${row.demand}%`, background: row.demand >= 85 ? "#a855f7" : row.demand >= 65 ? "#f97316" : "#94a3b8" }} />
                      </div>
                      <span className="text-gray-600">{row.demand}</span>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{row.days}d</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${s.cls}`}>{s.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
