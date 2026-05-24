"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

const strategyExamples = [
  "buy TSLA when RSI dips below 30, sell at 70",
  "go long SPY on golden cross (50 SMA > 200 SMA)",
  "VWAP breakout on NVDA with 2x leverage",
  "mean reversion on EURUSD, 20-period BB",
];

export default function Home() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [exampleIndex, setExampleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = strategyExamples[exampleIndex];
    let timeout: NodeJS.Timeout;

    if (!isDeleting && text === current) {
      timeout = setTimeout(() => setIsDeleting(true), 2000);
    } else if (isDeleting && text === "") {
      setIsDeleting(false);
      setExampleIndex((prev) => (prev + 1) % strategyExamples.length);
    } else {
      const speed = isDeleting ? 25 : 50;
      timeout = setTimeout(() => {
        setText(isDeleting ? current.substring(0, text.length - 1) : current.substring(0, text.length + 1));
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, exampleIndex]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.target.classList.toggle("is-visible", e.isIntersecting)),
      { threshold: 0.1 }
    );
    document.querySelectorAll(".reveal-on-scroll").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="antialiased min-h-screen flex flex-col font-sans relative overflow-x-hidden bg-[#0A0A0C]">
      <div className="fixed inset-0 z-0 pointer-events-none flex justify-center items-start pt-[204px] opacity-20">
        <div className="w-[60vw] h-[409px] bg-secondary-container rounded-full blur-[120px]"></div>
      </div>
      <div className="fixed inset-0 z-0 pointer-events-none bg-grid-home" id="bg-grid"></div>

      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center gap-md px-md py-sm bg-[rgba(13,13,17,0.7)] backdrop-blur-xl border border-white/10 rounded-full mt-gutter mx-auto w-fit max-w-[calc(100%-40px)] justify-between transition-all duration-300 animate-slide-down">
        <div className="flex items-center gap-xl">
          <span className="font-headline-lg-mobile text-headline-lg-mobile tracking-tighter text-primary">Quantra</span>
          <div className="hidden md:flex items-center gap-gutter">
            <a className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-200" href="#">Docs</a>
            <a className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary transition-colors duration-200" href="#">Changelog</a>
          </div>
        </div>
        <button onClick={() => router.push('/dashboard')} className="bg-primary text-[#0A0A0C] font-body-sm text-body-sm px-lg py-sm rounded-full font-medium hover:bg-opacity-90 active:scale-95 hover:scale-105 transition-all ml-xl shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]">
          Launch App
        </button>
      </nav>

      <main className="flex-grow z-10 relative mt-[120px]">
        <section className="max-w-[1280px] mx-auto px-margin-safe pt-xxl pb-xl flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-lg font-code text-label-caps text-accent/80 tracking-widest animate-fade-in-up">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
            vectorized backtesting engine
          </div>
          <h1 className="font-headline-xl text-headline-xl text-primary lowercase tracking-tighter mb-gutter max-w-4xl animate-fade-in-up">
            describe a strategy.<br/>see if it works.
          </h1>
          <p className="font-body-md text-body-md text-[#8E8E93] max-w-2xl mb-xxl animate-fade-in-up delay-100">
            Describe a strategy. Watch it trade.
            The first platform that turns a sentence into a backtested, deployable algorithm &mdash; no coding skills required.
          </p>

          <div className="w-full max-w-2xl relative group electric-focus rounded-full transition-all duration-300 glass-panel-home pl-lg pr-sm py-sm flex items-center gap-sm animate-fade-in-up delay-200">
            <span className="material-symbols-outlined text-on-surface-variant opacity-50">smart_toy</span>
            <div className="w-full bg-transparent border-none outline-none font-body-md text-body-md text-primary focus:ring-0 px-0 flex items-center min-h-[24px]">
              <span className="text-primary/90 text-left">{text}</span>
              {text.length === 0 && !isDeleting && (
                <span className="text-on-surface-variant/40 text-left text-[16px] font-body-md">Ask Quantra to build a rule...</span>
              )}
              <span className="w-[2px] h-[18px] bg-accent ml-[1px] animate-pulse shrink-0"></span>
            </div>
            <button
              onClick={() => router.push('/studio')}
              className="bg-surface-container-highest hover:bg-surface-bright hover:scale-110 active:scale-95 text-primary rounded-full p-sm flex items-center justify-center transition-all duration-200 shrink-0"
            >
              <span className="material-symbols-outlined" style={{fontVariationSettings: "'FILL' 1"}}>arrow_upward</span>
            </button>
          </div>

          <div className="w-full mt-xxl animate-fade-in-up delay-300">
            <div className="relative mx-auto max-w-[900px]">
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-transparent to-transparent z-10 pointer-events-none"></div>
              <div className="rounded-[12px] overflow-hidden border border-white/10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.6)]">
                <div className="bg-[#0B0B0E] p-3 flex items-center gap-2 border-b border-white/5">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-loss/60"></div>
                    <div className="w-3 h-3 rounded-full bg-warning/60"></div>
                    <div className="w-3 h-3 rounded-full bg-profit/60"></div>
                  </div>
                  <div className="text-[11px] font-mono text-muted/50 mx-auto">quantra studio</div>
                </div>
                <div className="flex h-[360px] bg-[#060608]">
                  <div className="w-[45%] border-r border-white/5 p-4 flex flex-col gap-3 justify-end">
                    <div className="bg-white/[0.03] rounded-lg p-3 max-w-[85%]">
                      <p className="text-[11px] font-mono text-accent/60 mb-1">quantra</p>
                      <p className="text-[12px] text-primary/80">Ready. Describe a strategy to backtest.</p>
                    </div>
                    <div className="bg-accent/10 rounded-lg p-3 max-w-[85%] self-end">
                      <p className="text-[11px] font-mono text-primary/40 mb-1">you</p>
                      <p className="text-[12px] text-primary/90">buy TSLA when RSI dips below 30, sell at 70</p>
                    </div>
                    <div className="bg-white/[0.03] rounded-lg p-3 max-w-[85%]">
                      <p className="text-[11px] font-mono text-accent/60 mb-1">quantra</p>
                      <p className="text-[12px] text-primary/80">Parsed: RSI(14) {"<"} 30 entry, RSI(14) {">"} 70 exit on TSLA daily.</p>
                      <p className="text-[12px] text-profit/80 mt-1">Parameters ready. Hit run.</p>
                    </div>
                  </div>
                  <div className="flex-1 p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-2 h-2 rounded-full bg-profit animate-pulse"></div>
                      <span className="text-[10px] font-mono text-profit">params parsed</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-mono text-muted block mb-1">STRATEGY</label>
                        <div className="bg-white/[0.03] rounded-md px-3 py-2 text-[13px] text-primary/80">RSI Mean Reversion</div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-mono text-muted block mb-1">ASSET</label>
                          <div className="bg-white/[0.03] rounded-md px-3 py-2 text-[13px] text-primary/80 font-mono">TSLA</div>
                        </div>
                        <div>
                          <label className="text-[10px] font-mono text-muted block mb-1">TIMEFRAME</label>
                          <div className="bg-white/[0.03] rounded-md px-3 py-2 text-[13px] text-primary/80 font-mono">1d</div>
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-mono text-muted block mb-1">CONDITIONS</label>
                        <div className="space-y-1.5">
                          <div className="bg-white/[0.03] rounded-md px-3 py-2 text-[12px] font-mono text-profit/80">entry: RSI(14) cross below 30</div>
                          <div className="bg-white/[0.03] rounded-md px-3 py-2 text-[12px] font-mono text-loss/80">exit: RSI(14) cross above 70</div>
                        </div>
                      </div>
                      <div className="bg-accent/10 rounded-md px-3 py-2 mt-3">
                        <span className="text-[11px] font-mono text-accent">5/10/30 bps slippage applied</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-[1280px] mx-auto px-margin-safe py-xxl reveal-on-scroll">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <div className="text-center p-xl">
              <span className="font-code text-[40px] text-primary font-bold tracking-tight block mb-sm">30s</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">from idea to backtest result</span>
            </div>
            <div className="text-center p-xl border-x border-white/5">
              <span className="font-code text-[40px] text-primary font-bold tracking-tight block mb-sm">0</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">lines of boilerplate required</span>
            </div>
            <div className="text-center p-xl">
              <span className="font-code text-[40px] text-primary font-bold tracking-tight block mb-sm">vectorbt</span>
              <span className="font-body-sm text-body-sm text-on-surface-variant">sub-second matrix computation</span>
            </div>
          </div>
        </section>

        <section className="max-w-[1280px] mx-auto px-margin-safe pb-xxl reveal-on-scroll">
          <h2 className="font-headline-lg text-headline-lg text-primary mb-xl text-center">
            how it works
          </h2>
          <div className="flex flex-col md:flex-row gap-lg items-stretch">
            <div className="flex-1 glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <span className="font-code text-[48px] text-white/[0.03] absolute -top-2 -left-2 font-bold">01</span>
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-full glass-panel-home flex items-center justify-center mb-lg">
                  <span className="material-symbols-outlined text-primary">chat</span>
                </div>
                <h3 className="font-body-md text-body-md font-medium text-primary mb-sm">Describe</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Type your strategy in plain English. Quantra parses the intent and maps it to parameters &mdash; no syntax to learn.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center text-on-surface-variant/30 px-md hidden md:block">
              <span className="material-symbols-outlined text-3xl">arrow_forward</span>
            </div>
            <div className="flex items-center justify-center text-on-surface-variant/30 px-md block md:hidden">
              <span className="material-symbols-outlined text-3xl">arrow_downward</span>
            </div>

            <div className="flex-1 glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <span className="font-code text-[48px] text-white/[0.03] absolute -top-2 -left-2 font-bold">02</span>
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-full glass-panel-home flex items-center justify-center mb-lg">
                  <span className="material-symbols-outlined text-primary">monitoring</span>
                </div>
                <h3 className="font-body-md text-body-md font-medium text-primary mb-sm">Backtest</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  VectorBT runs a sub-second matrix backtest. Slippage (5/10/30 bps) and commission applied automatically. No look-ahead bias.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center text-on-surface-variant/30 px-md hidden md:block">
              <span className="material-symbols-outlined text-3xl">arrow_forward</span>
            </div>
            <div className="flex items-center justify-center text-on-surface-variant/30 px-md block md:hidden">
              <span className="material-symbols-outlined text-3xl">arrow_downward</span>
            </div>

            <div className="flex-1 glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <span className="font-code text-[48px] text-white/[0.03] absolute -top-2 -left-2 font-bold">03</span>
              <div className="relative z-10">
                <div className="w-10 h-10 rounded-full glass-panel-home flex items-center justify-center mb-lg">
                  <span className="material-symbols-outlined text-primary">query_stats</span>
                </div>
                <h3 className="font-body-md text-body-md font-medium text-primary mb-sm">Decide</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Examine equity curve, drawdown, trade log, and metrics. Tweak parameters and re-run in seconds. Deploy to paper trading.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-[1280px] mx-auto px-margin-safe pb-xxl reveal-on-scroll">
          <h2 className="font-headline-lg text-headline-lg text-primary mb-md text-center">
            works out of the box
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto mb-xl text-center">
            These strategies parse and run in seconds. Type them into the chat and hit run.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
            <div className="glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <div className="flex items-center gap-2 mb-md">
                <span className="text-[10px] font-mono text-accent/80 px-2 py-0.5 rounded-full bg-accent/10 border border-accent/20">mean reversion</span>
              </div>
              <code className="block text-[13px] font-mono text-primary/90 leading-relaxed mb-md">
                &ldquo;buy TSLA when RSI dips below 30, sell at 70&rdquo;
              </code>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">RSI(14)</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">TSLA</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">1d</span>
              </div>
            </div>
            <div className="glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <div className="flex items-center gap-2 mb-md">
                <span className="text-[10px] font-mono text-profit/80 px-2 py-0.5 rounded-full bg-profit/10 border border-profit/20">trend following</span>
              </div>
              <code className="block text-[13px] font-mono text-primary/90 leading-relaxed mb-md">
                &ldquo;go long SPY on golden cross, 50 SMA above 200 SMA&rdquo;
              </code>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">SMA(50)</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">SMA(200)</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">SPY</span>
              </div>
            </div>
            <div className="glass-panel-home rounded-[16px] p-xl relative overflow-hidden glass-panel-hover-home">
              <div className="flex items-center gap-2 mb-md">
                <span className="text-[10px] font-mono text-warning/80 px-2 py-0.5 rounded-full bg-warning/10 border border-warning/20">momentum</span>
              </div>
              <code className="block text-[13px] font-mono text-primary/90 leading-relaxed mb-md">
                &ldquo;VWAP breakout on NVDA with 2x leverage&rdquo;
              </code>
              <div className="flex flex-wrap gap-1.5">
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">VWAP</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">NVDA</span>
                <span className="text-[10px] font-mono text-muted px-1.5 py-0.5 bg-white/[0.03] rounded">2x</span>
              </div>
            </div>
          </div>
          <div className="text-center mt-lg">
            <button onClick={() => router.push('/studio')} className="text-[13px] font-mono text-accent hover:text-primary transition-colors">
              + try your own strategy &rarr;
            </button>
          </div>
        </section>

        <section className="max-w-[1280px] mx-auto px-margin-safe pb-xxl text-center reveal-on-scroll">
          <div className="glass-panel-home rounded-[24px] p-xxl border border-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-accent/[0.03] to-transparent pointer-events-none"></div>
            <div className="relative z-10">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-md">
                ready to stop writing boilerplate?
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-xl mx-auto mb-xl">
                No signup. No install. Just type a strategy and hit run.
              </p>
              <button
                onClick={() => router.push('/studio')}
                className="bg-primary text-[#0A0A0C] font-body-md text-body-md font-medium px-xl py-md rounded-full hover:bg-opacity-90 active:scale-95 hover:scale-105 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_30px_rgba(255,255,255,0.2)]"
              >
                Open Studio
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-7xl mx-auto px-margin-safe py-xl flex flex-col md:flex-row justify-between items-center w-full border-t border-white/5 bg-transparent mt-xxl z-10 relative">
        <div className="font-headline-lg text-headline-lg text-primary mb-md md:mb-0">Quantra</div>
        <div className="flex gap-lg items-center">
          <a className="font-code text-label-caps text-on-surface-variant opacity-80 hover:opacity-100 hover:text-primary transition-colors" href="#">Privacy</a>
          <a className="font-code text-label-caps text-on-surface-variant opacity-80 hover:opacity-100 hover:text-primary transition-colors" href="#">Terms</a>
          <a className="font-code text-label-caps text-on-surface-variant opacity-80 hover:opacity-100 hover:text-primary transition-colors" href="#">GitHub</a>
        </div>
        <div className="font-code text-label-caps text-on-surface-variant mt-md md:mt-0 opacity-50">&copy; 2026 Quantra</div>
      </footer>
    </div>
  );
}
