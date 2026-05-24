from typing import Literal

SLIPPAGE_BPS = {
    "CONSERVATIVE": 0.0005,
    "MODERATE": 0.001,
    "AGGRESSIVE": 0.003,
}


def get_slippage(tier: str) -> float:
    val = SLIPPAGE_BPS.get(tier.upper())
    if val is None:
        raise ValueError(f"Unknown slippage tier: {tier}. Use CONSERVATIVE, MODERATE, or AGGRESSIVE.")
    return val
