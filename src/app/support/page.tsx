"use client";

import { useRouter } from "next/navigation";

const faqs = [
  { q: "How do I create a strategy?", a: "Navigate to Studio, fill in the strategy parameters (asset, indicator settings, entry/exit rules), then click Run Backtest." },
  { q: "What data sources are used?", a: "Market data is fetched via Yahoo Finance (yfinance). Daily and intraday data is cached locally for faster subsequent backtests." },
  { q: "What slippage model is applied?", a: "Three tiers: Conservative (5bps), Moderate (10bps), and Aggressive (30bps). All backtests include slippage and commission — zero-slippage is never allowed." },
  { q: "How does the look-ahead guard work?", a: "A two-layer system: (1) a 1-bar shift hard gate in the simulation engine prevents any future data leakage, and (2) a regex preflight scanner checks strategy code for forbidden patterns like shift(-1) or iloc indexing." },
  { q: "Can I deploy to a live broker?", a: "Quantra currently supports paper trading. Configure your broker API keys in Bridge — live execution will be available in a future release." },
  { q: "How is my data stored?", a: "Strategy configurations and backtest results are stored locally in SQLite. API keys are stored in your browser's local storage and never sent to our servers." },
];

const resources = [
  { title: "Documentation", desc: "API references and usage guides", icon: "menu_book" },
  { title: "Community Forum", desc: "Discuss strategies, share ideas", icon: "forum" },
  { title: "GitHub", desc: "Report issues or contribute", icon: "code" },
];

export default function Support() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#0A0A0C]">
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0C]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-4xl mx-auto px-lg h-14 flex items-center justify-between">
          <button onClick={() => router.push('/dashboard')} className="font-headline-lg text-headline-lg-mobile tracking-tighter text-primary font-bold">
            Quantra
          </button>
          <div className="flex items-center gap-md">
            <button onClick={() => router.push('/studio')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Studio</button>
            <button onClick={() => router.push('/signals')} className="text-[13px] text-on-surface-variant hover:text-primary transition-colors font-medium px-sm">Signals</button>
            <button onClick={() => router.push('/support')} className="text-[13px] text-primary font-medium px-sm">Support</button>
            <div className="w-px h-4 bg-white/[0.06] mx-sm"></div>
            <button onClick={() => router.push('/bridge')} className="p-2 rounded-full text-on-surface-variant hover:text-primary hover:bg-white/[0.04] transition-all">
              <span className="material-symbols-outlined text-[18px]">settings</span>
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-[72px] px-lg max-w-4xl mx-auto pb-xl">
        <header className="mb-xl text-center pt-lg">
          <span className="material-symbols-outlined text-4xl text-primary mb-md">support</span>
          <h1 className="text-[22px] font-semibold tracking-tight text-primary mb-1">How can we help?</h1>
          <p className="text-[14px] text-on-surface-variant">Frequently asked questions and resources</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg mb-xl">
          {resources.map((r) => (
            <button key={r.title} className="rounded-[16px] p-lg flex items-start gap-md text-left hover:bg-white/[0.04] transition-all border border-white/[0.04] hover:border-white/[0.1] bg-white/[0.02]">
              <span className="material-symbols-outlined text-2xl text-primary shrink-0">{r.icon}</span>
              <div>
                <h3 className="text-[15px] font-medium text-primary mb-0.5">{r.title}</h3>
                <p className="text-[13px] text-on-surface-variant">{r.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <section>
          <h2 className="text-[18px] font-semibold tracking-tight text-primary mb-lg">Frequently Asked Questions</h2>
          <div className="flex flex-col gap-md">
            {faqs.map((faq, i) => (
              <details key={i} className="rounded-[12px] p-lg group cursor-pointer border border-white/[0.04] hover:border-white/[0.1] transition-all bg-white/[0.02]">
                <summary className="text-[14px] font-medium text-primary flex justify-between items-center list-none">
                  <span>{faq.q}</span>
                  <span className="material-symbols-outlined text-on-surface-variant group-open:rotate-180 transition-transform">expand_more</span>
                </summary>
                <p className="mt-md text-[13px] text-on-surface-variant leading-relaxed border-t border-white/[0.04] pt-md">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="mt-xl pt-xl border-t border-white/[0.06] text-center">
          <p className="text-[14px] text-on-surface-variant mb-md">Still need help?</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-lg py-2 rounded-full bg-primary text-black text-[12px] uppercase tracking-wider font-medium hover:bg-white/90 transition-all"
          >
            Contact Support
          </button>
        </section>
      </main>
    </div>
  );
}
