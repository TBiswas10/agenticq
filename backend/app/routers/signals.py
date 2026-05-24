import yfinance as yf
import pandas as pd
import numpy as np
from fastapi import APIRouter

router = APIRouter()

TICKERS = ["SPY", "QQQ", "TSLA", "AAPL", "NVDA", "BTC-USD"]
TF_MAP = {"D1": "1d", "H1": "60m", "M15": "15m"}


def compute_rsi(series: pd.Series, period: int = 14) -> pd.Series:
    delta = series.diff()
    gain = delta.where(delta > 0, 0.0).rolling(window=period).mean()
    loss = (-delta.where(delta < 0, 0.0)).rolling(window=period).mean()
    rs = gain / loss.replace(0, np.nan)
    return 100 - (100 / (1 + rs))


def compute_macd(series: pd.Series) -> tuple:
    e12 = series.ewm(span=12, adjust=False).mean()
    e26 = series.ewm(span=26, adjust=False).mean()
    macd_line = e12 - e26
    signal = macd_line.ewm(span=9, adjust=False).mean()
    return macd_line, signal


@router.get("/api/signals")
async def get_signals(timeframe: str = "D1"):
    interval = TF_MAP.get(timeframe, "1d")
    result = []

    for ticker in TICKERS:
        try:
            data = yf.download(ticker, period="60d", interval=interval, progress=False)
            if data.empty:
                continue
            close = data["Close"].squeeze()
            volume = data["Volume"].squeeze()

            rsi = compute_rsi(close)
            macd_line, signal = compute_macd(close)
            bb_mid = close.rolling(20).mean()
            bb_std = close.rolling(20).std()
            bb_width = ((close.rolling(20).max() - close.rolling(20).min()) / bb_mid).iloc[-1]
            vol_ratio = volume.iloc[-1] / volume.rolling(20).mean().iloc[-1]

            rsi_val = rsi.iloc[-1]
            macd_val = macd_line.iloc[-1]
            macd_signal = signal.iloc[-1]
            sma_50 = close.rolling(50).mean().iloc[-1] if len(close) >= 50 else None
            sma_200 = close.rolling(200).mean().iloc[-1] if len(close) >= 200 else None

            signals = []

            if pd.notna(rsi_val):
                if rsi_val > 70:
                    signals.append({"indicator": "RSI", "value": f"{rsi_val:.1f}", "direction": "bearish", "strength": int(min((rsi_val - 70) * 3, 95))})
                elif rsi_val < 30:
                    signals.append({"indicator": "RSI", "value": f"{rsi_val:.1f}", "direction": "bullish", "strength": int(min((30 - rsi_val) * 3, 95))})
                elif rsi_val > 55:
                    signals.append({"indicator": "RSI", "value": f"{rsi_val:.1f}", "direction": "bullish", "strength": int(min(rsi_val * 0.8, 70))})
                else:
                    signals.append({"indicator": "RSI", "value": f"{rsi_val:.1f}", "direction": "neutral", "strength": int(50 - abs(50 - rsi_val))})

            if pd.notna(macd_val) and pd.notna(macd_signal):
                bullish = macd_val > macd_signal
                strength = int(min(abs(macd_val - macd_signal) * 50, 90))
                signals.append({
                    "indicator": "MACD",
                    "value": f"{macd_val:.2f}" if not bullish else f"+{macd_val:.2f}",
                    "direction": "bullish" if bullish else "bearish",
                    "strength": strength,
                })

            if sma_50 is not None and sma_200 is not None and pd.notna(sma_50) and pd.notna(sma_200):
                golden = sma_50 > sma_200
                strength = int(min(abs(sma_50 - sma_200) / sma_200 * 500, 90))
                signals.append({
                    "indicator": "SMA Cross",
                    "value": f"{sma_50:.1f}/{sma_200:.1f}",
                    "direction": "bullish" if golden else "bearish",
                    "strength": strength,
                })

            if pd.notna(vol_ratio):
                direction = "bullish" if vol_ratio > 1.5 and close.iloc[-1] > close.iloc[-2] else ("bearish" if vol_ratio > 1.5 else "neutral")
                strength = int(min(vol_ratio * 30, 90))
                signals.append({
                    "indicator": "Volume",
                    "value": f"{vol_ratio:.1f}x",
                    "direction": direction,
                    "strength": strength,
                })

            best = max(signals, key=lambda s: s["strength"]) if signals else {"indicator": "N/A", "value": "-", "direction": "neutral", "strength": 0}

            result.append({
                "asset": ticker,
                "timeframe": timeframe,
                "direction": best["direction"],
                "strength": best["strength"],
                "signals": signals,
            })

        except Exception:
            continue

    return result
