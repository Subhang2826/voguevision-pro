"use client";

import { useState } from "react";
import { Leaf, Droplets, Wind, Recycle, Award } from "lucide-react";
import ScoreRing from "@/components/ScoreRing";

const MATERIALS = [
  { id: "tencel_lyocell",  label: "Tencel Lyocell",          score: 86, carbon: "Very Low", water: "Low",       recycle: 88, rating: "A", co2: 1.2,  waterL: 20,   certs: ["OEKO-TEX", "EU Ecolabel"],           badges: ["Eco Champion", "Low Carbon", "Water Saver", "Highly Recyclable"],      alts: [] },
  { id: "hemp",            label: "Hemp Fabric",             score: 84, carbon: "Very Low", water: "Low",       recycle: 80, rating: "A", co2: 1.5,  waterL: 25,   certs: ["GOTS Certified"],                    badges: ["Eco Champion", "Low Carbon", "Water Saver"],                          alts: [] },
  { id: "recycled_rpet",   label: "Recycled rPET",           score: 82, carbon: "Low",      water: "Very Low",  recycle: 88, rating: "A", co2: 1.8,  waterL: 12,   certs: ["GRS Certified", "Oeko-Tex 100"],      badges: ["Eco Champion", "Water Saver", "Highly Recyclable", "Low Carbon"],      alts: [] },
  { id: "linen",           label: "Linen (Flax)",            score: 78, carbon: "Low",      water: "Medium",    recycle: 70, rating: "A", co2: 1.7,  waterL: 60,   certs: ["OEKO-TEX", "European Flax"],         badges: ["Low Carbon", "Highly Recyclable"],                                    alts: [] },
  { id: "bamboo",          label: "Bamboo Fabric",           score: 75, carbon: "Low",      water: "Medium",    recycle: 72, rating: "A", co2: 1.9,  waterL: 55,   certs: ["Oeko-Tex 100"],                      badges: ["Low Carbon", "Highly Recyclable"],                                    alts: [] },
  { id: "organic_cotton",  label: "Organic Cotton (GOTS)",   score: 72, carbon: "Low",      water: "High",      recycle: 65, rating: "B", co2: 2.1,  waterL: 180,  certs: ["GOTS Certified", "BCI"],             badges: ["Low Carbon"],                                                         alts: ["Tencel Lyocell", "Recycled rPET", "Hemp Fabric"] },
  { id: "modal",           label: "Modal",                   score: 68, carbon: "Medium",   water: "Medium",    recycle: 65, rating: "B", co2: 2.8,  waterL: 70,   certs: ["Oeko-Tex 100"],                      badges: [],                                                                     alts: ["Tencel Lyocell", "Bamboo Fabric"] },
  { id: "wool",            label: "Wool",                    score: 58, carbon: "Medium",   water: "High",      recycle: 65, rating: "B", co2: 3.1,  waterL: 110,  certs: ["RWS Certified"],                     badges: [],                                                                     alts: ["Recycled Wool", "Tencel"] },
  { id: "cotton",          label: "Cotton (Conventional)",   score: 45, carbon: "Medium",   water: "Very High", recycle: 55, rating: "C", co2: 3.5,  waterL: 2700, certs: [],                                    badges: [],                                                                     alts: ["Organic Cotton (GOTS)", "Recycled rPET", "Tencel Lyocell"] },
  { id: "silk",            label: "Silk",                    score: 50, carbon: "Medium",   water: "High",      recycle: 50, rating: "C", co2: 3.8,  waterL: 130,  certs: [],                                    badges: [],                                                                     alts: ["Peace Silk", "Tencel Lyocell", "Bamboo Silk"] },
  { id: "viscose",         label: "Viscose / Rayon",         score: 38, carbon: "High",     water: "High",      recycle: 30, rating: "D", co2: 5.2,  waterL: 150,  certs: [],                                    badges: [],                                                                     alts: ["Tencel Lyocell", "Bamboo Fabric", "Modal"] },
  { id: "denim",           label: "Denim (Conventional)",    score: 30, carbon: "High",     water: "Very High", recycle: 40, rating: "D", co2: 6.4,  waterL: 7500, certs: [],                                    badges: [],                                                                     alts: ["Organic Denim", "Recycled Denim", "Hemp-Denim Blend"] },
  { id: "polyester",       label: "Polyester (Virgin)",      score: 32, carbon: "High",     water: "Low",       recycle: 25, rating: "D", co2: 5.5,  waterL: 10,   certs: [],                                    badges: [],                                                                     alts: ["Recycled rPET", "Tencel Lyocell", "Organic Hemp"] },
  { id: "synthetic_blend", label: "Synthetic Blend",         score: 25, carbon: "Very High",water: "Medium",    recycle: 20, rating: "D", co2: 8.1,  waterL: 60,   certs: [],                                    badges: [],                                                                     alts: ["GOTS Organic Cotton", "Recycled Fiber Blend", "Bamboo Fabric"] },
];

const ratingColor = { A: "text-green-600", B: "text-lime-600", C: "text-yellow-600", D: "text-red-600" };
const ratingBg    = { A: "bg-green-100",   B: "bg-lime-100",   C: "bg-yellow-100",   D: "bg-red-100"   };

