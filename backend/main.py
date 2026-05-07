from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import scan, trends, chatbot, inventory, sustainability

app = FastAPI(title="VogueVision Pro API", version="3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scan.router, prefix="/api/scan", tags=["scan"])
app.include_router(trends.router, prefix="/api/trends", tags=["trends"])
app.include_router(chatbot.router, prefix="/api/chatbot", tags=["chatbot"])
app.include_router(inventory.router, prefix="/api/inventory", tags=["inventory"])
app.include_router(sustainability.router, prefix="/api/sustainability", tags=["sustainability"])


@app.get("/")
def root():
    return {"status": "VogueVision Pro API v3.0 running"}
