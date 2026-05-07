"use client";

import { useRef, useState } from "react";
import { Send, Bot, User, Loader2, Sparkles, Zap } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
  source?: "gemini" | "mock";
}

const SUGGESTIONS = [
  "What should I stock for the viral peak?",
  "Which regions need inventory rebalancing?",
  "What's trending on TikTok this week?",
  "Compare sustainability of cotton vs recycled fiber",
  "When will Neon Green peak and fade?",
  "Best strategy for Y2K collection this season?",
];

const OFFLINE_FALLBACKS = [
  "Neon Green and Y2K silhouettes are dominating TikTok right now — viral probability at 88%. Order limited stock this week to ride the peak before it fades in ~4 weeks.",
  "Oversized Hoodies show 40% higher demand velocity in Punjab vs Delhi. Move 200 units from Delhi warehouse to Punjab stores before the weekend stockout hits.",
  "Synthetic blends score 25/100 on ESG. Switching to GOTS-certified organic cotton or recycled rPET pushes you to B-rating and unlocks a 15% eco-premium in pricing.",
  "Cargo pants are in a sustained growth phase — 3 consecutive quarters of positive momentum. Bengaluru and Mumbai are top demand regions. Safe for bulk ordering.",
  "Gen-Z consumers cross-reference sustainability scores before buying. B+ rated collections see 18% longer browse sessions and 12% higher D2C conversion.",
  "For max ROI: prioritize viral-probability >75% items with moderate stock. Viral trends burn bright and fade fast — typically 3-6 week windows.",
  "Blazer sets are seeing a corporate-casual crossover — highest demand Mon–Wed in Delhi NCR and Bengaluru tech districts. Trend score: 78, stable for 8+ weeks.",
  "Cottagecore is peaking at 78 on the Trend-o-Meter. Not viral, but steady Tier-2 city demand makes it a reliable filler SKU for 6 more weeks.",
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm VogueBot — your AI fashion intelligence assistant. Ask me anything about trends, inventory decisions, sustainability scores, or viral predictions!",
      source: "gemini",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isLive, setIsLive] = useState<boolean | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async (text?: string) => {
    const msg = text ?? input.trim();
    if (!msg) return;

    const updated: Message[] = [...messages, { role: "user", content: msg }];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/api/chatbot/message`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.map(({ role, content }) => ({ role, content })),
        }),
      });

      if (!res.ok) throw new Error("API error");

      const data = await res.json();
      const live = data.source === "gemini";
      setIsLive(live);
      setMessages([...updated, { role: "assistant", content: data.reply, source: data.source }]);
    } catch {
      // Backend not running — use varied offline fallback
      const randomReply = OFFLINE_FALLBACKS[Math.floor(Math.random() * OFFLINE_FALLBACKS.length)];
      setIsLive(false);
      setMessages([...updated, { role: "assistant", content: randomReply, source: "mock" }]);
    } finally {
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-132px)]">
      {/* Header */}
      <div className="mb-5 flex items-start justify-between">
        <div>
          <h2 className="text-3xl font-bold gradient-text">VogueBot</h2>
          <p className="text-gray-500 mt-1 text-sm">Gemini-powered fashion intelligence assistant</p>
        </div>
        {isLive !== null && (
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${isLive
              ? "bg-green-50 border-green-300 text-green-700"
              : "bg-yellow-50 border-yellow-300 text-yellow-700"
            }`}>
            {isLive ? (
              <><Sparkles size={12} /> Live Gemini AI</>
            ) : (
              <><Zap size={12} /> Offline Mode</>
            )}
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 pb-4 pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-3 ${m.role === "user" ? "flex-row-reverse" : ""}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${m.role === "assistant" ? "bg-purple-600" : "bg-pink-600"
              }`}>
              {m.role === "assistant" ? <Bot size={16} className="text-white" /> : <User size={16} className="text-white" />}
            </div>
            <div className="flex flex-col gap-1 max-w-lg">
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${m.role === "assistant"
                  ? "glass text-gray-800"
                  : "bg-purple-600 text-white"
                }`}>
                {m.content}
              </div>
              {m.role === "assistant" && m.source && (
                <span className={`text-[10px] px-2 ${m.source === "gemini" ? "text-green-600" : "text-gray-400"}`}>
                  {m.source === "gemini" ? "✦ Gemini AI" : "⚡ offline"}
                </span>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-purple-600 shrink-0">
              <Bot size={16} className="text-white" />
            </div>
            <div className="glass px-4 py-3 rounded-2xl flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-purple-500" />
              <span className="text-xs text-gray-500">VogueBot is thinking...</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {SUGGESTIONS.map((s) => (
            <button key={s} onClick={() => send(s)}
              className="text-xs px-3 py-2 rounded-full glass border border-gray-200 text-gray-600 hover:text-purple-600 hover:border-purple-300 transition-all">
              {s}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="glass rounded-2xl p-2 flex gap-2 border border-gray-200">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="Ask about trends, inventory, sustainability..."
          className="flex-1 bg-transparent px-4 py-2 text-sm text-gray-800 placeholder:text-gray-400 outline-none"
        />
        <button
          onClick={() => send()}
          disabled={!input.trim() || loading}
          className="w-10 h-10 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-30 flex items-center justify-center transition-colors"
        >
          <Send size={16} className="text-white" />
        </button>
      </div>
    </div>
  );
}
