// Real rule-based technical analysis math — no simulation here.

export function calcEMA(closes, period) {
  const k = 2 / (period + 1);
  const out = new Array(closes.length).fill(null);
  let ema = null;
  for (let i = 0; i < closes.length; i++) {
    if (i === period - 1) {
      const slice = closes.slice(0, period);
      ema = slice.reduce((a, b) => a + b, 0) / period;
      out[i] = ema;
    } else if (i >= period) {
      ema = closes[i] * k + ema * (1 - k);
      out[i] = ema;
    }
  }
  return out;
}

// Detect EMA cross between the last two closed candles
export function detectEMACross(closes, fastPeriod, slowPeriod) {
  const fast = calcEMA(closes, fastPeriod);
  const slow = calcEMA(closes, slowPeriod);
  const n = closes.length;
  if (n < 2) return null;
  const f1 = fast[n - 1], f2 = fast[n - 2];
  const s1 = slow[n - 1], s2 = slow[n - 2];
  if (f1 == null || f2 == null || s1 == null || s2 == null) return null;
  if (f2 <= s2 && f1 > s1) return 'bullish';
  if (f2 >= s2 && f1 < s1) return 'bearish';
  return null;
}

// Detect candlestick patterns on the last two closed candles.
// candles: array of {o,h,l,c} — oldest first, last item = most recently CLOSED candle.
export function detectCandlePatterns(candles) {
  if (candles.length < 3) return [];
  const found = [];
  const c0 = candles[candles.length - 1];
  const c1 = candles[candles.length - 2];

  const body = c => Math.abs(c.c - c.o);
  const range = c => Math.max(c.h - c.l, 0.0000001);
  const isGreen = c => c.c >= c.o;
  const isRed = c => c.c < c.o;

  if (isRed(c1) && isGreen(c0) && c0.o <= c1.c && c0.c >= c1.o && body(c0) > body(c1)) {
    found.push({ id: 'bull_engulf', name: 'Bullish Engulfing', bias: 'bullish' });
  }
  if (isGreen(c1) && isRed(c0) && c0.o >= c1.c && c0.c <= c1.o && body(c0) > body(c1)) {
    found.push({ id: 'bear_engulf', name: 'Bearish Engulfing', bias: 'bearish' });
  }
  if (Math.abs(c0.h - c1.h) / range(c1) < 0.08 && isGreen(c1) && isRed(c0)) {
    found.push({ id: 'tweezer_top', name: 'Tweezer Top', bias: 'bearish' });
  }
  if (Math.abs(c0.l - c1.l) / range(c1) < 0.08 && isRed(c1) && isGreen(c0)) {
    found.push({ id: 'tweezer_bottom', name: 'Tweezer Bottom', bias: 'bullish' });
  }
  const upperWick = c0.h - Math.max(c0.o, c0.c);
  const lowerWick = Math.min(c0.o, c0.c) - c0.l;
  if (body(c0) / range(c0) < 0.35) {
    if (lowerWick >= body(c0) * 2 && lowerWick > upperWick) {
      found.push({ id: 'pinbar', name: 'Pin Bar (bullish)', bias: 'bullish' });
    } else if (upperWick >= body(c0) * 2 && upperWick > lowerWick) {
      found.push({ id: 'pinbar', name: 'Pin Bar (bearish)', bias: 'bearish' });
    }
  }
  if (body(c0) / range(c0) < 0.12) {
    found.push({ id: 'baby_candle', name: 'Baby Candle (Doji)', bias: 'neutral' });
  }
  return found;
}

export function candleBodyStrength(candle) {
  const range = Math.max(candle.h - candle.l, 0.0000001);
  return Math.abs(candle.c - candle.o) / range;
}
