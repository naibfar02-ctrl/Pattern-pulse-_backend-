// ============================================================================
// EDIT THIS FILE TO TURN THINGS ON/OFF — no coding knowledge needed.
// Change `true` to `false` (or back) to switch anything on or off.
// After editing, commit + push to GitHub and Render/Railway will redeploy automatically.
// ============================================================================

export const INSTRUMENTS = [
  // Real live data from Binance (free, no API key needed)
  { id: 'BTCUSDT', label: 'BTC/USDT', binanceSymbol: 'BTCUSDT', currency: '$', decimals: 1, monitor: true },
  { id: 'ETHUSDT', label: 'ETH/USDT', binanceSymbol: 'ETHUSDT', currency: '$', decimals: 2, monitor: true },

  // NIFTY needs a broker API (Zerodha Kite Connect / Angel One SmartAPI) for real data —
  // that requires a trading account + paid API subscription, so it's off by default here.
  // See the README for how to wire a real NIFTY feed in.
  { id: 'NIFTY', label: 'NIFTY 50', binanceSymbol: null, currency: '₹', decimals: 2, monitor: false },
];

// Binance interval strings: https://binance-docs.github.io/apidocs/spot/en/#kline-candlestick-data
export const TIMEFRAMES = [
  { id: '1m', binanceInterval: '1m', monitor: false },
  { id: '5m', binanceInterval: '5m', monitor: true },
  { id: '15m', binanceInterval: '15m', monitor: true },
  { id: '1h', binanceInterval: '1h', monitor: true },
  { id: '1d', binanceInterval: '1d', monitor: true },
  { id: '1w', binanceInterval: '1w', monitor: false },
];

export const CANDLE_PATTERNS = {
  bull_engulf: true,
  bear_engulf: true,
  tweezer_top: true,
  tweezer_bottom: true,
  pinbar: true,
  baby_candle: false,   // doji — off by default, fires very often
};

// Only fire candlestick alerts on 1d timeframe if the candle body is at least 70% of its range
export const FULL_STRENGTH_ONLY_DAILY = false;

export const EMA_CROSSES = {
  '9_20': true,
  '20_50': true,
  '50_100': false,
  '100_200': false,
};

export const CHART_PATTERNS_ENABLED = {
  // NOTE: reliable structural chart-pattern detection (Cup & Handle, Head & Shoulders,
  // Flag & Pole, triangles) needs a proper peak/trough algorithm — this backend does NOT
  // include that yet. These flags are here as placeholders for when that's added.
  cup_handle: false,
  asc_triangle: false,
  desc_triangle: false,
  head_shoulder: false,
  inv_head_shoulder: false,
  flag_pole: false,
};

export const NOTIFY = {
  telegram: true,
  // Email/WhatsApp real sending are not wired up in this backend yet — see README.
};
