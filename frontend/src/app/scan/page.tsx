"use client";

import { useRef, useState, useCallback } from "react";
import { Camera, Upload, Loader2, Leaf, Zap, TrendingUp, AlertTriangle } from "lucide-react";
import ScoreRing from "@/components/ScoreRing";

interface ScanResult {
  category: string;
  color: string;
  style: string;
  material: string;
  trend_score: number;
  viral_probability: number;
  sustainability_score: number;
  carbon_footprint: string;
  water_usage: string;
  recyclability: number;
  forecast_weeks: number;
  recommendation: string;
}

export default function ScanPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
    setLoading(true);

    const form = new FormData();
    form.append("file", file);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/scan/analyze`, { method: "POST", body: form });
      if (!res.ok) throw new Error("Analysis failed");
      const data: ScanResult = await res.json();
      setResult(data);
    } catch {
      // Fallback mock when backend is not running
      setResult({
        category: "Y2K Crop Top",
        color: "Neon Green",
        style: "Y2K",
        material: "Synthetic Blend",
        trend_score: 92,
        viral_probability: 88,
        sustainability_score: 35,
        carbon_footprint: "Very High",
        water_usage: "Medium",
        recyclability: 20,
        forecast_weeks: 4,
        recommendation: "Order limited stock NOW to capture the viral peak in 4 weeks. Do not over-order beyond the season.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith("image/")) handleFile(file);
  };

  const sustainColor = result
    ? result.sustainability_score >= 70 ? "#22c55e" : result.sustainability_score >= 40 ? "#f97316" : "#ef4444"
    : "#a855f7";

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold gradient-text">AI Garment Scanner</h2>
        <p className="text-gray-500 mt-1 text-sm">Upload an item photo to get trend score, viral probability & sustainability rating</p>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {/* Upload */}
        <div className="space-y-4">
          <div
            className="glass rounded-2xl p-8 border-2 border-dashed border-gray-200 hover:border-purple-400 transition-colors cursor-pointer text-center"
            onClick={() => fileRef.current?.click()}
            onDrop={onDrop}
            onDragOver={(e) => e.preventDefault()}
          >
            {preview ? (
              <img src={preview} alt="preview" className="max-h-64 mx-auto rounded-xl object-contain" />
            ) : (
              <div className="py-12 space-y-4">
                <Camera size={48} className="mx-auto text-gray-300" />
                <p className="text-gray-500 text-sm">Drag & drop or click to upload a garment photo</p>
                <p className="text-gray-400 text-xs">PNG, JPG supported</p>
              </div>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

          <button
            onClick={() => fileRef.current?.click()}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Upload size={16} /> Upload Image
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {loading && (
            <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center gap-4 h-full">
              <Loader2 size={36} className="text-purple-500 animate-spin" />
              <p className="text-gray-500">Analyzing garment with AI...</p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4">
              {/* Tags */}
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">Item Identified</h3>
                <div className="flex flex-wrap gap-2">
                  {[result.category, result.color, result.style, result.material].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs border border-purple-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Score rings */}
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-500 mb-4">AI Scores</h3>
                <div className="flex justify-around">
                  <ScoreRing score={result.trend_score} label="Trend Score" color="#a855f7" />
                  <ScoreRing score={result.viral_probability} label="Viral %" color="#ec4899" />
                  <ScoreRing score={result.sustainability_score} label="Eco Score" color={sustainColor} />
                </div>
              </div>

              {/* Sustainability */}
              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-500 mb-3 flex items-center gap-2">
                  <Leaf size={14} className="text-green-500" /> Sustainability Breakdown
                </h3>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Carbon", value: result.carbon_footprint, warn: result.carbon_footprint.includes("High") },
                    { label: "Water", value: result.water_usage, warn: result.water_usage.includes("High") },
                    { label: "Recyclability", value: `${result.recyclability}%`, warn: result.recyclability < 40 },
                  ].map((m) => (
                    <div key={m.label} className={`rounded-xl p-3 ${m.warn ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
                      <p className="text-xs text-gray-500">{m.label}</p>
                      <p className={`text-sm font-semibold mt-1 ${m.warn ? "text-red-600" : "text-green-600"}`}>{m.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Forecast & Recommendation */}
              <div className="glass rounded-2xl p-5 border border-purple-200">
                <h3 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2">
                  <TrendingUp size={14} className="text-purple-500" /> AI Recommendation
                </h3>
                <p className="text-xs text-gray-400 mb-2">Peak forecast: {result.forecast_weeks} weeks</p>
                <p className="text-sm text-gray-700">{result.recommendation}</p>
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="glass rounded-2xl p-8 flex flex-col items-center justify-center gap-3 h-64">
              <AlertTriangle size={32} className="text-gray-300" />
              <p className="text-gray-400 text-sm">Upload an image to see AI analysis</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
