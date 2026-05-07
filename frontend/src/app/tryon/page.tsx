"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Camera, CameraOff, Scan, RefreshCw, TrendingUp, Loader2 } from "lucide-react";
import ScoreRing from "@/components/ScoreRing";

interface OutfitResult {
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

interface Detection {
  class: string;
  score: number;
  bbox: [number, number, number, number];
}

function getTrendLabel(score: number) {
  if (score >= 90) return { label: "Viral Ready 🔥", color: "text-pink-600", bg: "bg-pink-50 border-pink-200" };
  if (score >= 75) return { label: "Super Trendy ✨", color: "text-purple-600", bg: "bg-purple-50 border-purple-200" };
  if (score >= 60) return { label: "On Trend 👍", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" };
  if (score >= 40) return { label: "Casual Fit 😊", color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200" };
  return { label: "Needs a Refresh 💡", color: "text-orange-600", bg: "bg-orange-50 border-orange-200" };
}

// Detect dominant color from canvas region
function getDominantColor(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): string {
  const data = ctx.getImageData(x, y, w, h).data;
  let r = 0, g = 0, b = 0, count = 0;
  for (let i = 0; i < data.length; i += 16) {
    r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
  }
  r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);

  const colors: [string, number, number, number][] = [
    ["White", 255, 255, 255], ["Black", 0, 0, 0], ["Brown", 101, 67, 33],
    ["Grey", 128, 128, 128], ["Blue", 0, 0, 255], ["Navy Blue", 0, 0, 128],
    ["Red", 255, 0, 0], ["Green", 0, 128, 0], ["Yellow", 255, 255, 0],
    ["Pink", 255, 192, 203], ["Orange", 255, 165, 0], ["Purple", 128, 0, 128],
    ["Beige", 245, 245, 220], ["Maroon", 128, 0, 0], ["Olive", 128, 128, 0],
  ];
  let closest = "Unknown", minDist = Infinity;
  for (const [name, cr, cg, cb] of colors) {
    const dist = Math.sqrt((r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2);
    if (dist < minDist) { minDist = dist; closest = name; }
  }
  return closest;
}

export default function MagicMirrorPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animRef = useRef<number>(0);
  const modelRef = useRef<any>(null);

  const [active, setActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<OutfitResult | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [modelLoading, setModelLoading] = useState(false);
  const [liveColor, setLiveColor] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadModel = useCallback(async () => {
    if (modelRef.current) return;
    setModelLoading(true);
    try {
      const cocoSsd = await import("@tensorflow-models/coco-ssd");
      await import("@tensorflow/tfjs");
      modelRef.current = await cocoSsd.load();
    } catch (e) {
      console.error("Model load failed:", e);
    } finally {
      setModelLoading(false);
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 640, height: 480 },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);
      setError(null);
      loadModel();
    } catch {
      setError("Camera access denied. Please allow camera permission.");
    }
  }, [loadModel]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
    cancelAnimationFrame(animRef.current);
    setDetections([]);
    setLiveColor("");
  }, []);

  // Real-time detection loop
  useEffect(() => {
    if (!active) return;
    let running = true;

    const detect = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || !running) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Draw mirrored video
      ctx.save();
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      // Run COCO-SSD detection
      if (modelRef.current && video.readyState === 4) {
        try {
          const preds = await modelRef.current.detect(video);
          if (running) setDetections(preds);

          // Draw bounding boxes
          for (const pred of preds) {
            const [x, y, w, h] = pred.bbox;
            const mx = canvas.width - x - w; // mirror x

            ctx.strokeStyle = pred.class === "person" ? "#a855f7" : "#ec4899";
            ctx.lineWidth = 2;
            ctx.strokeRect(mx, y, w, h);

            ctx.fillStyle = pred.class === "person" ? "#a855f7" : "#ec4899";
            ctx.font = "12px Inter, sans-serif";
            ctx.fillText(`${pred.class} ${Math.round(pred.score * 100)}%`, mx + 4, y + 14);

            // Live color from torso area
            if (pred.class === "person" && running) {
              const torsoX = Math.max(0, mx + w * 0.2);
              const torsoY = Math.max(0, y + h * 0.2);
              const torsoW = Math.min(w * 0.6, canvas.width - torsoX);
              const torsoH = Math.min(h * 0.35, canvas.height - torsoY);
              if (torsoW > 10 && torsoH > 10) {
                const color = getDominantColor(ctx, torsoX, torsoY, torsoW, torsoH);
                setLiveColor(color);
              }
            }
          }
        } catch { }
      }

      if (running) animRef.current = requestAnimationFrame(detect);
    };

