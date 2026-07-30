// Binance's public REST API is free and needs no API key for market data.
// Docs: https://binance-docs.github.io/apidocs/spot/en/#kline-candlestick-data

export async function fetchCandles(symbol, interval, limit = 120) {
  const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Binance API error ${res.status} for ${symbol} ${interval}`);
  }
  const raw = await res.json();
  // Each row: [openTime, open, high, low, close, volume, closeTime, ...]
  return raw.map(row => ({
    t: row[0],
    o: parseFloat(row[1]),
    h: parseFloat(row[2]),
    l: parseFloat(row[3]),
    c: parseFloat(row[4]),
    closeTime: row[6],
  }));
}
