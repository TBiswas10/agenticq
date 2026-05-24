from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter()


class BrokerConfigInput(BaseModel):
    broker: str
    label: str
    api_key: str
    secret_key: str
    is_live: bool = False


class BrokerConfigUpdate(BaseModel):
    api_key: str | None = None
    secret_key: str | None = None
    is_live: bool | None = None


@router.get("/api/bridge/config")
async def list_bridge_configs():
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        configs = await db.bridgeconfig.find_many()
        return [
            {
                "broker": c.broker,
                "label": c.label,
                "api_key": c.apiKey,
                "secret_key": c.secretKey,
                "is_live": c.isLive,
            }
            for c in configs
        ]
    finally:
        await db.disconnect()


@router.put("/api/bridge/config/{broker}")
async def upsert_bridge_config(broker: str, req: BrokerConfigInput):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        existing = await db.bridgeconfig.find_first(where={"broker": broker})
        data = {
            "label": req.label,
            "apiKey": req.api_key,
            "secretKey": req.secret_key,
            "isLive": req.is_live,
        }
        if existing:
            await db.bridgeconfig.update(where={"broker": broker}, data=data)
        else:
            await db.bridgeconfig.create(data={"broker": broker, **data})
        return {"status": "saved", "broker": broker}
    finally:
        await db.disconnect()


@router.delete("/api/bridge/config/{broker}")
async def delete_bridge_config(broker: str):
    from prisma import Prisma

    db = Prisma()
    await db.connect()
    try:
        existing = await db.bridgeconfig.find_first(where={"broker": broker})
        if not existing:
            raise HTTPException(status_code=404, detail="Config not found")
        await db.bridgeconfig.delete(where={"broker": broker})
        return {"status": "deleted", "broker": broker}
    finally:
        await db.disconnect()
