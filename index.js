import express from 'express';
import { fetchCandles } from './binance.js';
import { detectEMACross, detectCandlePatterns, candleBodyStrength } from './patterns.js';
import { sendTelegramMessage } from './telegram.js';
import {
  INSTRUMENTS, TIMEFRAMES, CANDLE_PATTERNS, EMA_CROSSES,
  FULL_STRENGTH_ONLY_DAILY, NOTIFY,
} from './config.js';

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const SCAN_INTERVAL_MS = parseInt(process.env.SCAN_INTERVAL_MS || '60000', 10);
const PORT = process.env.PORT || 3000;

const EMA_PAIRS = [[9, 20], [20, 50], [50, 100], [100, 200]];

// In-memory log of recent alerts (for the /status page) — resets on restart, that's fine.
const recentAlerts = [];
const MAX_LOG = 100;

// Prevents the same closed candle from re-firing the same alert on every scan tick.
const alreadyAlerted = new Set();

function logAlert(alert) {
  recentAlerts.unshift(alert);
  if (recentAlerts.length > MAX_LOG) recentAlerts.pop();
  console.log(`[alert] ${alert.time} | ${alert.instrument} ${alert.timeframe} | ${alert.name} (${alert.bias})`);
}

async function notify(alert) {
  logAlert(alert);
  if (NOTIFY.telegram) {
    const text = `🔔 ${alert.name}\n${alert.instrument} · ${alert.timeframe}\nPrice: ${alert.price}\nBias: ${alert.bias}`;
    await sendTelegramMessage(TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, text);
  }
}

async function scanInstrumentTimeframe(inst, tf) {
  if (!inst.binanceSymbol) return; // e.g. NIFTY — no live feed wired up yet, see README

  let candles;
  try {
    candles = await fetchCandles(inst.binanceSymbol, tf.binanceInterval, 220);
  } catch (err) {
    console.error(`[scan] failed to fetch ${inst.id} ${tf.id}:`, err.message);
    return;
  }
  if (!candles || candles.length < 3) return;

  // Drop the last candle if it's still "live"/unclosed — Binance's last row is the
  // currently-forming candle, so only evaluate against genuinely closed candles.
  const closed = candles.slice(0, -1);
  if (closed.length < 3) return;

  const lastClosed = closed[closed.length - 1];
  const candleKeyBase = `${inst.id}_${tf.id}_${lastClosed.t}`;

  // ---- Candlestick patterns ----
  let hits = detectCandlePatterns(closed);
  if (FULL_STRENGTH_ONLY_DAILY && tf.id === '1d') {
    const strength = candleBodyStrength(lastClosed);
    hits = hits.filter(h => h.id === 'baby_candle' || strength >= 0.7);
  }
  for (const hit of hits) {
    if (!CANDLE_PATTERNS[hit.id]) continue;
    const key = `${candleKeyBase}_${hit.id}`;
    if (alreadyAlerted.has(key)) continue;
    alreadyAlerted.add(key);
    await notify({
      time: new Date().toISOString(),
      instrument: inst.label,
      timeframe: tf.id,
      kind: 'Candlestick',
      name: hit.name,
      bias: hit.bias,
      price: lastClosed.c.toFixed(inst.decimals),
    });
  }

  // ---- EMA crosses ----
  const closes = closed.map(c => c.c);
  for (const [fastP, slowP] of EMA_PAIRS) {
    const toggleKey = `${fastP}_${slowP}`;
    if (!EMA_CROSSES[toggleKey]) continue;
    const dir = detectEMACross(closes, fastP, slowP);
    if (!dir) continue;
    const key = `${candleKeyBase}_ema_${toggleKey}`;
    if (alreadyAlerted.has(key)) continue;
    alreadyAlerted.add(key);
    await notify({
      time: new Date().toISOString(),
      instrument: inst.label,
      timeframe: tf.id,
      kind: 'EMA Cross',
      name: `EMA ${fastP} × EMA ${slowP} cross`,
      bias: dir,
      price: lastClosed.c.toFixed(inst.decimals),
    });
  }

  // Trim the dedupe set so it doesn't grow forever
  if (alreadyAlerted.size > 5000) {
    const arr = Array.from(alreadyAlerted);
    alreadyAlerted.clear();
    arr.slice(-2000).forEach(k => alreadyAlerted.add(k));
  }
}

async function runScan() {
  const monitoredInst = INSTRUMENTS.filter(i => i.monitor);
  const monitoredTF = TIMEFRAMES.filter(t => t.monitor);
  for (const inst of monitoredInst) {
    for (const tf of monitoredTF) {
      await scanInstrumentTimeframe(inst, tf);
    }
  }
}

// ---------------- Web server (status page + health check for Render/Railway) ----------------
const app = express();

app.get('/', (req, res) => {
  const html = `
    <html><head><title>PatternPulse backend</title>
    <style>
      body{font-family:monospace;background:#0a0e13;color:#e8edf2;padding:20px;}
      h1{color:#2ed9a0;} .a{border-left:3px solid #2ed9a0;padding:8px 12px;margin:8px 0;background:#111820;}
      .a.bearish{border-color:#ff5d73;}
    </style></head><body>
    <h1>PatternPulse backend — running ✓</h1>
    <p>Monitoring: ${INSTRUMENTS.filter(i=>i.monitor).map(i=>i.label).join(', ') || 'none'}</p>
    <p>Timeframes: ${TIMEFRAMES.filter(t=>t.monitor).map(t=>t.id).join(', ') || 'none'}</p>
    <p>Scan interval: ${SCAN_INTERVAL_MS/1000}s</p>
    <h3>Last ${recentAlerts.length} alerts</h3>
    ${recentAlerts.map(a=>`<div class="a ${a.bias}">${a.time} — ${a.instrument} ${a.timeframe} — <b>${a.name}</b> (${a.bias}) @ ${a.price}</div>`).join('') || '<p>No alerts yet.</p>'}
    </body></html>
  `;
  res.send(html);
});

app.get('/health', (req, res) => res.json({ ok: true, uptime: process.uptime() }));

app.listen(PORT, () => {
  console.log(`PatternPulse backend listening on port ${PORT}`);
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('WARNING: TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not set — alerts will not be sent.');
  }
  runScan(); // run once immediately on boot
  setInterval(runScan, SCAN_INTERVAL_MS);
});
