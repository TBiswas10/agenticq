const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`API ${res.status}: ${body}`)
  }
  return res.json()
}

export const api = {
  health: () => request<{ status: string; version: string }>("/api/health"),

  backtest: {
    submit: (strategyId: string, initialCapital?: number) =>
      request<{ job_id: string; status: string }>("/api/backtest", {
        method: "POST",
        body: JSON.stringify({ strategy_id: strategyId, initial_capital: initialCapital ?? 100_000 }),
      }),
    stream: (jobId: string): EventSource =>
      new EventSource(`${API_BASE}/api/backtest/${jobId}/stream`),
    results: (strategyId: string) =>
      request<import("@/types/strategy").BacktestResult[]>(`/api/backtest/results/${strategyId}`),
  },

  strategies: {
    list: () => request<import("@/types/strategy").StrategyListItem[]>("/api/strategies"),
    get: (id: string) => request<import("@/types/strategy").StrategyDetail>(`/api/strategies/${id}`),
    create: (data: import("@/types/strategy").StrategyCreate) =>
      request<{ id: string; name: string; status: string }>("/api/strategies", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<import("@/types/strategy").StrategyCreate>) =>
      request<{ id: string; version: number; status: string }>(`/api/strategies/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    remove: (id: string) =>
      request<{ status: string }>(`/api/strategies/${id}`, { method: "DELETE" }),
  },

  signals: {
    list: (timeframe?: string) =>
      request<import("@/types/strategy").SignalItem[]>(`/api/signals${timeframe ? `?timeframe=${timeframe}` : ""}`),
  },

  bridge: {
    testAlpaca: (apiKey: string, secretKey: string) =>
      request<import("@/types/strategy").AlpacaAccountInfo>("/api/bridge/test", {
        method: "POST",
        body: JSON.stringify({ api_key: apiKey, secret_key: secretKey }),
      }),
  },

  halt: {
    halt: () => request<{ status: string; message: string }>("/api/halt", { method: "POST" }),
    resume: () => request<{ status: string; message: string }>("/api/resume", { method: "POST" }),
    status: () => request<{ halted: boolean }>("/api/halt/status"),
  },

  bridgeConfig: {
    list: () => request<import("@/types/strategy").BridgeConfigItem[]>("/api/bridge/config"),
    upsert: (broker: string, data: import("@/types/strategy").BridgeConfigInput) =>
      request<{ status: string; broker: string }>(`/api/bridge/config/${broker}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    remove: (broker: string) =>
      request<{ status: string; broker: string }>(`/api/bridge/config/${broker}`, { method: "DELETE" }),
  },

  paper: {
    trade: (data: import("@/types/strategy").PaperTradeRequest) =>
      request<import("@/types/strategy").PaperTradeResult>("/api/paper/trade", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
}
