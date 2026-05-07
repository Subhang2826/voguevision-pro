from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from data.fashion_dataset import CATEGORY_TRENDS, TREND_WEEKS, VIRAL_ALERTS, SENTIMENT_PULSE

router = APIRouter()


class TrendPoint(BaseModel):
    week: str
    score: int


class CategoryTrend(BaseModel):
    category: str
    current_score: int
    viral_probability: int
    trend_data: List[TrendPoint]
    platform_breakdown: dict


class TrendDashboard(BaseModel):
    top_trends: List[CategoryTrend]
    sentiment_pulse: dict
    viral_alerts: List[str]


@router.get("/dashboard", response_model=TrendDashboard)
def get_trend_dashboard():
    top_trends = [
        CategoryTrend(
            category=cat["category"],
            current_score=cat["current_score"],
            viral_probability=cat["viral_probability"],
            trend_data=[TrendPoint(week=w, score=s) for w, s in zip(TREND_WEEKS, cat["trend_data"])],
            platform_breakdown=cat["platform_breakdown"],
        )
        for cat in CATEGORY_TRENDS
    ]

    return TrendDashboard(
        top_trends=top_trends,
        sentiment_pulse=SENTIMENT_PULSE,
        viral_alerts=VIRAL_ALERTS,
    )


@router.get("/category/{category}")
def get_category_trend(category: str):
    match = next((c for c in CATEGORY_TRENDS if c["category"].lower() == category.lower()), CATEGORY_TRENDS[0])
    return {
        "category": match["category"],
        "current_score": match["current_score"],
        "viral_probability": match["viral_probability"],
        "forecast_peak_weeks": 3,
        "top_brands": match["top_brands"],
        "price_range": match["price_range"],
        "trend_data": [{"week": w, "score": s} for w, s in zip(TREND_WEEKS, match["trend_data"])],
    }
