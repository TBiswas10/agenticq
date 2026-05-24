import os
from datetime import datetime, timedelta, timezone
import yfinance as yf
import pandas as pd

CACHE_DIR = os.path.join(os.path.dirname(__file__), "..", "..", "..", "cache")


def _asset_to_yfinance(asset: str) -> str:
    overrides = {"SPY": "SPY", "QQQ": "QQQ", "TSLA": "TSLA"}
    return overrides.get(asset.upper(), asset.upper())


def _timeframe_to_interval(timeframe: str) -> str:
    return {"M15": "15m", "H1": "60m", "D1": "1d"}.get(timeframe, "1d")


def _timeframe_to_period(timeframe: str) -> str:
    return {"M15": "60d", "H1": "2y", "D1": "5y"}.get(timeframe, "2y")


def _flatten_columns(df: pd.DataFrame) -> pd.DataFrame:
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    return df


def fetch_market_data(asset: str, timeframe: str) -> str:
    ticker = _asset_to_yfinance(asset)
    interval = _timeframe_to_interval(timeframe)
    period = _timeframe_to_period(timeframe)

    cache_dir = os.path.join(CACHE_DIR, asset)
    os.makedirs(cache_dir, exist_ok=True)

    today = datetime.now(timezone.utc).strftime("%Y%m%d")
    parquet_path = os.path.join(cache_dir, f"{timeframe}_{today}.parquet")

    if os.path.exists(parquet_path):
        return parquet_path

    df = yf.download(ticker, interval=interval, period=period, progress=False, auto_adjust=True)
    if df.empty:
        raise ValueError(f"No data returned for {asset} ({timeframe})")

    df = _flatten_columns(df)
    df.index = pd.to_datetime(df.index)
    df = df.dropna()
    df.to_parquet(parquet_path)
    return parquet_path
