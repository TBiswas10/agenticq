"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBridgeStore } from "@/stores/bridgeStore";
import { api } from "@/lib/api";

const brokerIcons: Record<string, string> = {
  alpaca: "monitoring",
  ibkr: "account_balance",
  binance: "currency_bitcoin",
};

export default function BridgeConfig() {
  const router = useRouter();
  const { brokers, isConfiguring, init, updateBroker, setConfiguring, error } = useBridgeStore();
  const [selectedBroker, setSelectedBroker] = useState<string>("alpaca");
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const remote = await api.bridgeConfig.list();
        if (remote.length > 0) {
          remote.forEach((c) => updateBroker(c.broker, { api_key: c.api_key, secret_key: c.secret_key, is_live: c.is_live, label: c.label }));
          return;
        }
      } catch { /* fall through to local */ }
      init();
    })();
  }, []);

  const active = brokers.find((b) => b.broker === selectedBroker);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);

  return (
    <div className="font-body-md text-on-surface h-screen w-screen overflow-hidden flex items-center justify-center" style={{backgroundColor: '#0A0A0C', backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuBcbOZr7BHQOllxIB2q-qyUcgWsOnCr52wPpqFqxQwmqr-uGvtE88EyFkhiEl-qoMKELryXecQZ06IUzVxu6zRVQ7ZvOWV0NXEwqTJeKx4WZOn9JmoiEs5qe7D3gfI1wJh2jOKPr4UB_5oZ9euQYpi0Z7aqIcBqSteIgbrltVvH8mrd6Kz2JnbpJ2l1lJHQ43Hatf9JkxvsrWtwjb_4ZlNZo2RYGfWJWrJpqlStfhh6C-A3ayuNOJ7pAyLHWn5p24XkIdrVjyayQNQ)', backgroundSize: 'cover', backgroundPosition: 'center'}}>
      <div className="fixed inset-0 glass-overlay z-40 flex items-center justify-center p-md">
        <div className="glass-modal rounded-modal w-full max-w-2xl flex flex-col relative overflow-hidden shadow-2xl animate-fade-in-up">
          <div className="px-xl py-lg border-b border-white/10 flex flex-col gap-xs">
            <h1 className="font-label-caps text-label-caps uppercase text-primary tracking-wider">Bridge Configuration</h1>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Securely link your kernel to institutional liquidity.</p>
            <button onClick={() => router.push('/dashboard')} className="absolute top-lg right-xl text-on-surface-variant hover:text-primary transition-colors">
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          {error && (
            <div className="mx-xl mt-md p-md bg-red-900/20 border border-red-500/30 rounded-lg text-red-400 font-body-sm text-body-sm flex items-center gap-sm">
              <span className="material-symbols-outlined text-[18px]">error</span>
              {error}
            </div>
          )}

          <div className="p-xl flex flex-col gap-xl">
            <div className="flex border-b border-white/10 w-full">
              <button
                onClick={() => active && updateBroker(selectedBroker, { is_live: false })}
                className={`font-body-sm text-body-sm pb-sm px-md transition-all duration-200 font-medium active:scale-95 ${
                  active?.is_live ? "text-on-surface-variant" : "text-primary border-b-2 border-primary"
                }`}
              >
                Simulated Paper Trading
              </button>
              <button
                disabled
                className="font-body-sm text-body-sm pb-sm px-md font-medium text-on-surface-variant/30 cursor-not-allowed flex items-center gap-2"
                title="Coming soon"
              >
                Live Exchange Execution
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white/[0.03] border border-white/5 text-on-surface-variant/40">soon</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-md">
              {brokers.map((b) => (
                <button
                  key={b.broker}
                  onClick={() => setSelectedBroker(b.broker)}
                  className={`glass-card rounded-card p-md flex flex-col items-center justify-center gap-sm transition-all duration-200 group relative ${
                    selectedBroker === b.broker ? "ring-1 ring-white/20" : "ring-1 ring-transparent"
                  } hover:ring-white/20 active:scale-95`}
                >
                  <div className={`w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-xs border border-white/10 ${
                    selectedBroker !== b.broker ? "opacity-70 group-hover:opacity-100 transition-opacity" : ""
                  }`}>
                    <span className={`material-symbols-outlined group-hover:scale-110 transition-transform ${
                      selectedBroker === b.broker ? "text-primary" : "text-on-surface-variant group-hover:text-primary"
                    }`}>{brokerIcons[b.broker]}</span>
                  </div>
                  <span className={`font-body-sm text-body-sm ${selectedBroker === b.broker ? "text-primary" : "text-on-surface-variant group-hover:text-primary transition-colors"}`}>{b.label}</span>
                  {b.api_key && <div className="absolute top-sm right-sm w-2 h-2 rounded-full bg-electric-blue"></div>}
                </button>
              ))}
            </div>

            {active && (
              <div className="flex flex-col gap-lg bg-white/[0.02] p-lg rounded-card border border-white/5">
                <div className="flex flex-col gap-xs">
                  <label className="font-label-caps text-label-caps text-on-surface-variant">API Key</label>
                  <input
                    value={active.api_key}
                    onChange={(e) => { updateBroker(selectedBroker, { api_key: e.target.value }); setTestResult(null); }}
                    className="glass-input w-full px-sm py-sm font-code text-code text-primary placeholder-white/30 border-t-0 border-x-0 transition-all duration-200"
                    placeholder="PK-****************"
                    type="text"
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label className="font-label-caps text-label-caps text-on-surface-variant">Secret Key</label>
                  <div className="relative">
                    <input
                      value={active.secret_key}
                      onChange={(e) => { updateBroker(selectedBroker, { secret_key: e.target.value }); setTestResult(null); }}
                      className="glass-input w-full pl-sm pr-xl py-sm font-code text-code text-primary border-t-0 border-x-0 transition-all duration-200 tracking-widest"
                      type="password"
                      placeholder="Enter your secret key"
                    />
                  </div>
                </div>
                {selectedBroker === "alpaca" && active.api_key && active.secret_key && (
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={async () => {
                        setTesting(true);
                        setTestResult(null);
                        try {
                          const res = await api.bridge.testAlpaca(active.api_key, active.secret_key);
                          setTestResult(`Connected — Account: ${res.account_number}, Value: $${res.portfolio_value.toLocaleString()}`);
                        } catch (e: unknown) {
                          setTestResult(`Failed: ${(e as Error).message}`);
                        }
                        setTesting(false);
                      }}
                      disabled={testing}
                      className="self-start px-4 py-1.5 rounded-full bg-accent/10 text-accent text-[11px] font-mono border border-accent/20 hover:bg-accent/20 transition-all active:scale-95 disabled:opacity-40"
                    >
                      {testing ? "Testing..." : "Test Connection"}
                    </button>
                    {testResult && (
                      <div className={`text-[11px] font-mono px-3 py-2 rounded-md ${testResult.startsWith("Connected") ? "bg-profit/10 text-profit" : "bg-loss/10 text-loss"}`}>
                        {testResult}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="px-xl py-lg bg-black/20 border-t border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-sm">
              <div className={`w-2 h-2 rounded-full transition-colors ${active?.api_key ? "bg-[#00E5FF]" : "bg-white/60"} status-dot`}></div>
              <span className="font-code text-code text-on-surface-variant">
                {active?.api_key ? "Keys Configured" : "Awaiting Encryption"}
              </span>
            </div>
            <div className="flex items-center gap-md">
              <button onClick={() => router.push('/dashboard')} className="font-body-sm text-body-sm text-on-surface-variant hover:text-primary px-lg py-sm rounded-full transition-colors border border-transparent hover:border-white/10">Cancel</button>
              <button
                onClick={async () => {
                  setSyncing(true);
                  try {
                    for (const b of brokers) {
                      await api.bridgeConfig.upsert(b.broker, {
                        broker: b.broker,
                        label: b.label,
                        api_key: b.api_key,
                        secret_key: b.secret_key,
                        is_live: b.is_live,
                      });
                    }
                    router.push('/dashboard');
                  } catch { /* ignore */ }
                  setSyncing(false);
                }}
                disabled={syncing}
                className="font-body-sm text-body-sm font-medium bg-primary text-black px-xl py-sm rounded-full hover:bg-white/90 active:scale-95 transition-all duration-200 disabled:opacity-40"
              >
                {syncing ? "Saving..." : "Securely Connect"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
