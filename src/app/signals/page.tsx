"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import EmptyState from "@/components/EmptyState";
import { api } from "@/lib/api";
import type { SignalItem } from "@/types/strategy";

type SignalDirection = "bullish" | "bearish" | "neutral";

interface Signal {
  id: string;
  name: string;
  asset: string;
  indicator: string;
  direction: SignalDirection;
  value: string;
  strength: number;
  description: string;
  timeframe: string;
}

const colorMap: Record<SignalDirection, { bg: string; text: string; dot: string }> = {
  bullish: { bg: "bg-[rgba(16,185,129,0.08)]", text: "text-[#10B981]", dot: "bg-[#10B981]" },
  bearish: { bg: "bg-[rgba(239,68,68,0.08)]", text: "text-[#EF4444]", dot: "bg-[#EF4444]" },
  neutral: { bg: "bg-[rgba(234,179,8,0.08)]", text: "text-[#EAB308]", dot: "bg-[#EAB308]" },
};

const indicatorNames: Record<string, string> = {
  RSI: "RSI (14)",
  MACD: "MACD (12,26,9)",
  "SMA Cross": "SMA Cross",
  Volume: "Volume (20)",
};

export default function Signals() {
  const router = useRouter();
  const [filter, setFilter] = useState<SignalDirection | "all">("all");
  const [rawSignals, setRawSignals] = useState<SignalItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await api.signals.list();
        setRawSignals(data);
      } catch { /* use empty */ }
      setLoading(false);
    })();
  }, []);

  const signals: Signal[] = rawSignals.flatMap((s) =>
    s.signals.map((sig, i) => ({
      id: `${s.asset}-${i}`,
      name: `${s.asset} ${sig.indicator}`,
      asset: s.asset,
      indicator: indicatorNames[sig.indicator] || sig.indicator,
      direction: sig.direction as SignalDirection,
      value: sig.value,
      strength: sig.strength,
      description: `${sig.indicator} signal on ${s.asset} (${s.timeframe})`,
      timeframe: s.timeframe,
    }))
  );

  const filtered = filter === "all" ? signals : signals.filter((s) => s.direction === filter);

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0C]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-7xl mx-auto px-lg h-14 flex items-center justify-between">
          <button onClick={() => router.push('/dashboard')} className="font-headline-lg text-headline-lg-mobile tracking-tighter text-primary font-bold">
            Quantra
          </button>
          <div className="flex items-center gap-md">
            <button onClick={() => router.push('/studio')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Studio</button>
            <button onClick={() => router.push('/signals')} className="text-[13px] text-primary font-medium px-sm">Signals</button>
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
            <h1 className="text-[22px] font-semibold tracking-tight text-primary mb-1">Signals</h1>
            <p className="text-[14px] text-on-surface-variant">Market signals across assets and timeframes</p>
          </div>
          <div className="flex gap-sm">
            {(["all", "bullish", "bearish", "neutral"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-medium transition-all active:scale-95 ${
                  filter === f
                    ? "bg-primary text-black"
                    : "bg-white/[0.04] text-on-surface-variant hover:text-primary hover:bg-white/[0.08]"
                }`}
              >
                {f === "all" ? "All" : f === "bullish" ? "Bullish ▲" : f === "bearish" ? "Bearish ▼" : "Neutral ◆"}
              </button>
            ))}
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {filtered.length === 0 ? (
            <EmptyState
              icon="sensors"
              title="No signals found"
              description={`No ${filter === "all" ? "" : filter} signals right now. Try a different filter or check back later.`}
            />
          ) : (
            filtered.map((signal, i) => {
            const c = colorMap[signal.direction];
            return (
              <article
                key={signal.id}
                className="rounded-[16px] p-lg flex flex-col transition-all duration-300 border border-white/[0.04] bg-white/[0.02] hover:border-white/[0.1] hover:bg-white/[0.04]"
                style={{ animation: `fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) ${i * 60}ms both` }}
              >
                <div className="flex justify-between items-start mb-md">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${c.dot} ${signal.direction === "bullish" ? "animate-pulse" : ""}`}></span>
                      <span className={`text-[11px] uppercase tracking-wider font-medium ${c.text}`}>{signal.direction}</span>
                    </div>
                    <h3 className="text-[15px] font-semibold text-primary">{signal.name}</h3>
                    <p className="text-[12px] font-mono text-on-surface-variant mt-0.5">{signal.asset} · {signal.timeframe}</p>
                  </div>
                  <span className={`text-[11px] font-mono px-2 py-1 rounded-full ${c.bg} ${c.text} border border-current/20`}>
                    {signal.value}
                  </span>
                </div>

                <div className="mb-md">
                  <div className="flex justify-between text-[10px] font-mono text-on-surface-variant mb-1">
                    <span>Signal Strength</span>
                    <span>{signal.strength}%</span>
                  </div>
                  <div className="h-1.5 bg-white/[0.04] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        signal.strength >= 70 ? "bg-[#10B981]" : signal.strength >= 50 ? "bg-[#EAB308]" : "bg-on-surface-variant"
                      }`}
                      style={{ width: `${signal.strength}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[13px] text-on-surface-variant border-t border-white/[0.04] pt-md mt-auto">
                  <span className="material-symbols-outlined text-[14px]">info</span>
                  <span>{signal.description}</span>
                </div>
              </article>
            );
            }) )}
        </div>
      </main>
    </div>
  );
}
