import os
import re
import json
import random
from fastapi import APIRouter, File, UploadFile, HTTPException
from pydantic import BaseModel

try:
    from PIL import Image
    HAS_PIL = True
except ImportError:
    HAS_PIL = False

router = APIRouter()

carbon_map = {"Cotton": "Medium", "Recycled Fiber": "Very Low", "Linen": "Low",
              "Silk": "Medium", "Wool": "Medium", "Denim": "High",
              "Polyester": "High", "Synthetic Blend": "Very High", "Nylon": "High"}
water_map = {"Cotton": "Very High", "Recycled Fiber": "Low", "Linen": "Medium",
             "Silk": "High", "Wool": "High", "Denim": "Very High",
             "Polyester": "Low", "Synthetic Blend": "Medium", "Nylon": "Medium"}
recycle_map = {"Cotton": 60, "Recycled Fiber": 90, "Linen": 70, "Silk": 50,
               "Wool": 65, "Denim": 45, "Polyester": 30, "Synthetic Blend": 20, "Nylon": 25}
sustain_map = {"Cotton": 55, "Recycled Fiber": 88, "Linen": 78, "Silk": 50,
               "Wool": 58, "Denim": 30, "Polyester": 35, "Synthetic Blend": 25, "Nylon": 30}


class ScanResult(BaseModel):
    category: str
    color: str
    style: str
    material: str
    trend_score: int
    viral_probability: int
    sustainability_score: int
    carbon_footprint: str
    water_usage: str
    recyclability: int
    forecast_weeks: int
    recommendation: str


GEMINI_PROMPT = """Look very carefully at the clothing in this image. Identify exactly what the person is wearing.

IMPORTANT DISTINCTIONS:
- A T-SHIRT has no hood, no zipper, short or long sleeves, plain neckline
- A HOODIE has a visible hood at the back/neck, often has a front pocket or zipper
- If you see NO hood and NO zipper, it is a T-Shirt (possibly Oversized T-Shirt or Full Sleeve T-Shirt)
- Shorts are loose bottom wear above the knee
- Look at the actual garment features, not assumptions

Return ONLY a raw JSON object (no markdown, no code blocks, no explanation):
{
  "category": "exact clothing item (e.g. Oversized T-Shirt, Full Sleeve T-Shirt, Shorts, Hoodie, Crop Top, Denim Jacket, Cargo Pants, etc.)",
  "color": "dominant color of the top garment (e.g. Brown, White, Black, Navy Blue, Grey, etc.)",
  "style": "fashion style (Casual, Streetwear, Y2K, Athleisure, Formal, Minimalist, Boho, etc.)",
  "material": "most likely fabric (Cotton, Polyester, Denim, Linen, Synthetic Blend, Wool, Silk, Recycled Fiber, Nylon)",
  "trend_score": <integer 0-100, how trendy is this outfit in 2026 India fashion scene>,
  "viral_probability": <integer 0-100, chance this outfit goes viral on TikTok/Instagram Reels>,
  "forecast_weeks": <integer 2-10, weeks this style stays relevant>,
  "style_advice": "personalized advice about THIS specific outfit — what works well and what to add/change"
}"""


async def analyze_with_gemini(image_bytes: bytes) -> dict | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        print("No GEMINI_API_KEY found in .env")
        return None

    try:
        from google import genai
        from google.genai import types
        import asyncio

        client = genai.Client(api_key=api_key)

        response = await asyncio.to_thread(
            client.models.generate_content,
            model="gemma-4-31b-it",
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type="image/jpeg"),
                types.Part.from_text(text=GEMINI_PROMPT),
            ],
            config=types.GenerateContentConfig(
                max_output_tokens=500,
                temperature=0.2,
            ),
        )

        text = response.text.strip()
        print(f"Gemma response: {text[:300]}")

        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text.strip())
        result = json.loads(text)
        print(f"Gemma parsed OK: {result}")
        return result

    except Exception as e:
        print(f"Gemma error: {type(e).__name__}: {e}")
        return None


@router.post("/analyze", response_model=ScanResult)
async def analyze_garment(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    contents = await file.read()

    # Try real Gemini vision analysis first
    gemini_data = await analyze_with_gemini(contents)

    if gemini_data:
        category = gemini_data.get("category", "T-Shirt")
        color = gemini_data.get("color", "Unknown")
        style = gemini_data.get("style", "Casual")
        material = gemini_data.get("material", "Cotton")
        trend_score = int(gemini_data.get("trend_score", 65))
        viral_probability = int(gemini_data.get("viral_probability", 50))
        forecast_weeks = int(gemini_data.get("forecast_weeks", 4))
        style_advice = gemini_data.get("style_advice", "")

        sustainability_score = sustain_map.get(material, 50)
        recyclability = recycle_map.get(material, 50)
        carbon = carbon_map.get(material, "Medium")
        water = water_map.get(material, "Medium")

        recommendation = (
            f"{style_advice} Trend peak expected in {forecast_weeks} weeks."
            if style_advice
            else _generate_recommendation(trend_score, viral_probability, sustainability_score, forecast_weeks)
        )

        return ScanResult(
            category=category, color=color, style=style, material=material,
            trend_score=trend_score, viral_probability=viral_probability,
            sustainability_score=sustainability_score,
            carbon_footprint=carbon, water_usage=water,
            recyclability=recyclability, forecast_weeks=forecast_weeks,
            recommendation=recommendation,
        )

    # Fallback: random mock
    seed = sum(contents[:100]) % 100
    random.seed(seed)
    material = random.choice(list(carbon_map.keys()))
    trend_score = random.randint(55, 92)
    viral_probability = random.randint(40, 88)
    forecast_weeks = random.randint(2, 8)
    sustainability_score = sustain_map.get(material, 50)

    return ScanResult(
        category=random.choice(["T-Shirt", "Hoodie", "Shorts", "Denim Jacket", "Cargo Pants"]),
        color=random.choice(["Brown", "Black", "White", "Blue", "Grey"]),
        style=random.choice(["Casual", "Streetwear", "Athleisure"]),
        material=material,
        trend_score=trend_score,
        viral_probability=viral_probability,
        sustainability_score=sustainability_score,
        carbon_footprint=carbon_map.get(material, "Medium"),
        water_usage=water_map.get(material, "Medium"),
        recyclability=recycle_map.get(material, 50),
        forecast_weeks=forecast_weeks,
        recommendation=_generate_recommendation(trend_score, viral_probability, sustainability_score, forecast_weeks),
    )


def _generate_recommendation(trend: int, viral: int, sustain: int, weeks: int) -> str:
    if viral > 80 and trend > 85:
        return f"Your outfit is fire! This look has viral potential — you're ahead of the curve. Trend peak in {weeks} weeks."
    elif trend > 70:
        return f"Solid trendy outfit! This style is performing well. You'll be on-trend for the next {weeks} weeks."
    elif sustain < 40:
        return f"Nice fit! Consider switching to sustainable fabrics — same style, better eco score. Trend stays relevant for {weeks} weeks."
    else:
        return f"Comfortable and classic. Add a statement accessory to boost your trend score. Style stays relevant for {weeks} weeks."
