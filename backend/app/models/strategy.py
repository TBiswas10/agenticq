from pydantic import BaseModel, Field
from typing import Literal, Optional
from enum import Enum


class SlippageTierEnum(str, Enum):
    CONSERVATIVE = "CONSERVATIVE"
    MODERATE = "MODERATE"
    AGGRESSIVE = "AGGRESSIVE"


class TimeframeEnum(str, Enum):
    M15 = "M15"
    H1 = "H1"
    D1 = "D1"


class IndicatorConfig(BaseModel):
    name: str
    period: int = 20
    std_dev: float = 2.0


class EntryRule(BaseModel):
    condition: str


class ExitRule(BaseModel):
    condition: str


class SizingConfig(BaseModel):
    pct_of_equity: float = 0.05
    max_position_pct: float = 0.20


class StrategyCreate(BaseModel):
    name: str
    asset: str
    timeframe: TimeframeEnum
    indicator_config: IndicatorConfig
    entry_rule: EntryRule
    exit_rule: ExitRule
    sizing_config: SizingConfig = Field(default_factory=SizingConfig)
    slippage_model: SlippageTierEnum = SlippageTierEnum.MODERATE
    commission_per_trade: float = 0.001


class StrategyUpdate(BaseModel):
    indicator_config: Optional[IndicatorConfig] = None
    entry_rule: Optional[EntryRule] = None
    exit_rule: Optional[ExitRule] = None
    sizing_config: Optional[SizingConfig] = None
    slippage_model: Optional[SlippageTierEnum] = None
    commission_per_trade: Optional[float] = None


class BacktestRequest(BaseModel):
    strategy_id: str
    initial_capital: float = 100_000
