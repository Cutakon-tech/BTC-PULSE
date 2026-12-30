# BTC Pulse AI

Live Bitcoin probability & geopolitical risk dashboard built with React, Vite, and Tailwind CSS.

## Features
- **Live BTC/USDT Data:** Fetches spot price, 24h change, high/low, and volume from Binance Public Market Data API (`data-api.binance.vision`) with automatic fallback.
- **Live News & Geopolitical Scanner:** Pulls headlines via RSS-to-JSON and scans for crisis keywords (wars, strikes, sanctions, crashes, etc.) to trigger a risk-off penalty.
- **Composite Long / Short Engine:** Combines options expiry / Put-Call ratio / Max Pain mechanics, support & resistance positioning, multi-timeframe pattern toggles (`1H`, `4H`, `1D`, `1W`), and 24h momentum.
- **Emergency Override & Snapshot:** Toggle manual geopolitical shock simulation and copy a formatted daily snapshot to the clipboard.

## Setup & Deploy
1. Install dependencies: `npm install`
2. Run locally: `npm run dev`
3. Build for production: `npm run build`
4. Deploy on **Vercel** by importing the GitHub repository (Vite is auto-detected).

## Disclaimer
Market structure and news-risk visualization only. Not financial or trading advice.