    animRef.current = requestAnimationFrame(detect);
    return () => { running = false; cancelAnimationFrame(animRef.current); };
  }, [active]);

  useEffect(() => () => stopCamera(), [stopCamera]);
  useEffect(() => () => { if (cooldownRef.current) clearInterval(cooldownRef.current); }, []);

  const analyzeOutfit = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;

    setScanning(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 800));

    // Capture clean frame from video
    const capture = document.createElement("canvas");
    capture.width = video.videoWidth;
    capture.height = video.videoHeight;
    const ctx = capture.getContext("2d");
    if (!ctx) { setScanning(false); return; }
    ctx.drawImage(video, 0, 0);

    capture.toBlob(async (blob) => {
      if (!blob) { setScanning(false); return; }

      const form = new FormData();
      form.append("file", new File([blob], `scan-${Date.now()}.jpg`, { type: "image/jpeg" }));

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/scan/analyze`, {
          method: "POST",
          body: form,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data: OutfitResult = await res.json();
        setResult(data);
      } catch (e) {
        console.error("Scan error:", e);
        // Smart fallback using live TF.js detections
        const hasPerson = detections.some((d) => d.class === "person");
        setResult({
          category: hasPerson ? "T-Shirt" : "Unknown",
          color: liveColor || "Unknown",
          style: "Casual",
          material: "Cotton",
          trend_score: 70,
          viral_probability: 60,
          sustainability_score: 55,
          carbon_footprint: "Medium",
          water_usage: "Very High",
          recyclability: 60,
          forecast_weeks: 5,
          recommendation: "Backend not reachable — showing estimated results. Connect backend for full AI analysis.",
        });
      } finally {
        setScanning(false);
        // 15-second cooldown to avoid rate limit (429)
        setCooldown(15);
        if (cooldownRef.current) clearInterval(cooldownRef.current);
        cooldownRef.current = setInterval(() => {
          setCooldown((prev) => {
            if (prev <= 1) {
              clearInterval(cooldownRef.current!);
              cooldownRef.current = null;
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }, "image/jpeg", 0.95);
  }, [detections, liveColor]);

  const trendInfo = result ? getTrendLabel(result.trend_score) : null;
  const personDetected = detections.some((d) => d.class === "person");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold gradient-text">Magic Mirror</h2>
        <p className="text-gray-500 mt-1 text-sm">
          Real-time ML detection + Gemini Vision AI outfit analysis
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Camera */}
        <div className="space-y-3">
          <div className="relative glass rounded-2xl overflow-hidden bg-gray-900" style={{ aspectRatio: "4/3" }}>
            <video ref={videoRef} className="hidden" playsInline muted />

            {active ? (
              <canvas ref={canvasRef} className="w-full h-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8">
                <Camera size={52} className="text-gray-500" />
                <p className="text-gray-400 text-sm text-center">
                  Start camera — TensorFlow.js will detect you in real time
                </p>
                {error && <p className="text-red-500 text-xs text-center">{error}</p>}
              </div>
            )}

            {/* Live overlays */}
            {active && (
              <div className="absolute top-3 left-3 flex flex-col gap-2">
                {modelLoading && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 text-xs text-yellow-400">
                    <Loader2 size={10} className="animate-spin" /> Loading ML model...
                  </div>
                )}
                {personDetected && !modelLoading && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 text-xs text-green-400">
                    ✓ Person detected
                  </div>
                )}
                {liveColor && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/60 text-xs text-purple-300">
                    🎨 {liveColor}
                  </div>
                )}
              </div>
            )}

            {scanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <div className="text-center space-y-3">
                  <Scan size={36} className="mx-auto text-purple-400 animate-pulse" />
                  <p className="text-white text-sm font-medium">Gemini AI analyzing your outfit...</p>
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {!active ? (
              <button onClick={startCamera}
                className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-medium flex items-center justify-center gap-2 transition-colors">
                <Camera size={16} /> Start Camera
              </button>
            ) : (
              <>
                <button onClick={analyzeOutfit} disabled={scanning || cooldown > 0}
                  className="flex-1 py-3 rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white font-medium flex items-center justify-center gap-2 transition-colors">
                  <Scan size={16} /> {scanning ? "Analyzing..." : cooldown > 0 ? `Wait ${cooldown}s...` : "Scan My Outfit"}
                </button>
                <button onClick={() => { stopCamera(); setResult(null); }}
                  className="py-3 px-4 rounded-xl glass border border-gray-200 text-gray-500 flex items-center gap-2 transition-colors hover:bg-gray-50">
                  <CameraOff size={14} />
                </button>
              </>
            )}
          </div>

          {/* Live detections */}
          {detections.length > 0 && (
            <div className="glass rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-2">TF.js Live Detections</p>
              <div className="flex flex-wrap gap-2">
                {detections.map((d, i) => (
                  <span key={i} className="text-xs px-2 py-1 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                    {d.class} {Math.round(d.score * 100)}%
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div className="space-y-4">
          {!result && !scanning && (
            <div className="glass rounded-2xl h-64 flex flex-col items-center justify-center gap-3 p-8 text-center">
              <Scan size={40} className="text-gray-300" />
              <p className="text-gray-400 text-sm">ML model detects you in real time.<br />Click Scan to get full AI outfit analysis.</p>
            </div>
          )}

          {result && (
            <>
              <div className={`rounded-2xl p-5 border text-center ${trendInfo?.bg}`}>
                <p className="text-xs text-gray-500 mb-1">Your Outfit Rating</p>
                <p className={`text-2xl font-bold ${trendInfo?.color}`}>{trendInfo?.label}</p>
              </div>

              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-500 mb-4">AI Scores</h3>
                <div className="flex justify-around">
                  <ScoreRing score={result.trend_score} label="Trend Score" color="#a855f7" />
                  <ScoreRing score={result.viral_probability} label="Viral %" color="#ec4899" />
                  <ScoreRing score={result.sustainability_score} label="Eco Score"
                    color={result.sustainability_score >= 60 ? "#22c55e" : result.sustainability_score >= 40 ? "#f97316" : "#ef4444"} />
                </div>
              </div>

              <div className="glass rounded-2xl p-5">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">Outfit Detected</h3>
                <div className="flex flex-wrap gap-2">
                  {[result.category, result.color, result.style, result.material].map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs border border-purple-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="glass rounded-2xl p-5 border border-purple-200">
                <h3 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-2">
                  <TrendingUp size={14} className="text-purple-500" /> AI Style Advice
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed">{result.recommendation}</p>
                <p className="text-xs text-gray-400 mt-2">Trend peak in {result.forecast_weeks} weeks</p>
              </div>

              <button onClick={() => setResult(null)}
                className="w-full py-2.5 rounded-xl glass border border-gray-200 hover:border-purple-300 text-gray-500 text-sm flex items-center justify-center gap-2 transition-all hover:bg-gray-50">
                <RefreshCw size={14} /> Scan Again
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
