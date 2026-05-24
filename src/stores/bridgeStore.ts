import { create } from "zustand"
import type { BrokerConfig } from "@/types/strategy"

const STORAGE_KEY = "alphakernel_bridge"

function loadConfig(): BrokerConfig[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveConfig(configs: BrokerConfig[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(configs))
}

const defaultConfigs: BrokerConfig[] = [
  { broker: "alpaca", api_key: "", secret_key: "", is_live: false, label: "Alpaca Markets" },
  { broker: "ibkr", api_key: "", secret_key: "", is_live: false, label: "Interactive Brokers" },
  { broker: "binance", api_key: "", secret_key: "", is_live: false, label: "Binance" },
]

interface BridgeState {
  brokers: BrokerConfig[]
  isConfiguring: boolean
  error: string | null

  init: () => void
  updateBroker: (broker: string, updates: Partial<BrokerConfig>) => void
  setConfiguring: (v: boolean) => void
  clearError: () => void
}

export const useBridgeStore = create<BridgeState>((set) => ({
  brokers: [],
  isConfiguring: false,
  error: null,

  init: () => {
    const saved = loadConfig()
    if (saved.length === 0) {
      set({ brokers: defaultConfigs })
      saveConfig(defaultConfigs)
    } else {
      set({ brokers: saved })
    }
  },

  updateBroker: (broker: string, updates: Partial<BrokerConfig>) => {
    set((state) => {
      const exists = state.brokers.some((b) => b.broker === broker)
      let brokers: BrokerConfig[]
      if (exists) {
        brokers = state.brokers.map((b) =>
          b.broker === broker ? { ...b, ...updates } : b
        )
      } else {
        const defaults: Record<string, BrokerConfig> = {
          alpaca: { broker: "alpaca", api_key: "", secret_key: "", is_live: false, label: "Alpaca Markets" },
          ibkr: { broker: "ibkr", api_key: "", secret_key: "", is_live: false, label: "Interactive Brokers" },
          binance: { broker: "binance", api_key: "", secret_key: "", is_live: false, label: "Binance" },
        }
        brokers = [...state.brokers, { ...defaults[broker] || { broker, api_key: "", secret_key: "", is_live: false, label: broker }, ...updates }]
      }
      saveConfig(brokers)
      return { brokers }
    })
  },

  setConfiguring: (v: boolean) => set({ isConfiguring: v }),
  clearError: () => set({ error: null }),
}))