const impactColor = (v: string) =>
  v === "Very High" ? "text-red-700 bg-red-50 border border-red-200" :
  v === "High"      ? "text-orange-700 bg-orange-50 border border-orange-200" :
  v === "Medium"    ? "text-yellow-700 bg-yellow-50 border border-yellow-200" :
  v === "Low"       ? "text-green-700 bg-green-50 border border-green-200" :
                      "text-emerald-700 bg-emerald-50 border border-emerald-200";

export default function SustainabilityPage() {
  const [selected, setSelected] = useState(MATERIALS[0]);
  const [filter,   setFilter]   = useState<"all" | "A" | "B" | "C" | "D">("all");

  const visible = filter === "all" ? MATERIALS : MATERIALS.filter((m) => m.rating === filter);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold gradient-text">AI Sustainability &amp; ESG Scores</h2>
        <p className="text-gray-500 mt-1 text-sm">Environmental footprint analysis — 14 fabrics rated across carbon, water &amp; recyclability</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Material selector */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-700">Select Material</h3>
            <div className="flex gap-1">
              {(["all", "A", "B", "C", "D"] as const).map((r) => (
                <button key={r} onClick={() => setFilter(r)}
                  className={`text-[10px] w-6 h-6 rounded-full font-semibold transition-all ${filter === r ? "bg-purple-600 text-white" : "text-gray-400 hover:text-gray-600"}`}>
                  {r === "all" ? "≡" : r}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            {visible.map((m) => (
              <button key={m.id} onClick={() => setSelected(m)}
                className={`w-full flex items-center justify-between p-3 rounded-xl text-sm transition-all ${selected.id === m.id ? "bg-purple-100 border border-purple-300 text-purple-700" : "text-gray-600 hover:bg-gray-50"}`}>
                <span className="text-left">{m.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-gray-400">{m.score}</span>
                  <span className={`font-bold text-xs px-1.5 py-0.5 rounded-md ${ratingBg[m.rating as keyof typeof ratingBg]} ${ratingColor[m.rating as keyof typeof ratingColor]}`}>{m.rating}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Score detail */}
        <div className="col-span-2 space-y-4">
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">{selected.label}</h3>
                <p className="text-xs text-gray-500 mt-1">
                  ESG Rating: <span className={`font-bold ${ratingColor[selected.rating as keyof typeof ratingColor]}`}>{selected.rating}</span>
                </p>
                {selected.certs.length > 0 && (
                  <div className="flex gap-1 flex-wrap mt-2">
                    {selected.certs.map((c) => (
                      <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 flex items-center gap-1">
                        <Award size={9} /> {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <ScoreRing score={selected.score} label="Eco Score"
                color={selected.score >= 70 ? "#22c55e" : selected.score >= 40 ? "#f97316" : "#ef4444"} size={110} />
            </div>

            {selected.badges.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-5">
                {selected.badges.map((b) => (
                  <span key={b} className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs border border-green-200">
                    🌱 {b}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: "Carbon Footprint", value: selected.carbon, icon: Wind },
                { label: "Water Usage",      value: selected.water,  icon: Droplets },
                { label: "Recyclability",    value: `${selected.recycle}%`, icon: Recycle },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className={`rounded-xl p-4 ${impactColor(value)}`}>
                  <Icon size={16} className="mb-2 opacity-70" />
                  <p className="text-xs opacity-60 mb-1">{label}</p>
                  <p className="font-semibold text-sm">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">CO₂ per garment</p>
                <p className="text-xl font-bold text-gray-800">{selected.co2} <span className="text-sm font-normal text-gray-500">kg</span></p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">Water per garment</p>
                <p className="text-xl font-bold text-gray-800">
                  {selected.waterL >= 1000 ? `${(selected.waterL / 1000).toFixed(1)}k` : selected.waterL}{" "}
                  <span className="text-sm font-normal text-gray-500">litres</span>
                </p>
              </div>
            </div>
          </div>

          {selected.alts.length > 0 && (
            <div className="glass rounded-2xl p-5 border border-green-200">
              <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Leaf size={14} className="text-green-500" /> Eco-Friendly Alternatives
              </h3>
              <div className="space-y-2">
                {selected.alts.map((alt) => (
                  <div key={alt} className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-200">
                    <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
                    <p className="text-sm text-gray-700">{alt}</p>
                    <span className="ml-auto text-xs text-green-600 font-medium">Better choice</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass rounded-2xl p-5">
            <h3 className="font-semibold text-gray-700 mb-2">Retail Insight</h3>
            <p className="text-sm text-gray-600">
              {selected.score >= 75
                ? `${selected.label} is a top-tier eco choice. Market it with your ESG rating — A-rated collections command a 15–20% price premium with Gen-Z consumers on Myntra and D2C channels.`
                : selected.score >= 55
                  ? `${selected.label} has decent sustainability credentials but room to improve. Blending with recycled variants or switching to an A-rated alternative could push your collection's ESG score to the next tier.`
                  : selected.score >= 35
                    ? `${selected.label} has moderate-to-high environmental impact. Consider phasing out in favour of eco alternatives above — brands that made this switch saw 12% improvement in repeat purchase rates.`
                    : `${selected.label} carries a significant environmental footprint (${selected.co2} kg CO₂, ${selected.waterL.toLocaleString()} L water per garment). Transitioning to listed alternatives is strongly recommended — both for ESG compliance and consumer perception.`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
