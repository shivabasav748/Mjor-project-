from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from database import Base, engine
import models  # noqa: F401 - ensures models are registered before create_all

from routers import (
    auth_router,
    company_router,
    chat_router,
    market_router,
    dashboard_router,
    growth_router,
    quickhand_router,
)

# Allow Python to find the ML folder
import sys
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parents[1]

if str(PROJECT_ROOT) not in sys.path:
    sys.path.append(str(PROJECT_ROOT))

from ml.scripts.viability_model import predict_viability


# Create database tables
Base.metadata.create_all(bind=engine)


# Create FastAPI application
app = FastAPI(title="VentureIQ API")


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this before deploying for real
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Existing routers
app.include_router(auth_router.router)
app.include_router(company_router.router)
app.include_router(chat_router.router)
app.include_router(market_router.router)
app.include_router(dashboard_router.router)
app.include_router(growth_router.router)
app.include_router(quickhand_router.router)


# --------------------------------
# Health Check
# --------------------------------

@app.get("/api/health")
def health():
    return {
        "status": "ok"
    }


# --------------------------------
# Startup Viability Prediction
# --------------------------------

class ViabilityRequest(BaseModel):
    age_first_funding_year: float
    age_last_funding_year: float
    age_first_milestone_year: float
    age_last_milestone_year: float
    relationships: int
    funding_rounds: int
    funding_total_usd: float
    milestones: int
    category_code: str
    has_VC: int
    has_angel: int
    has_roundA: int
    has_roundB: int
    has_roundC: int
    has_roundD: int
    avg_participants: float
    is_top500: int


@app.post("/api/viability/predict")
def predict_startup_viability(request: ViabilityRequest):

    # Convert request into a dictionary
    startup_data = request.model_dump()

    # Extract category
    category_code = startup_data.pop("category_code")

    # Convert category into the one-hot encoded feature
    if category_code:
        startup_data[f"category_code_{category_code}"] = 1

    # Get ML prediction
    result = predict_viability(startup_data)

    # Return clean JSON response
    return {
    "success": True,
    "viability_score": float(result["viability_score"]),
    "success_probability": float(result["success_probability"]),
    "positive_factors": result["positive_factors"],
    "negative_factors": result["negative_factors"],
}