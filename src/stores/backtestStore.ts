import { create } from "zustand"
import { api } from "@/lib/api"
import type { BacktestProgress, BacktestStatus } from "@/types/strategy"

interface BacktestState {
  activeJobId: string | null
  status: BacktestStatus | null
  progress: number
  stage: string
  result: unknown | null
  error: string | null
  eventSource: EventSource | null

  submit: (strategyId: string) => Promise<string | null>
  connectStream: (jobId: string) => void
  disconnectStream: () => void
  reset: () => void
}

export const useBacktestStore = create<BacktestState>((set, get) => ({
  activeJobId: null,
  status: null,
  progress: 0,
  stage: "",
  result: null,
  error: null,
  eventSource: null,

  submit: async (strategyId: string) => {
    set({ error: null, progress: 0, stage: "", status: "queued" })
    try {
      const { job_id } = await api.backtest.submit(strategyId)
      set({ activeJobId: job_id, status: "queued" })
      get().connectStream(job_id)
      return job_id
    } catch (e: unknown) {
      set({ error: (e as Error).message, status: "failed" })
      return null
    }
  },

  connectStream: (jobId: string) => {
    get().disconnectStream()

    const es = api.backtest.stream(jobId)
    es.onmessage = (event) => {
      try {
        const data: BacktestProgress = JSON.parse(event.data)
        set({
          progress: data.pct ?? get().progress,
          stage: data.stage ?? get().stage,
          status: data.status ?? get().status,
          error: data.error ?? get().error,
        })
        if (data.status === "completed" || data.status === "failed") {
          es.close()
        }
      } catch {
        // ignore parse errors
      }
    }
    es.onerror = () => {
      set({ error: "SSE connection lost", status: "failed" })
      es.close()
    }
    set({ eventSource: es })
  },

  disconnectStream: () => {
    const { eventSource } = get()
    if (eventSource) {
      eventSource.close()
      set({ eventSource: null })
    }
  },

  reset: () =>
    set({
      activeJobId: null,
      status: null,
      progress: 0,
      stage: "",
      result: null,
      error: null,
      eventSource: null,
    }),
}))
