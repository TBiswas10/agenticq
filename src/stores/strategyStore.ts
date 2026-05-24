import { create } from "zustand"
import { api } from "@/lib/api"
import type { StrategyListItem, StrategyDetail, StrategyCreate } from "@/types/strategy"

interface StrategyState {
  strategies: StrategyListItem[]
  selected: StrategyDetail | null
  loading: boolean
  error: string | null

  fetchList: () => Promise<void>
  fetchOne: (id: string) => Promise<void>
  create: (data: StrategyCreate) => Promise<string | null>
  update: (id: string, data: Partial<StrategyCreate>) => Promise<boolean>
  remove: (id: string) => Promise<boolean>
  clearError: () => void
}

export const useStrategyStore = create<StrategyState>((set) => ({
  strategies: [],
  selected: null,
  loading: false,
  error: null,

  fetchList: async () => {
    set({ loading: true, error: null })
    try {
      const list = await api.strategies.list()
      set({ strategies: list, loading: false })
    } catch (e: unknown) {
      set({ error: (e as Error).message, loading: false })
    }
  },

  fetchOne: async (id: string) => {
    set({ loading: true, error: null })
    try {
      const detail = await api.strategies.get(id)
      set({ selected: detail, loading: false })
    } catch (e: unknown) {
      set({ error: (e as Error).message, loading: false })
    }
  },

  create: async (data: StrategyCreate) => {
    set({ loading: true, error: null })
    try {
      const result = await api.strategies.create(data)
      set({ loading: false })
      return result.id
    } catch (e: unknown) {
      set({ error: (e as Error).message, loading: false })
      return null
    }
  },

  update: async (id: string, data: Partial<StrategyCreate>) => {
    set({ loading: true, error: null })
    try {
      await api.strategies.update(id, data)
      set({ loading: false })
      return true
    } catch (e: unknown) {
      set({ error: (e as Error).message, loading: false })
      return false
    }
  },

  remove: async (id: string) => {
    set({ error: null })
    try {
      await api.strategies.remove(id)
      set((state) => ({ strategies: state.strategies.filter((s) => s.id !== id) }))
      return true
    } catch (e: unknown) {
      set({ error: (e as Error).message })
      return false
    }
  },

  clearError: () => set({ error: null }),
}))
