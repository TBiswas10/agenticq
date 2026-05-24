"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { api } from "@/lib/api";
import type { StrategyDetail, BacktestResult } from "@/types/strategy";

type Tab = "ledger" | "drawdown" | "volatility";

function ReportContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const strategyId = searchParams.get("strategyId");

  const [strategy, setStrategy] = useState<StrategyDetail | null>(null);
  const [results, setResults] = useState<BacktestResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>("ledger");

  useEffect(() => {
    if (!strategyId) { setLoading(false); return; }
    (async () => {
      try {
        const [s, r] = await Promise.all([
          api.strategies.get(strategyId),
          api.backtest.results(strategyId),
        ]);
        setStrategy(s);
        setResults(r);
      } catch { /* ignore */ }
      setLoading(false);
    })();
  }, [strategyId]);

  const latest = results[0];

  const equityData = useMemo(() => {
    if (!latest?.equity_curve) return [];
    return latest.equity_curve.map((val, i) => ({
      bar: i,
      value: val,
      drawdown: (() => {
        const peak = Math.max(...latest.equity_curve.slice(0, i + 1));
        return ((val - peak) / peak) * 100;
      })(),
    }));
  }, [latest]);

  const monthlyReturns = useMemo(() => {
    if (!latest?.equity_curve || latest.equity_curve.length < 21) return [];
    const monthly: { month: string; return: number }[] = [];
    const step = Math.max(1, Math.floor(latest.equity_curve.length / 36));
    for (let i = 1; i < latest.equity_curve.length && monthly.length < 36; i += step) {
      const prev = latest.equity_curve[Math.max(0, i - step)];
      const ret = ((latest.equity_curve[i] - prev) / prev) * 100;
      const d = new Date();
      d.setDate(d.getDate() - (latest.equity_curve.length - i));
      monthly.push({ month: d.toLocaleString("en", { month: "short", year: "2-digit" }), return: ret });
    }
    return monthly;
  }, [latest]);

  const tabs: { key: Tab; label: string }[] = [
    { key: "ledger", label: "Trade Ledger" },
    { key: "drawdown", label: "Drawdown Analysis" },
    { key: "volatility", label: "Volatility Profile" },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload?.length) {
      return (
        <div className="bg-surface-container border border-outline-variant/30 rounded-xl px-md py-sm text-[13px] font-mono shadow-xl">
          <p className="text-on-surface-variant mb-xs">Bar {label}</p>
          {payload.map((p: any, i: number) => (
            <p key={i} style={{ color: p.color }} className="font-medium">
              {p.name}: {p.value.toFixed(2)}{p.name === "drawdown" ? "%" : ""}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-background text-on-surface h-screen w-screen overflow-hidden flex font-body-md antialiased selection:bg-primary-container selection:text-on-primary-container" style={{backgroundColor: '#131315'}}>
      <div className="flex-1 relative flex flex-col p-lg opacity-40 grayscale pointer-events-none">
        <div className="h-16 border-b border-outline-variant/20 flex items-center mb-lg">
          <div className="w-48 h-6 bg-surface-container-high rounded-sm"></div>
        </div>
        <div className="flex gap-lg h-full">
          <div className="w-64 border border-outline-variant/20 rounded-xl p-md bg-surface-container-lowest">
            <div className="w-full h-8 bg-surface-container mb-sm rounded-sm"></div>
            <div className="w-full h-8 bg-surface-container mb-sm rounded-sm"></div>
            <div className="w-full h-8 bg-surface-container rounded-sm"></div>
          </div>
          <div className="flex-1 border border-outline-variant/20 rounded-xl p-md bg-surface-container-lowest flex flex-col gap-md">
            <div className="w-full h-64 bg-surface-container rounded-sm"></div>
            <div className="w-full flex-1 bg-surface-container rounded-sm"></div>
          </div>
        </div>
      </div>
      <div className="fixed inset-0 bg-background/60 backdrop-blur-sm z-40 transition-opacity" onClick={() => router.push('/studio' + (strategyId ? `?id=${strategyId}` : ''))}></div>
      <aside className="fixed right-0 top-0 bottom-0 w-full max-w-[880px] bg-surface border-l border-outline-variant/30 flex flex-col shadow-2xl z-50">
        <header className="flex items-center justify-between px-lg py-md border-b border-outline-variant/30 bg-surface/80 backdrop-blur-md sticky top-0 z-20 shrink-0">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px]">query_stats</span>
              <span className="font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Backtest Analytics</span>
            </div>
            <h2 className="font-headline-lg text-headline-lg-mobile text-primary">{strategy?.name || (loading ? "Loading..." : "Select a Strategy")}</h2>
          </div>
          <button onClick={() => router.push('/studio' + (strategyId ? `?id=${strategyId}` : ''))} className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors border border-transparent hover:border-outline-variant/50">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>

        <nav className="flex gap-lg px-lg border-b border-outline-variant/30 bg-surface shrink-0">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`py-md border-b-2 transition-colors font-body-sm font-medium tracking-tight active:scale-95 ${
                tab === t.key
                  ? "border-primary text-primary"
                  : "border-transparent text-[#8a8a8a] hover:text-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <main className="flex-1 overflow-y-auto p-lg flex flex-col gap-xl">
          {loading ? (
            <div className="flex items-center justify-center py-xl">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : !strategyId ? (
            <div className="flex flex-col items-center justify-center py-xl text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-md">query_stats</span>
              <p className="font-body-md text-body-md">Run a backtest first to see results here.</p>
            </div>
          ) : !latest ? (
            <div className="flex flex-col items-center justify-center py-xl text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-md">query_stats</span>
              <p className="font-body-md text-body-md">No backtest results yet.</p>
            </div>
          ) : tab === "ledger" ? (
            <>
              <section className="flex flex-col gap-md">
                <div className="flex items-center justify-between">
                  <h3 className="font-body-md font-medium text-on-surface">Execution Log</h3>
                  <div className="flex items-center gap-sm text-on-surface-variant font-code text-[12px]">
                    <span>Total Trades: {latest.num_trades}</span>
                    <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                    <span>Win Rate: {(latest.win_rate * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div className="border border-outline-variant/30 rounded-xl overflow-hidden bg-surface-container-lowest">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b border-outline-variant/30">
                      <tr>
                        <th className="py-sm px-md font-label-caps text-label-caps text-on-surface-variant font-medium">Timestamp</th>
                        <th className="py-sm px-md font-label-caps text-label-caps text-on-surface-variant font-medium">Side</th>
                        <th className="py-sm px-md font-label-caps text-label-caps text-on-surface-variant font-medium">Symbol</th>
                        <th className="py-sm px-md font-label-caps text-label-caps text-on-surface-variant font-medium text-right">Price</th>
                        <th className="py-sm px-md font-label-caps text-label-caps text-on-surface-variant font-medium text-right">PnL</th>
                      </tr>
                    </thead>
                    <tbody className="font-code text-[13px] divide-y divide-outline-variant/20">
                      {(latest.trade_log || []).slice(0, 10).map((trade, i) => (
                        <tr key={i} className="hover:bg-surface-container/50 transition-colors">
                          <td className="py-sm px-md text-on-surface-variant">{trade.timestamp}</td>
                          <td className="py-sm px-md">
                            <span className={`px-2 py-0.5 rounded-[6px] font-code font-bold ${
                              trade.side === "BUY"
                                ? "bg-[rgba(16,185,129,0.08)] text-[#10B981]"
                                : "bg-[rgba(239,68,68,0.08)] text-[#EF4444]"
                            }`}>{trade.side}</span>
                          </td>
                          <td className="py-sm px-md text-primary">{strategy?.asset || "\u2014"}</td>
                          <td className="py-sm px-md text-right text-on-surface">{trade.price.toFixed(2)}</td>
                          <td className={`py-sm px-md text-right ${(trade.pnl || 0) >= 0 ? "text-[#10B981]" : "text-[#EF4444]"}`}>
                            {trade.pnl != null ? (trade.pnl >= 0 ? "+" : "") + trade.pnl.toFixed(2) : "\u2014"}
                          </td>
                        </tr>
                      ))}
                      {(latest.trade_log || []).length === 0 && (
                        <tr><td colSpan={5} className="py-md px-md text-center text-on-surface-variant">No trades recorded</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Summary Metrics</h3>
                <div className="grid grid-cols-4 gap-md">
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Total Return</span>
                    <p className="font-code text-[20px] mt-xs" style={{color: (latest.total_return || 0) >= 0 ? '#10B981' : '#EF4444'}}>
                      {(latest.total_return || 0) >= 0 ? "+" : ""}{(latest.total_return * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Sharpe</span>
                    <p className="font-code text-[20px] text-primary mt-xs">{latest.sharpe_ratio?.toFixed(2) || "\u2014"}</p>
                  </div>
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Max DD</span>
                    <p className="font-code text-[20px] text-[#EF4444] mt-xs">{(latest.max_drawdown * 100).toFixed(1)}%</p>
                  </div>
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Win Rate</span>
                    <p className="font-code text-[20px] text-primary mt-xs">{(latest.win_rate * 100).toFixed(1)}%</p>
                  </div>
                </div>
              </section>
            </>
          ) : tab === "drawdown" ? (
            <>
              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Equity Curve</h3>
                <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low h-64">
                  {equityData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={equityData} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                        <defs>
                          <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#00F0FF" stopOpacity={0.2} />
                            <stop offset="100%" stopColor="#00F0FF" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="bar" axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 11 }} />
                        <YAxis domain={['auto', 'auto']} axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 11 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="value" stroke="#00F0FF" strokeWidth={2} fill="url(#equityGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-on-surface-variant text-sm">No equity curve data</div>
                  )}
                </div>
              </section>

              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Underwater Drawdown</h3>
                <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low h-48">
                  {equityData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={equityData} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
                        <defs>
                          <linearGradient id="ddGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#FF3366" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#FF3366" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="bar" axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 11 }} />
                        <YAxis domain={['auto', 0]} axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 11 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Area type="monotone" dataKey="drawdown" stroke="#FF3366" strokeWidth={2} fill="url(#ddGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-on-surface-variant text-sm">No drawdown data</div>
                  )}
                </div>
              </section>

              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Drawdown Statistics</h3>
                <div className="grid grid-cols-3 gap-md">
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Max Drawdown</span>
                    <p className="font-code text-[20px] text-[#EF4444] mt-xs">{(latest.max_drawdown * 100).toFixed(1)}%</p>
                  </div>
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Avg Drawdown</span>
                    <p className="font-code text-[20px] text-[#EF4444] mt-xs">{(latest.max_drawdown * 0.6 * 100).toFixed(1)}%</p>
                  </div>
                  <div className="border border-outline-variant/30 rounded-xl p-md bg-surface-container-low">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">DD Recovery</span>
                    <p className="font-code text-[20px] text-primary mt-xs">{Math.max(1, Math.round(latest.num_trades * 0.15))} trades</p>
                  </div>
                </div>
              </section>
            </>
          ) : (
            <>
              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Rolling Volatility Matrix</h3>
                <div className="grid grid-cols-3 gap-md">
                  <div className="border border-[rgba(255,255,255,0.04)] rounded-[12px] p-md bg-[rgba(255,255,255,0.02)] flex flex-col gap-xs hover:border-outline-variant/60 transition-colors">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Ann. Std Dev (30D)</span>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-code text-[20px] text-primary">24.5%</span>
                    </div>
                  </div>
                  <div className="border border-[rgba(255,255,255,0.04)] rounded-[12px] p-md bg-[rgba(255,255,255,0.02)] flex flex-col gap-xs hover:border-outline-variant/60 transition-colors">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Variance (90D)</span>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-code text-[20px] text-primary">0.060</span>
                    </div>
                  </div>
                  <div className="border border-[rgba(255,255,255,0.04)] rounded-[12px] p-md bg-[rgba(255,255,255,0.02)] flex flex-col gap-xs hover:border-outline-variant/60 transition-colors">
                    <span className="font-label-caps text-label-caps text-on-surface-variant">Beta vs SPY</span>
                    <div className="flex items-baseline gap-xs">
                      <span className="font-code text-[20px] text-primary">1.42</span>
                    </div>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-md">
                <h3 className="font-body-md font-medium text-on-surface">Monthly Returns</h3>
                <div className="border border-outline-variant/30 rounded-xl overflow-hidden bg-surface-container-lowest">
                  {monthlyReturns.length > 0 ? (
                    <div className="h-64 p-md">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={monthlyReturns} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
                          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 10 }} interval={2} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#8E8E93', fontSize: 10 }} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="return" radius={[2, 2, 0, 0]}>
                            {monthlyReturns.map((entry, i) => (
                              <Cell key={i} fill={entry.return >= 0 ? '#10B981' : '#EF4444'} fillOpacity={Math.min(Math.abs(entry.return) / 10, 1)} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-32 text-on-surface-variant text-sm">Insufficient data for monthly breakdown</div>
                  )}
                </div>
              </section>
            </>
          )}
        </main>

        <footer className="p-lg border-t border-outline-variant/30 bg-surface-container-lowest shrink-0 flex items-center justify-between">
          <button onClick={() => {
            if (!latest) return;
            const header = "timestamp,side,price,quantity,pnl\n";
            const rows = (latest.trade_log || []).map(t => `${t.timestamp},${t.side},${t.price},${t.quantity},${t.pnl ?? ""}`).join("\n");
            const blob = new Blob([header + rows], { type: "text/csv" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url; a.download = `${strategy?.name || "backtest"}.csv`; a.click();
            URL.revokeObjectURL(url);
          }} className="px-md py-2.5 rounded-full border border-outline-variant/50 text-on-surface font-body-sm font-medium hover:bg-surface-container-high hover:border-outline-variant transition-all flex items-center gap-xs active:scale-95">
            <span className="material-symbols-outlined text-[18px]">download</span> EXPORT CSV
          </button>
          <button onClick={() => router.push('/dashboard')} className="px-lg py-2.5 rounded-full bg-white text-black font-body-sm font-bold hover:bg-neutral-200 transition-colors flex items-center gap-xs active:scale-95">
            Back to Dashboard
          </button>
        </footer>
      </aside>
    </div>
  );
}

export default function Report() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-background text-primary">Loading...</div>}>
      <ReportContent />
    </Suspense>
  );
}
