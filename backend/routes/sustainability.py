from fastapi import APIRouter
from pydantic import BaseModel
from data.fashion_dataset import SUSTAINABILITY_DATA

router = APIRouter()


class SustainabilityReport(BaseModel):
    overall_score: int
    carbon_footprint: str
    water_usage: str
    recyclability: int
    ethical_rating: str
    alternatives: list
    badges: list


# Keep legacy key mapping for scan.py compatibility
MATERIAL_DATA = {
    mat: {
        "score": d["score"],
        "carbon": d["carbon"],
        "water": d["water"],
        "recycle": d["recycle"],
    }
    for mat, d in SUSTAINABILITY_DATA.items()
}

ALTERNATIVES = {mat: d["alternatives"] for mat, d in SUSTAINABILITY_DATA.items()}


@router.get("/report")
def get_sustainability_report(material: str = "cotton"):
    key = material.lower().replace(" ", "_").replace("(", "").replace(")", "").replace("/", "_")
    data = SUSTAINABILITY_DATA.get(key) or SUSTAINABILITY_DATA.get(material.lower()) or SUSTAINABILITY_DATA["cotton"]

    return SustainabilityReport(
        overall_score=data["score"],
        carbon_footprint=data["carbon"],
        water_usage=data["water"],
        recyclability=data["recycle"],
        ethical_rating=data["rating"],
        alternatives=data["alternatives"],
        badges=data["badges"],
    )


@router.get("/materials")
def list_materials():
    return [
        {
            "id": mat,
            "label": d["label"],
            "score": d["score"],
            "rating": d["rating"],
            "badges": d["badges"],
            "certifications": d.get("certifications", []),
        }
        for mat, d in SUSTAINABILITY_DATA.items()
    ]
