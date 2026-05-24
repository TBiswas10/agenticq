from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routers import strategies, backtest, signals, bridge, halt, bridge_config, paper

app = FastAPI(
    title="AlphaKernel API",
    version="0.1.0",
    description="Quantitative backtesting engine",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(strategies.router)
app.include_router(backtest.router)
app.include_router(signals.router)
app.include_router(bridge.router)
app.include_router(halt.router)
app.include_router(bridge_config.router)
app.include_router(paper.router)


@app.get("/api/health")
async def health():
    return {"status": "ok", "version": "0.1.0"}
