# PatternPulse Backend — 24/7 Alert Server

Ye ek chhota server hai jo **hamesha chalta rehta hai** (aapka phone band ho tab bhi),
BTC aur ETH ke **real live price data** (Binance se, free) ko check karta hai, aur jab
koi candlestick pattern ya EMA cross bane, to **turant Telegram pe** alert bhej deta hai.

## Ye kya kar sakta hai (real):
- ✅ BTC/USDT aur ETH/USDT — real live price (Binance public API, koi paid key nahi chahiye)
- ✅ Bullish/Bearish Engulfing, Tweezer Top/Bottom, Pin Bar, Doji — real detection
- ✅ EMA 9×20, 20×50, 50×100, 100×200 cross — real detection
- ✅ Telegram alerts — 24/7, chahe phone band ho
- ✅ Timeframes: 5m, 15m, 1h, 1d (1m aur 1w bhi available hain, config.js mein ON karo)

## Ye abhi nahi karta (honestly bata raha hoon):
- ❌ NIFTY real data — isko real karne ke liye Zerodha Kite Connect ya Angel One SmartAPI
  jaisa broker API chahiye, jiske liye trading account + paid subscription lagta hai.
  `config.js` mein NIFTY ka structure already hai, bas `binanceSymbol` ki jagah broker API
  call jodni hogi.
- ❌ Cup & Handle, Head & Shoulders, Triangle, Flag & Pole jaise chart patterns — inka
  proper detection algorithm alag se banana padega (ye simple version nahi hai).
- ❌ Email / WhatsApp real sending — Telegram hi abhi live hai.

---

## Step-by-step: Render pe deploy karna (free tier available)

1. **GitHub account banao** (agar nahi hai) — [github.com](https://github.com)
2. Is poore `patternpulse-backend` folder ko GitHub pe ek naya repository bana ke upload karo
   - Sabse aasan: GitHub website pe "Create new repository" → "uploading an existing file"
     se saari files drag-drop kar do
3. [render.com](https://render.com) par jao, GitHub se sign in karo
4. **"New +"** → **"Web Service"** dabao
5. Apni GitHub repository select karo
6. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
7. **Environment Variables** section mein ye 2 add karo (zaroori):
   - `TELEGRAM_BOT_TOKEN` = aapka bot token (jo @BotFather ne diya tha)
   - `TELEGRAM_CHAT_ID` = aapka chat ID (jo @userinfobot ne diya tha)
8. **"Create Web Service"** dabao
9. 2-3 minute wait karo — build complete hote hi server live ho jayega
10. Jo URL milega (jaise `https://patternpulse-xxxx.onrender.com`), usko browser mein
    kholo — "PatternPulse backend — running ✓" dikhna chahiye

**Free tier note:** Render ka free tier agar 15 min tak koi visit na ho to server so jaata
hai. Isse jagaye rakhne ke liye [UptimeRobot](https://uptimerobot.com) (free) pe apna
Render URL daal do — wo har 5 min mein ping karta rahega.

---

## Step-by-step: Railway pe deploy karna (alternative)

1. [railway.app](https://railway.app) par GitHub se sign in karo
2. **"New Project"** → **"Deploy from GitHub repo"** → apni repo select karo
3. Railway khud detect kar lega ki Node.js app hai
4. **Variables** tab mein jaake ye add karo:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_CHAT_ID`
5. Deploy automatic ho jayega. **Settings → Networking → Generate Domain** se public URL milega.

---

## Settings badalna (patterns/timeframes on-off karna)

`config.js` file kholo — usme saare switches hain jaise:

```js
{ id: '5m', binanceInterval: '5m', monitor: true },   // true = ON, false = OFF
```

`true` ko `false` karo (ya ulta) jo band/chalu karna hai. File save karke GitHub pe push
karo — Render/Railway apne aap naya version deploy kar dega.

## Local pe test karna (optional, apne computer pe)

```bash
npm install
cp .env.example .env
# .env file mein apna token/chat-id daalo
npm start
```

Phir browser mein `http://localhost:3000` kholo.
