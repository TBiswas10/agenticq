import json
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..utils.redis_client import get_redis

router = APIRouter()


class AlpacaTradeRequest(BaseModel):
    api_key: str
    secret_key: str
    symbol: str
    side: str
    qty: float
    strategy_id: str | None = None


@router.post("/api/paper/trade")
async def place_paper_trade(req: AlpacaTradeRequest):
    from alpaca.trading.client import TradingClient
    from alpaca.trading.requests import MarketOrderRequest
    from alpaca.trading.enums import OrderSide, TimeInForce

    r = get_redis()
    if r.get("global:halted") == b"true":
        raise HTTPException(status_code=503, detail="Trading is globally halted")

    if not req.api_key or not req.secret_key:
        raise HTTPException(status_code=400, detail="Alpaca API keys not configured")

    try:
        client = TradingClient(req.api_key, req.secret_key, paper=True)

        side = OrderSide.BUY if req.side.upper() == "BUY" else OrderSide.SELL
        order = MarketOrderRequest(
            symbol=req.symbol,
            qty=req.qty,
            side=side,
            time_in_force=TimeInForce.DAY,
        )

        filled = client.submit_order(order)
        return {
            "status": "filled",
            "order_id": filled.id,
            "symbol": filled.symbol,
            "side": filled.side,
            "filled_qty": filled.filled_qty,
            "filled_avg_price": filled.filled_avg_price,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Paper trade failed: {str(e)}")
