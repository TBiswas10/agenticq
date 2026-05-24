import json
from fastapi import APIRouter, HTTPException
from ..models.strategy import StrategyCreate, StrategyUpdate

router = APIRouter()


@router.post("/api/strategies")
async def create_strategy(req: StrategyCreate):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        strategy = await db.strategy.create(
            data={
                "userId": "default",
                "name": req.name,
                "asset": req.asset,
                "timeframe": req.timeframe.value,
                "status": "DRAFT",
                "indicatorConfig": json.dumps(req.indicator_config.model_dump()),
                "entryRule": json.dumps(req.entry_rule.model_dump()),
                "exitRule": json.dumps(req.exit_rule.model_dump()),
                "sizingConfig": json.dumps(req.sizing_config.model_dump()),
                "slippageModel": req.slippage_model.value,
                "commissionPerTrade": req.commission_per_trade,
            }
        )
        return {"id": strategy.id, "name": strategy.name, "status": "created"}
    finally:
        await db.disconnect()


@router.get("/api/strategies")
async def list_strategies():
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        strategies = await db.strategy.find_many()
        return [
            {
                "id": s.id,
                "name": s.name,
                "asset": s.asset,
                "timeframe": s.timeframe,
                "status": s.status,
                "version": s.version,
            }
            for s in strategies
        ]
    finally:
        await db.disconnect()


@router.get("/api/strategies/{strategy_id}")
async def get_strategy(strategy_id: str):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        strategy = await db.strategy.find_first(
            where={"id": strategy_id},
        )
        if not strategy:
            raise HTTPException(status_code=404, detail="Strategy not found")
        return {
            "id": strategy.id,
            "name": strategy.name,
            "asset": strategy.asset,
            "timeframe": strategy.timeframe,
            "status": strategy.status,
            "indicator_config": json.loads(strategy.indicatorConfig),
            "entry_rule": json.loads(strategy.entryRule),
            "exit_rule": json.loads(strategy.exitRule),
            "sizing_config": json.loads(strategy.sizingConfig),
            "slippage_model": strategy.slippageModel,
            "commission_per_trade": strategy.commissionPerTrade,
            "version": strategy.version,
        }
    finally:
        await db.disconnect()


@router.delete("/api/strategies/{strategy_id}")
async def delete_strategy(strategy_id: str):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        existing = await db.strategy.find_first(where={"id": strategy_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Strategy not found")
        await db.backtestresult.delete_many(where={"strategyId": strategy_id})
        await db.strategy.delete(where={"id": strategy_id})
        return {"status": "deleted"}
    finally:
        await db.disconnect()


@router.patch("/api/strategies/{strategy_id}")
async def update_strategy(strategy_id: str, req: StrategyUpdate):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        existing = await db.strategy.find_first(where={"id": strategy_id})
        if not existing:
            raise HTTPException(status_code=404, detail="Strategy not found")

        updates = {"version": existing.version + 1}
        if req.indicator_config:
            updates["indicatorConfig"] = json.dumps(req.indicator_config.model_dump())
        if req.entry_rule:
            updates["entryRule"] = json.dumps(req.entry_rule.model_dump())
        if req.exit_rule:
            updates["exitRule"] = json.dumps(req.exit_rule.model_dump())
        if req.sizing_config:
            updates["sizingConfig"] = json.dumps(req.sizing_config.model_dump())
        if req.slippage_model:
            updates["slippageModel"] = req.slippage_model.value
        if req.commission_per_trade is not None:
            updates["commissionPerTrade"] = req.commission_per_trade

        updated = await db.strategy.update(
            where={"id": strategy_id},
            data=updates,
        )
        return {"id": updated.id, "version": updated.version, "status": "updated"}
    finally:
        await db.disconnect()
