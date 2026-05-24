from fastapi import APIRouter
from ..utils.redis_client import get_redis

router = APIRouter()


@router.post("/api/halt")
async def halt_all():
    r = get_redis()
    r.set("global:halted", "true")
    return {"status": "halted", "message": "All trading operations halted"}


@router.post("/api/resume")
async def resume_all():
    r = get_redis()
    r.set("global:halted", "false")
    return {"status": "resumed", "message": "Trading operations resumed"}


@router.get("/api/halt/status")
async def halt_status():
    r = get_redis()
    halted = r.get("global:halted")
    return {"halted": halted == b"true" if halted else False}
