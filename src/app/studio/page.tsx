"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useRef, Suspense } from "react";
import { useStrategyStore } from "@/stores/strategyStore";
import { useBacktestStore } from "@/stores/backtestStore";

interface ChatMessage {
  role: "user" | "assistant"
  text: string
}

type Timeframe = "M15" | "H1" | "D1";

const defaults = {
  name: "TSLA Mean Reversion",
  asset: "TSLA",
  period: 20,
  stdDev: 2.0,
  entryCondition: "price < lower_band",
  exitCondition: "price > middle_band",
  timeframe: "D1" as Timeframe,
};

interface ParsedParams {
  period?: number
  std_dev?: number
  asset?: string
  timeframe?: Timeframe
  entry?: string
  exit?: string
}

function parseChatInput(text: string): ParsedParams {
  const lower = text.toLowerCase();
  const params: ParsedParams = {};

  const periodMatch = lower.match(/period\s*(?:to\s*)?(\d+)/);
  if (periodMatch) params.period = parseInt(periodMatch[1]);

  const stdMatch = lower.match(/std(?:dev)?\s*(?:to\s*)?([\d.]+)/);
  if (stdMatch) params.std_dev = parseFloat(stdMatch[1]);

  const assetMatch = lower.match(/asset\s*(?:to\s*)?(\w+)/);
  if (assetMatch) params.asset = assetMatch[1].toUpperCase();

  if (lower.includes("1h") || lower.includes("hour")) params.timeframe = "H1";
  if (lower.includes("15m") || lower.includes("15 min")) params.timeframe = "M15";
  if (lower.includes("1d") || lower.includes("day") || lower.includes("daily")) params.timeframe = "D1";

  const entryMatch = lower.match(/entry\s*(?::|is|to)?\s*(.+?)(?:exit|$)/);
  if (entryMatch) params.entry = entryMatch[1].trim();

  const exitMatch = lower.match(/exit\s*(?::|is|to)?\s*(.+)$/);
  if (exitMatch) params.exit = exitMatch[1].trim();

  return params;
}

function applyParams(params: ParsedParams, setters: { setPeriod: any; setStdDev: any; setAsset: any; setTimeframe: any; setEntryCondition: any; setExitCondition: any }) {
  if (params.period) setters.setPeriod(params.period);
  if (params.std_dev) setters.setStdDev(params.std_dev);
  if (params.asset) setters.setAsset(params.asset);
  if (params.timeframe) setters.setTimeframe(params.timeframe);
  if (params.entry) setters.setEntryCondition(params.entry);
  if (params.exit) setters.setExitCondition(params.exit);
}

function StudioContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editingId = searchParams.get("id");

  const { selected, fetchOne, create, update } = useStrategyStore();
  const { status, progress, stage, error: btError, submit, disconnectStream } = useBacktestStore();

  const [name, setName] = useState(defaults.name);
  const [asset, setAsset] = useState(defaults.asset);
  const [period, setPeriod] = useState(defaults.period);
  const [stdDev, setStdDev] = useState(defaults.stdDev);
  const [entryCondition, setEntryCondition] = useState(defaults.entryCondition);
  const [exitCondition, setExitCondition] = useState(defaults.exitCondition);
  const [timeframe, setTimeframe] = useState<Timeframe>(defaults.timeframe);
  const [hasStopLoss, setHasStopLoss] = useState(false);
  const [latestStrategyId, setLatestStrategyId] = useState<string | null>(editingId);

  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: "I've generated a mean reversion strategy for TSLA on a daily timeframe. Here is the core logic:\n\n• **Indicator:** Bollinger Bands (Period: 20, StdDev: 2)\n• **Entry Long:** Price crosses below lower band.\n• **Exit Long:** Price crosses above middle band (SMA).\n• **Position Sizing:** 5% of portfolio equity per trade.\n\nYou can review the parameters on the right panel. Type a command or use the suggestion buttons below to refine the strategy." },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editingId) fetchOne(editingId);
  }, [editingId, fetchOne]);

  useEffect(() => {
    if (selected) {
      setName(selected.name);
      setAsset(selected.asset);
      setTimeframe(selected.timeframe as Timeframe);
      setPeriod(selected.indicator_config.period);
      setStdDev(selected.indicator_config.std_dev);
      setEntryCondition(selected.entry_rule.condition);
      setExitCondition(selected.exit_rule.condition);
    }
  }, [selected]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => { disconnectStream(); };
  }, [disconnectStream]);

  const callAi = async (userText: string) => {
    setAiLoading(true);
    const conv = [...messages, { role: "user" as const, text: userText }].map((m) => ({
      role: m.role,
      content: m.text,
    }));
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conv }),
      });
      const fullText = await res.text();

      const jsonMatch = fullText.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          const params: ParsedParams = JSON.parse(jsonMatch[1]);
          applyParams(params, { setPeriod, setStdDev, setAsset, setTimeframe, setEntryCondition, setExitCondition });
        } catch { /* ignore parse errors */ }
      }

      const cleanText = fullText.replace(/```json[\s\S]*?```\n?/, "").trim();
      setMessages((prev) => [...prev, { role: "assistant", text: cleanText }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "Sorry, I hit an error. Check your API key and try again." }]);
    }
    setAiLoading(false);
  };

  const sendMessage = (text: string) => {
    if (!text.trim() || aiLoading) return;
    setMessages((prev) => [...prev, { role: "user", text: text.trim() }]);
    setChatInput("");

    const parsed = parseChatInput(text);
    applyParams(parsed, { setPeriod, setStdDev, setAsset, setTimeframe, setEntryCondition, setExitCondition });

    callAi(text);
  };

  const handleSuggestion = (action: string) => {
    if (aiLoading) return;
    if (action === "stop_loss") {
      setHasStopLoss(!hasStopLoss);
      setMessages((prev) => [...prev, { role: "user", text: "add stop loss" }]);
      callAi("add a trailing stop loss at 2x ATR");
    } else if (action === "optimize") {
      setMessages((prev) => [...prev, { role: "user", text: "optimize sharpe" }]);
      callAi("optimize the sharpe ratio by tuning BB period and std_dev");
    } else if (action === "timeframe") {
      const newTf: Timeframe = timeframe === "H1" ? "D1" : "H1";
      setTimeframe(newTf);
      setMessages((prev) => [...prev, { role: "user", text: `switch to ${newTf}` }]);
      callAi(`switch to ${newTf} timeframe`);
    }
  };

  const handleRunBacktest = async () => {
    let strategyId = editingId || latestStrategyId;
    const payload = {
      name: name || `${asset} Strategy`,
      asset: asset || "SPY",
      timeframe,
      indicator_config: { name: "BB", period, std_dev: stdDev },
      entry_rule: { condition: entryCondition },
      exit_rule: { condition: exitCondition },
      sizing_config: { pct_of_equity: 0.05, max_position_pct: 0.2 },
    };
    if (strategyId) {
      await update(strategyId, payload);
    } else {
      strategyId = await create(payload);
    }
    if (strategyId) {
      setLatestStrategyId(strategyId);
      await submit(strategyId);
    }
  };

  const isRunning = status === "queued" || status === "running";

  return (
    <div className="bg-background-dark text-primary min-h-screen overflow-hidden flex flex-col font-body relative">
      <div className="fixed inset-0 z-0 pointer-events-none bg-grid-studio opacity-50"></div>
      <header className="flex items-center justify-between whitespace-nowrap px-6 h-[56px] bg-background-dark/80 backdrop-blur-md z-20 shrink-0 border-b border-border-color relative">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/dashboard')} className="text-muted hover:text-primary transition-colors flex items-center justify-center p-2 rounded-full hover:bg-white/5 -ml-2">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          </button>
          <div className="h-4 w-px bg-border-color"></div>
          <div className="flex items-center gap-2 text-primary">
            <div className="font-display font-semibold text-base tracking-tight">Quantra</div>
            <span className="text-muted/50 mx-1">/</span>
            <h2 className="text-primary text-base font-medium leading-tight tracking-tight">Studio</h2>
          </div>
          <div className="ml-4 flex items-center gap-3">
            <span className="text-[10px] font-mono text-muted uppercase tracking-wider px-2 py-0.5 bg-surface rounded-full border border-border-color">Draft</span>
            <span className="text-[13px] text-muted font-medium">{name}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/bridge')} className="px-4 py-1.5 rounded-full bg-surface text-[13px] font-medium border border-border-color hover:border-white/20 transition-colors flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px]">settings</span> config
          </button>
          {status === "completed" && latestStrategyId ? (
            <button onClick={() => router.push(`/report?strategyId=${latestStrategyId}`)} className="px-4 py-1.5 rounded-full bg-[#10B981] text-white text-[13px] font-medium hover:bg-opacity-90 transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-[16px]">query_stats</span> view report
            </button>
          ) : (
            <button
              onClick={handleRunBacktest}
              disabled={isRunning || !asset}
              className="px-4 py-1.5 rounded-full bg-primary text-background-dark text-[13px] font-medium hover:bg-opacity-90 transition-all flex items-center gap-2 disabled:opacity-40"
            >
              <span className="material-symbols-outlined text-[16px]">play_arrow</span>
              {isRunning ? "running..." : "run backtest"}
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative z-10">
        <section className="w-[40%] flex flex-col border-r border-border-color bg-background-dark relative z-10">
          <div className="flex-1 overflow-y-auto scrollbar-hide p-8 space-y-6 flex flex-col min-h-0">
            {messages.map((msg, i) => (
              <div key={i} className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}>
                <div className="flex items-center gap-3 mb-1">
                  {msg.role === "assistant" && (
                    <>
                      <div className="size-6 flex items-center justify-center text-primary/80">
                        <span className="material-symbols-outlined text-[18px]">smart_toy</span>
                      </div>
                      <span className="text-[10px] font-mono text-muted uppercase tracking-widest">Quantra</span>
                    </>
                  )}
                  {msg.role === "user" && (
                    <>
                      <span className="text-[10px] font-mono text-muted uppercase tracking-widest">You</span>
                      <div className="size-6 flex items-center justify-center text-primary/50">
                        <span className="material-symbols-outlined text-[16px]">person</span>
                      </div>
                    </>
                  )}
                </div>
                <div className={`max-w-[95%] ${msg.role === "user" ? "self-end" : ""}`}>
                  <div className="text-[13px] leading-relaxed font-light whitespace-pre-line">
                    {msg.text}
                  </div>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          <div className="p-8 pt-6 shrink-0">
            <div className="flex flex-wrap gap-2 mb-4">
              <button onClick={() => handleSuggestion("stop_loss")} className={`h-7 px-3 rounded-md text-[11px] transition-all flex items-center gap-1.5 ${hasStopLoss ? "bg-accent/20 text-accent" : "text-primary/50 hover:text-primary hover:bg-white/[0.04]"}`}>
                <span className="material-symbols-outlined text-[14px]">{hasStopLoss ? "check" : "add"}</span>
                {hasStopLoss ? "stop loss set" : "add stop loss"}
              </button>
              <button onClick={() => handleSuggestion("optimize")} className="h-7 px-3 rounded-md text-primary/50 text-[11px] hover:text-primary hover:bg-white/[0.04] transition-all flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">tune</span> optimize sharpe
              </button>
              <button onClick={() => handleSuggestion("timeframe")} className="h-7 px-3 rounded-md text-primary/50 text-[11px] hover:text-primary hover:bg-white/[0.04] transition-all flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px]">schedule</span> switch to {timeframe === "H1" ? "1d" : "1h"}
              </button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); sendMessage(chatInput); }} className="relative flex items-center group rounded-full bg-surface border border-border-color electric-focus">
              <span className="material-symbols-outlined text-muted opacity-50 pl-4 text-[18px]">smart_toy</span>
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="w-full bg-transparent border-none outline-none font-body text-[13px] text-primary placeholder:text-muted/40 focus:ring-0 py-3.5 px-3"
                placeholder="Ask Quantra to refine strategy..."
                type="text"
              />
              <button type="submit" className="absolute right-2 p-1.5 rounded-full text-primary/40 hover:text-primary transition-colors flex items-center justify-center mr-1">
                <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
              </button>
            </form>
            <div className="mt-4 text-center">
              <span className="text-[10px] text-muted/40 font-mono tracking-wide">Quantra can make mistakes. Verify code before deployment.</span>
            </div>
          </div>
        </section>

        <section className="w-[60%] relative bg-surface overflow-hidden flex flex-col p-6 gap-6 z-10">
          {status && (
            <div className="flex flex-col gap-2 shrink-0">
              <div className="flex justify-between items-center px-1">
                <p className={`text-[12px] font-medium leading-normal flex items-center gap-2 ${status === "failed" ? "text-loss" : "text-accent"}`}>
                  <span className={`material-symbols-outlined text-[14px] ${isRunning ? "animate-spin" : ""}`}>
                    {status === "completed" ? "check_circle" : status === "failed" ? "error" : "sync"}
                  </span>
                  {status === "queued" ? "Queued..." : status === "running" ? stage || "Running Backtest..." : status === "completed" ? "Backtest Complete" : "Failed"}
                </p>
                <span className="text-[11px] text-muted font-mono">{progress}%</span>
              </div>
              <div className="h-1 bg-background-dark w-full rounded-full overflow-hidden border border-border-color">
                <div className="h-full bg-accent transition-all duration-300" style={{width: `${progress}%`}}></div>
              </div>
            </div>
          )}

          {btError && (
            <div className="p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-red-400 text-[12px] font-mono">
              {btError}
            </div>
          )}

          <div className="flex-1 overflow-y-auto scrollbar-hide space-y-6 pb-10">
            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Strategy Name</label>
                <input value={name} onChange={e => setName(e.target.value)} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary placeholder:text-muted/40 focus:outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Asset</label>
                <input value={asset} onChange={e => setAsset(e.target.value.toUpperCase())} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary placeholder:text-muted/40 focus:outline-none focus:border-accent" placeholder="SPY" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Timeframe</label>
                <select value={timeframe} onChange={e => setTimeframe(e.target.value as Timeframe)} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent">
                  <option value="M15">15 min</option>
                  <option value="H1">1 hour</option>
                  <option value="D1">1 day</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Slippage Model</label>
                <select defaultValue="10" className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent">
                  <option value="5">Conservative (5bps)</option>
                  <option value="10">Moderate (10bps)</option>
                  <option value="30">Aggressive (30bps)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">BB Period</label>
                <input type="number" value={period} onChange={e => setPeriod(Number(e.target.value))} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent" />
              </div>
              <div>
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">BB StdDev</label>
                <input type="number" step="0.1" value={stdDev} onChange={e => setStdDev(Number(e.target.value))} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent" />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Entry Rule</label>
                <input value={entryCondition} onChange={e => setEntryCondition(e.target.value)} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary placeholder:text-muted/40 focus:outline-none focus:border-accent" />
              </div>
              <div className="col-span-2">
                <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Exit Rule</label>
                <input value={exitCondition} onChange={e => setExitCondition(e.target.value)} className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary placeholder:text-muted/40 focus:outline-none focus:border-accent" />
              </div>
              {hasStopLoss && (
                <div className="col-span-2">
                  <label className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-1.5">Stop Loss (ATR multiplier)</label>
                  <input type="number" defaultValue={2} step="0.5" className="w-full bg-background-dark border border-border-color rounded-lg px-3 py-2 text-[13px] font-mono text-primary focus:outline-none focus:border-accent" />
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function Studio() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center min-h-screen bg-background-dark text-primary">Loading...</div>}>
      <StudioContent />
    </Suspense>
  );
}
