export type SlippageTier = "CONSERVATIVE" | "MODERATE" | "AGGRESSIVE"
export type Timeframe = "M15" | "H1" | "D1"
export type StrategyStatus = "DRAFT" | "ACTIVE" | "PAUSED"
export type BacktestStatus = "queued" | "running" | "completed" | "failed"

export interface IndicatorConfig {
  name: string
  period: number
  std_dev: number
}

export interface EntryRule {
  condition: string
}

export interface ExitRule {
  condition: string
}

export interface SizingConfig {
  pct_of_equity: number
  max_position_pct: number
}

export interface StrategyCreate {
  name: string
  asset: string
  timeframe: Timeframe
  indicator_config: IndicatorConfig
  entry_rule: EntryRule
  exit_rule: ExitRule
  sizing_config: SizingConfig
  slippage_model?: SlippageTier
  commission_per_trade?: number
}

export interface StrategyListItem {
  id: string
  name: string
  asset: string
  timeframe: string
  status: string
  version: number
}

export interface StrategyDetail {
  id: string
  name: string
  asset: string
  timeframe: string
  status: string
  indicator_config: IndicatorConfig
  entry_rule: EntryRule
  exit_rule: ExitRule
  sizing_config: SizingConfig
  slippage_model: string
  commission_per_trade: number
  version: number
}

export interface BacktestRequest {
  strategy_id: string
  initial_capital?: number
}

export interface BacktestJob {
  job_id: string
  status: BacktestStatus
}

export interface BacktestProgress {
  pct: number
  stage: string
  status?: BacktestStatus
  error?: string
}

export interface BacktestResult {
  id: string
  total_return: number
  sharpe_ratio: number
  max_drawdown: number
  win_rate: number
  num_trades: number
  equity_curve: number[]
  trade_log: TradeRecord[]
  parameters_used: Record<string, unknown>
  generated_code: string
  created_at: string
}

export interface TradeRecord {
  timestamp: string
  side: "BUY" | "SELL"
  price: number
  quantity: number
  slippage_bps?: number
  pnl?: number
}

export interface BrokerConfig {
  broker: "alpaca" | "ibkr" | "binance"
  api_key: string
  secret_key: string
  is_live: boolean
  label: string
}

export interface BridgeConfig {
  brokers: BrokerConfig[]
  default_broker: string | null
}

export interface SignalItem {
  asset: string
  timeframe: string
  direction: string
  strength: number
  signals: {
    indicator: string
    value: string
    direction: string
    strength: number
  }[]
}

export interface AlpacaAccountInfo {
  status: string
  account_id: string
  account_number: string
  buying_power: number
  cash: number
  portfolio_value: number
  pattern_day_trader: boolean
  trading_status: string
}

export interface BridgeConfigItem {
  broker: string
  label: string
  api_key: string
  secret_key: string
  is_live: boolean
}

export interface BridgeConfigInput {
  broker: string
  label: string
  api_key: string
  secret_key: string
  is_live: boolean
}

export interface PaperTradeRequest {
  api_key: string
  secret_key: string
  symbol: string
  side: string
  qty: number
  strategy_id?: string
}

export interface PaperTradeResult {
  status: string
  order_id: string
  symbol: string
  side: string
  filled_qty: string
  filled_avg_price: string
}
