import os
import json
import random
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List

router = APIRouter()

SYSTEM_PROMPT = """You are VogueBot, an expert AI fashion intelligence assistant for VogueVision Pro — an AI-powered fashion retail platform.

You help retailers and fashion professionals with:
- Fashion trend analysis (what's hot, what's fading, what's going viral on TikTok/Instagram/Pinterest)
- Inventory decisions (when to order, how much, which regions to stock)
- Sustainability & ESG scores (material environmental impact, eco-friendly alternatives)
- Viral probability predictions (which items are likely to spike in the next 30 days)
- Seasonal forecasting and demand velocity analysis
- India-specific regional market insights (Delhi, Mumbai, Punjab, Bengaluru, etc.)

Be sharp, data-driven, and specific. Give actionable recommendations backed by the platform data provided. Use fashion industry terminology naturally. Keep answers concise but insightful — 2-5 sentences max unless a detailed breakdown is needed.

When answering questions about trends, inventory, or sustainability, ALWAYS reference the actual numbers and names from the live platform data section below. Do not invent figures."""


def _build_platform_context() -> str:
    from .trends import get_trend_dashboard
    from .inventory import get_rebalancer
    from .sustainability import MATERIAL_DATA, ALTERNATIVES

    trend_data = get_trend_dashboard()
    inventory_data = get_rebalancer()

    trends_summary = [
        {
            "category": t.category,
            "trend_score": t.current_score,
            "viral_probability_pct": t.viral_probability,
            "platform_breakdown": t.platform_breakdown,
        }
        for t in trend_data.top_trends
    ]

    rebalance_recs = [
        {
            "item": r.item,
            "move_from": r.from_region,
            "move_to": r.to_region,
            "units": r.units,
            "reason": r.reason,
            "demand_diff_pct": r.demand_diff_percent,
        }
        for r in inventory_data.recommendations
    ]

    # Top 12 inventory items by demand score
    top_inventory = sorted(
        inventory_data.inventory_status, key=lambda x: x.demand_score, reverse=True
    )[:12]
    inventory_snapshot = [
        {
            "region": s.region,
            "item": s.item,
            "stock_units": s.stock,
            "demand_score": s.demand_score,
            "days_of_supply": s.days_of_supply,
        }
        for s in top_inventory
    ]

    sustainability_profiles = {
        material: {
            "esg_score": data["score"],
            "carbon_footprint": data["carbon"],
            "water_usage": data["water"],
            "recyclability_pct": data["recycle"],
            "ethical_rating": "A" if data["score"] >= 80 else "B" if data["score"] >= 60 else "C" if data["score"] >= 40 else "D",
            "eco_alternatives": ALTERNATIVES.get(material, []),
        }
        for material, data in MATERIAL_DATA.items()
    }

    return f"""
## LIVE PLATFORM DATA — use these exact figures when answering questions

### Viral Alerts (real-time)
{chr(10).join(f"- {a}" for a in trend_data.viral_alerts)}

### Sentiment Pulse
Positive: {trend_data.sentiment_pulse.get('positive')}% | Neutral: {trend_data.sentiment_pulse.get('neutral')}% | Negative: {trend_data.sentiment_pulse.get('negative')}%

### Trending Categories
{json.dumps(trends_summary, indent=2)}

### Inventory Rebalancing Recommendations
{json.dumps(rebalance_recs, indent=2)}

### High-Demand Inventory Snapshot
{json.dumps(inventory_snapshot, indent=2)}

### Sustainability Material Profiles
{json.dumps(sustainability_profiles, indent=2)}
"""


FALLBACK_POOL = [
    "Neon Green and Y2K silhouettes are dominating TikTok right now — viral probability at 88%. Order limited stock this week to ride the peak before it fades in ~4 weeks.",
    "Oversized Hoodies show 40% higher demand velocity in Punjab vs Delhi. Move 200 units from Delhi warehouse to Punjab stores before the weekend stockout hits.",
    "Synthetic blends score 25/100 on ESG. Switching to GOTS-certified organic cotton or recycled rPET pushes you to B-rating and unlocks a 15% eco-premium in pricing.",
    "Cargo pants are in sustained growth — 3 consecutive quarters of positive momentum. Bengaluru and Mumbai are top demand regions. Safe for bulk ordering.",
    "Gen-Z consumers cross-reference sustainability scores before buying. B+ rated collections see 18% longer browse sessions and 12% higher D2C conversion.",
    "For max ROI: prioritize viral-probability >75% items with moderate stock. Viral trends burn bright and fade fast — typically 3-6 week windows.",
    "Blazer sets are seeing a corporate-casual crossover — highest demand Mon–Wed in Delhi NCR and Bengaluru tech districts. Trend score: 78, stable for 8+ weeks.",
    "Cottagecore is peaking at 78 on the Trend-o-Meter. Steady Tier-2 city demand makes it a reliable filler SKU for the next 6 weeks.",
]


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: List[Message]


class ChatResponse(BaseModel):
    reply: str
    source: str


@router.get("/test")
def test_gemini():
    api_key = os.getenv("GEMINI_API_KEY", "")
    if not api_key or api_key == "your_gemini_api_key_here":
        return {"status": "error", "reason": "GEMINI_API_KEY not set in .env"}
    try:
        from google import genai
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemma-4-31b-it",
            contents="Say hello in one word."
        )
        return {"status": "ok", "reply": response.text, "key_prefix": api_key[:10] + "..."}
    except Exception as e:
        return {"status": "error", "reason": str(e)}


@router.post("/message", response_model=ChatResponse)
async def chat(request: ChatRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()

    if api_key and api_key != "your_gemini_api_key_here":
        try:
            from google import genai
            from google.genai import types

            client = genai.Client(api_key=api_key)

            # Inject live platform data into system context
            platform_context = _build_platform_context()
            full_system_prompt = SYSTEM_PROMPT + "\n\n" + platform_context

            messages = [m for m in request.messages if m.role in ("user", "assistant")]
            contents = [
                types.Content(
                    role="user" if m.role == "user" else "model",
                    parts=[types.Part(text=m.content)]
                )
                for m in messages
            ]

            response = client.models.generate_content(
                model="gemma-4-31b-it",
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=full_system_prompt,
                    max_output_tokens=500,
                )
            )
            return ChatResponse(reply=response.text, source="gemini")

        except Exception as e:
            print(f"Gemini error: {e}")

    return ChatResponse(
        reply=random.choice(FALLBACK_POOL),
        source="mock",
    )
