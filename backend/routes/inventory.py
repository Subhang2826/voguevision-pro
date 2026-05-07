from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from data.fashion_dataset import INVENTORY_DATA, REBALANCE_RECOMMENDATIONS

router = APIRouter()


class RebalanceRecommendation(BaseModel):
    item: str
    from_region: str
    to_region: str
    units: int
    reason: str
    demand_diff_percent: int


class InventoryStatus(BaseModel):
    region: str
    item: str
    stock: int
    demand_score: int
    days_of_supply: int


class RebalancerResponse(BaseModel):
    recommendations: List[RebalanceRecommendation]
    inventory_status: List[InventoryStatus]


@router.get("/rebalancer", response_model=RebalancerResponse)
def get_rebalancer():
    recommendations = [RebalanceRecommendation(**r) for r in REBALANCE_RECOMMENDATIONS]
    inventory_status = [InventoryStatus(**row) for row in INVENTORY_DATA]
    return RebalancerResponse(recommendations=recommendations, inventory_status=inventory_status)
