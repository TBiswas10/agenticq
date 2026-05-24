"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useStrategyStore } from "@/stores/strategyStore";
import { api } from "@/lib/api";
import EmptyState from "@/components/EmptyState";

function SkeletonCard() {
  return (
    <div className="rounded-[16px] p-lg flex flex-col animate-pulse border border-white/[0.04] bg-white/[0.02]">
      <div className="flex justify-between items-start mb-md">
        <div className="flex-1">
          <div className="h-4 bg-white/10 rounded w-3/5 mb-2" />
          <div className="h-3 bg-white/5 rounded w-1/3" />
        </div>
        <div className="h-6 bg-white/10 rounded-full w-20" />
      </div>
      <div className="my-md flex-1 flex items-center justify-center">
        <div className="h-4 bg-white/5 rounded w-1/2" />
      </div>
      <div className="flex justify-between items-end border-t border-white/5 pt-md mt-sm">
        <div className="h-8 bg-white/5 rounded w-16" />
        <div className="h-8 bg-white/10 rounded-full w-10" />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const { strategies, loading, error, fetchList, remove } = useStrategyStore();
  const cardsRef = useRef<HTMLDivElement>(null);
  const [halted, setHalted] = useState(false);
  const [halting, setHalting] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchList();
    api.halt.status().then(r => setHalted(r.halted)).catch(() => {});
  }, [fetchList]);

  const toggleHalt = async () => {
    setHalting(true);
    try {
      if (halted) {
        await api.halt.resume();
        setHalted(false);
      } else {
        await api.halt.halt();
        setHalted(true);
      }
    } catch { /* ignore */ }
    setHalting(false);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0C]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-lg h-14 flex items-center justify-between">
          <button onClick={() => router.push('/dashboard')} className="font-headline-lg text-headline-lg-mobile tracking-tighter text-primary font-bold">
            Quantra
          </button>
          <div className="flex items-center gap-md">
            <button onClick={() => router.push('/studio')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Studio</button>
            <button onClick={() => router.push('/signals')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Signals</button>
            <button onClick={() => router.push('/support')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Support</button>
            <div className="w-px h-4 bg-white/[0.06] mx-sm"></div>
            <button onClick={() => router.push('/bridge')} className="p-2 rounded-full text-on-surface-variant hover:text-primary hover:bg-white/[0.04] transition-all">
              <span className="material-symbols-outlined text-[18px]">settings</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-[72px] px-lg max-w-7xl mx-auto pb-xl">
        <header className="mb-lg pt-md flex flex-col md:flex-row md:items-center md:justify-between gap-md">
          <div>
            <h1 className="text-[22px] font-semibold tracking-tight text-primary mb-1">Strategies</h1>
            <p className="text-[14px] text-on-surface-variant">Monitoring {strategies.length} algorithmic agents</p>
          </div>
          <button
            onClick={toggleHalt}
            disabled={halting}
            className={`px-4 py-1.5 rounded-full text-[12px] font-mono font-medium transition-all active:scale-95 flex items-center gap-2 ${
              halted
                ? "bg-[#10B981]/10 text-[#10B981] border border-[#10B981]/30 hover:bg-[#10B981]/20"
                : "bg-loss/10 text-loss border border-loss/30 hover:bg-loss/20"
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${halted ? "bg-[#10B981]" : "bg-loss"} ${halted ? "" : "animate-pulse"}`}></span>
            {halted ? "Resume All" : "Halt All Bots"}
          </button>
        </header>

        {error && (
          <div className="mb-lg p-md bg-red-900/20 border border-red-500/30 rounded-lg text-red-400 text-[13px] flex items-center gap-sm">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {error}
          </div>
        )}

        <div ref={cardsRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {loading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : strategies.length === 0 ? (
            <EmptyState
              icon="smart_toy"
              title="No strategies yet"
              description="Create your first trading strategy in Studio and run a backtest to see results here."
              actionLabel="Create Strategy"
              onAction={() => router.push('/studio')}
            />
          ) : (
            strategies.map((s, i) => (
              <article
                key={s.id}
                className="rounded-[16px] p-lg flex flex-col transition-all duration-300 border border-white/[0.04] bg-white/[0.02] hover:border-white/[0.1] hover:bg-white/[0.04]"
                style={{ animation: `fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${i * 80}ms both` }}
              >
                <div className="flex justify-between items-start mb-md">
                  <div>
                    <h3
                      className="text-[15px] font-semibold text-primary cursor-pointer hover:underline"
                      onClick={() => router.push(`/report?strategyId=${s.id}`)}
                    >
                      {s.name}
                    </h3>
                    <p className="text-[12px] font-mono text-on-surface-variant mt-0.5">ID: {s.id.slice(0, 8)}</p>
                  </div>
                  <span className={`text-[11px] uppercase tracking-wider px-2 py-1 rounded-full flex items-center gap-1.5 border font-medium ${
                    s.status === "ACTIVE"
                      ? "bg-[#00E5FF]/10 text-[#00E5FF] border-[#00E5FF]/20"
                      : "bg-white/[0.04] text-on-surface-variant border-white/[0.06]"
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      s.status === "ACTIVE" ? "bg-[#00E5FF] animate-pulse" : "bg-on-surface-variant/50"
                    }`}></span>
                    {s.status}
                  </span>
                </div>
                <div className="my-md flex-1 flex items-center justify-center">
                  <span className="text-[13px] text-on-surface-variant font-mono">{s.asset} / {s.timeframe}</span>
                </div>
                <div className="flex justify-between items-end border-t border-white/[0.04] pt-md mt-sm">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-on-surface-variant block mb-0.5">Asset</span>
                    <span className="text-[15px] font-mono text-primary font-medium">{s.asset}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {deleting === s.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={async () => { await remove(s.id); setDeleting(null); }}
                          className="p-1.5 rounded-full bg-loss/20 text-loss text-[10px] font-mono hover:bg-loss/30 transition-colors active:scale-90"
                        >confirm</button>
                        <button
                          onClick={() => setDeleting(null)}
                          className="p-1.5 rounded-full bg-white/[0.04] text-on-surface-variant text-[10px] font-mono hover:bg-white/[0.08] transition-colors"
                        >no</button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => router.push(`/studio?id=${s.id}`)}
                          className="p-2 rounded-full bg-white/[0.04] text-on-surface hover:bg-white/[0.08] transition-colors border border-white/[0.04] active:scale-90"
                        >
                          <span className="material-symbols-outlined text-[16px]" style={{fontVariationSettings: "'FILL' 0"}}>tune</span>
                        </button>
                        <button
                          onClick={() => setDeleting(s.id)}
                          className="p-2 rounded-full text-on-surface-variant/50 hover:text-loss hover:bg-loss/10 transition-colors active:scale-90"
                        >
                          <span className="material-symbols-outlined text-[15px]">delete</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}

          {!loading && strategies.length > 0 && (
            <button
              onClick={() => router.push('/studio')}
              className="rounded-[16px] p-lg flex flex-col justify-center items-center text-center cursor-pointer hover:bg-white/[0.04] transition-all border-2 border-dashed border-white/[0.06] min-h-[240px] hover:border-white/[0.15]"
            >
              <span className="material-symbols-outlined text-3xl text-on-surface-variant mb-sm">add_circle</span>
              <h3 className="text-[15px] font-medium text-primary">New Strategy</h3>
              <p className="text-[13px] text-on-surface-variant mt-0.5">Open Studio to build one</p>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
