from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
import pydantic
from typing import List, Optional
import os

from services.inventory import InventoryService
from services.warehouse import WarehouseService
from services.shipment import ShipmentService
from services.recommendation import RecommendationService
from services.forecast import ForecastService
from services.chat import ChatService

app = FastAPI(title="InventoryIQ AI Decision Intelligence API", version="1.0.0")

# CORS setup to allow the frontend to call the API directly
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In development, allow requests from anywhere
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessage(pydantic.BaseModel):
    role: str
    content: str

class ChatRequest(pydantic.BaseModel):
    messages: List[ChatMessage]
    session_id: Optional[str] = "default_session"

@app.get("/api/health")
async def health():
    return {"status": "healthy", "ollama_model": ChatService.detect_ollama_model()}

@app.get("/api/inventory")
async def get_inventory():
    return InventoryService.get_all_products()

@app.get("/api/inventory/low-stock")
async def get_low_stock():
    return InventoryService.get_low_stock_products()

@app.get("/api/inventory/valuation")
async def get_valuation():
    return InventoryService.get_inventory_valuation()

@app.get("/api/warehouses")
async def get_warehouses():
    return WarehouseService.get_all_warehouses()

@app.get("/api/shipments")
async def get_shipments():
    return ShipmentService.get_all_shipments()

@app.get("/api/shipments/delayed")
async def get_delayed_shipments():
    return ShipmentService.get_delayed_shipments()

@app.get("/api/recommendations")
async def get_recommendations():
    return RecommendationService.get_all_recommendations()

@app.get("/api/forecast")
async def get_forecast(product: str = "Laptops"):
    return ForecastService.predict_demand(product)

@app.post("/api/chat")
async def chat(req: ChatRequest):
    session_id = req.session_id or "default_session"
    user_query = req.messages[-1].content if req.messages else ""
    
    # Store history context in memory excluding the last message
    history = ChatService.get_session_history(session_id)
    history.clear()
    for msg in req.messages[:-1]:
        history.append({"role": msg.role, "content": msg.content})

    # Return streamed text tokens
    return StreamingResponse(
        ChatService.generate_response_stream(session_id, user_query),
        media_type="text/event-stream"
    )

@app.post("/api/chat/clear")
async def clear_chat(body: dict):
    session_id = body.get("session_id", "default_session")
    ChatService.clear_session(session_id)
    return {"status": "cleared"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
