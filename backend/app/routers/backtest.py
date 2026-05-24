import json
import asyncio
import uuid
from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from ..models.strategy import BacktestRequest
from ..utils.redis_client import get_redis, publish_progress

router = APIRouter()


@router.get("/api/backtest/results/{strategy_id}")
async def get_backtest_results(strategy_id: str):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        results = await db.backtestresult.find_many(
            where={"strategyId": strategy_id},
            order={"createdAt": "desc"},
        )
        return [
            {
                "id": r.id,
                "total_return": r.totalReturn,
                "sharpe_ratio": r.sharpeRatio,
                "max_drawdown": r.maxDrawdown,
                "win_rate": r.winRate,
                "num_trades": r.numTrades,
                "equity_curve": json.loads(r.equityCurve),
                "trade_log": json.loads(r.tradeLog),
                "parameters_used": json.loads(r.parametersUsed),
                "generated_code": r.generatedCode,
                "created_at": str(r.createdAt),
            }
            for r in results
        ]
    finally:
        await db.disconnect()


@router.post("/api/backtest")
async def submit_backtest(req: BacktestRequest):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        strategy = await db.strategy.find_first(where={"id": req.strategy_id})
        if not strategy:
            raise HTTPException(status_code=404, detail="Strategy not found")
    finally:
        await db.disconnect()

    job_id = str(uuid.uuid4())
    asyncio.create_task(_run_backtest(job_id, req.strategy_id, req.initial_capital))
    return {"job_id": job_id, "status": "queued"}


@router.get("/api/backtest/{job_id}/stream")
async def stream_backtest(job_id: str):
    async def event_stream():
        r = get_redis()
        pubsub = r.pubsub()
        channel = f"job:{job_id}:progress"
        pubsub.subscribe(channel)
        try:
            loop = asyncio.get_event_loop()
            while True:
                message = await loop.run_in_executor(None, pubsub.get_message, True, 1.0)
                if message is None:
                    continue
                if message["type"] == "message":
                    data = message["data"].decode("utf-8")
                    yield f"data: {data}\n\n"
                    parsed = json.loads(data)
                    if parsed.get("status") in ("completed", "failed"):
                        break
        finally:
            pubsub.unsubscribe(channel)
            pubsub.close()

    return StreamingResponse(event_stream(), media_type="text/event-stream")


async def _run_backtest(job_id: str, strategy_id: str, initial_capital: float = 100_000):
    from prisma import Prisma
    from ..workers.vectorbt_runner import run_backtest as run_bt
    from ..utils.data_hydrator import fetch_market_data

    try:
        db = Prisma()
        await db.connect()
        strategy = await db.strategy.find_first(where={"id": strategy_id})
        await db.disconnect()

        if not strategy:
            raise ValueError(f"Strategy {strategy_id} not found")

        strategy_dict = {
            "_timeframe": strategy.timeframe,
            "indicator_config": json.loads(strategy.indicatorConfig),
            "entry_rule": json.loads(strategy.entryRule),
            "exit_rule": json.loads(strategy.exitRule),
            "sizing_config": json.loads(strategy.sizingConfig),
            "slippage_model": strategy.slippageModel,
            "commission_per_trade": strategy.commissionPerTrade,
        }

        data_uri = fetch_market_data(strategy.asset, strategy.timeframe)
        publish_progress(job_id, 5, "Data fetched, running backtest")

        loop = asyncio.get_event_loop()
        result = await loop.run_in_executor(
            None,
            run_bt,
            strategy_dict,
            data_uri,
            initial_capital,
            job_id,
        )

        r = get_redis()
        r.publish(
            f"job:{job_id}:progress",
            json.dumps({"pct": 100, "stage": "Complete", "status": "completed"}),
        )

        _store_result(strategy_id, result)

    except Exception as e:
        r = get_redis()
        r.publish(
            f"job:{job_id}:progress",
            json.dumps({"pct": 0, "stage": "Error", "status": "failed", "error": str(e)}),
        )


def _store_result(strategy_id: str, result: dict):
    from prisma import Prisma

    async def _():
        db = Prisma()
        await db.connect()
        try:
            await db.backtestresult.create(
                data={
                    "strategyId": strategy_id,
                    "strategyVersion": result.get("strategy_version", 1),
                    "totalReturn": result["total_return"],
                    "sharpeRatio": result["sharpe_ratio"],
                    "maxDrawdown": result["max_drawdown"],
                    "winRate": result["win_rate"],
                    "numTrades": result["num_trades"],
                    "equityCurve": json.dumps(result["equity_curve"]),
                    "tradeLog": json.dumps(result["trade_log"]),
                    "parametersUsed": json.dumps(result["parameters_used"]),
                    "generatedCode": result.get("generated_code", ""),
                }
            )
        finally:
            await db.disconnect()

    asyncio.create_task(_())
