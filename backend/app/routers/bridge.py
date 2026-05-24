from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class AlpacaTestRequest(BaseModel):
    api_key: str
    secret_key: str


@router.post("/api/bridge/test")
async def test_alpaca_connection(req: AlpacaTestRequest):
    from alpaca.trading.client import TradingClient

    if not req.api_key or not req.secret_key:
        raise HTTPException(status_code=400, detail="API key and secret key are required")

    try:
        client = TradingClient(req.api_key, req.secret_key, paper=True)
        account = client.get_account()
        return {
            "status": "connected",
            "account_id": account.id,
            "account_number": account.account_number,
            "buying_power": float(account.buying_power),
            "cash": float(account.cash),
            "portfolio_value": float(account.portfolio_value),
            "pattern_day_trader": account.pattern_day_trader_check,
            "trading_status": "active" if account.status == "ACTIVE" else account.status,
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Connection failed: {str(e)}")
