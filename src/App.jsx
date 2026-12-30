import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Activity,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  ShieldAlert,
  RefreshCw,
  Globe,
  BarChart3,
  Layers,
  Newspaper,
  Copy,
  Check,
  Wifi,
  WifiOff,
  Sliders,
  Zap,
  ExternalLink
} from 'lucide-react';

const CRISIS_KEYWORDS = [
  'war', 'missile', 'attack', 'strike', 'invasion', 'nuclear', 'bomb',
  'conflict', 'military', 'sanction', 'iran', 'israel', 'ukraine', 'russia',
  'china', 'taiwan', 'emergency', 'crash', 'collapse', 'ban', 'sec lawsuit',
  'default', 'recession', 'bank run', 'hack', 'exploit'
];

const FALLBACK_NEWS = [
  {
    title: 'Bitcoin holds steady near $48,000 ahead of $880M New Year options expiry',
    link: 'https://cointelegraph.com',
    pubDate: new Date().toISOString(),
    source: 'Fallback Feed',
    riskHit: false,
    matchedKeyword: null
  },
  {
    title: 'Put-to-call ratio ticks up as desks hedge thin holiday liquidity',
    link: 'https://cointelegraph.com',
    pubDate: new Date(Date.now() - 3600 * 1000).toISOString(),
    source: 'Fallback Feed',
    riskHit: false,
    matchedKeyword: null
  },
  {
    title: 'Macro desks watch FOMC minutes and January institutional inflows',
    link: 'https://cointelegraph.com',
    pubDate: new Date(Date.now() - 7200 * 1000).toISOString(),
    source: 'Fallback Feed',
    riskHit: false,
    matchedKeyword: null
  }
];

export default function App() {
  // Live Binance state
  const [price, setPrice] = useState(48150);
  const [change24h, setChange24h] = useState(0.42);
  const [high24h, setHigh24h] = useState(48920);
  const [low24h, setLow24h] = useState(47380);
  const [volume24h, setVolume24h] = useState(18450);
  const [binanceStatus, setBinanceStatus] = useState('loading'); // 'live' | 'fallback' | 'loading'
  const [lastUpdated, setLastUpdated] = useState(null);

  // Live News state
  const [news, setNews] = useState(FALLBACK_NEWS);
  const [newsStatus, setNewsStatus] = useState('loading'); // 'live' | 'fallback' | 'loading'
  const [detectedCrisis, setDetectedCrisis] = useState(false);

  // Interactive User Inputs
  const [putCallRatio, setPutCallRatio] = useState(1.25);
  const [maxPain, setMaxPain] = useState(48000);
  const [support, setSupport] = useState(46500);
  const [resistance, setResistance] = useState(49500);
  const [manualEmergency, setManualEmergency] = useState(false);
  const [copied, setCopied] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Multi-Timeframe Pattern Toggles
  const [timeframes, setTimeframes] = useState({
    '1H': 'neutral',
    '4H': 'bullish',
    '1D': 'neutral',
    '1W': 'bearish'
  });

  const cycleTimeframe = (tf) => {
    const order = ['bullish', 'neutral', 'bearish'];
    setTimeframes((prev) => {
      const next = order[(order.indexOf(prev[tf]) + 1) % order.length];
      return { ...prev, [tf]: next };
    });
  };

  // Fetch Live BTC Price from Binance Public API
  const fetchBinance = useCallback(async () => {
    try {
      const res = await fetch('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT');
      if (!res.ok) throw new Error('Binance API error');
      const data = await res.json();
      setPrice(parseFloat(data.lastPrice));
      setChange24h(parseFloat(data.priceChangePercent));
      setHigh24h(parseFloat(data.highPrice));
      setLow24h(parseFloat(data.lowPrice));
      setVolume24h(parseFloat(data.volume));
      setBinanceStatus('live');
      setLastUpdated(new Date());
    } catch (err) {
      setBinanceStatus('fallback');
      setLastUpdated(new Date());
    }
  }, []);

  // Fetch Live Crypto/Macro News via RSS2JSON proxy
  const fetchNews = useCallback(async () => {
    try {
      const rssUrl = encodeURIComponent('https://cointelegraph.com/rss');
      const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${rssUrl}`);
      if (!res.ok) throw new Error('News API error');
      const data = await res.json();
      if (!data.items || !data.items.length) throw new Error('Empty feed');

      let crisisFound = false;
      const parsed = data.items.slice(0, 8).map((item) => {
        const lower = `${item.title} ${item.description || ''}`.toLowerCase();
        const hit = CRISIS_KEYWORDS.find((kw) => lower.includes(kw)) || null;
        if (hit) crisisFound = true;
        return {
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          source: 'Cointelegraph RSS',
          riskHit: Boolean(hit),
          matchedKeyword: hit
        };
      });

      setNews(parsed);
      setDetectedCrisis(crisisFound);
      setNewsStatus('live');
    } catch (err) {
      setNews(FALLBACK_NEWS);
      setDetectedCrisis(false);
      setNewsStatus('fallback');
    }
  }, []);

  const refreshAll = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchBinance(), fetchNews()]);
    setRefreshing(false);
  }, [fetchBinance, fetchNews]);

  useEffect(() => {
    refreshAll();
    const priceInterval = setInterval(fetchBinance, 10000);
    const newsInterval = setInterval(fetchNews, 120000);
    return () => {
      clearInterval(priceInterval);
      clearInterval(newsInterval);
    };
  }, [refreshAll, fetchBinance, fetchNews]);

  // Composite Long/Short Probability Engine
  const analysis = useMemo(() => {
    // 1. Historical Options Expiry & Max Pain Pull (base: 49% long / 51% short)
    let optionsScore = 49;
    const distanceToMaxPain = ((maxPain - price) / price) * 100;
    optionsScore += Math.max(-6, Math.min(6, distanceToMaxPain * 1.2));
    // Extreme put/call ratio (>1.2) historically acts as contrarian hedge cushion
    if (putCallRatio > 1.25) optionsScore += 2.5;
    else if (putCallRatio < 0.7) optionsScore -= 2.5;

    // 2. Support & Resistance Position
    const range = Math.max(100, resistance - support);
    const positionRatio = (price - support) / range; // 0 near support, 1 near resistance
    const srScore = 50 + (0.5 - Math.max(0, Math.min(1, positionRatio))) * 22;

    // 3. Multi-Timeframe Pattern Score
    const weights = { '1H': 0.15, '4H': 0.25, '1D': 0.35, '1W': 0.25 };
    let mtfScore = 50;
    Object.entries(timeframes).forEach(([tf, state]) => {
      if (state === 'bullish') mtfScore += 22 * weights[tf];
      if (state === 'bearish') mtfScore -= 22 * weights[tf];
    });

    // 4. Live 24h Momentum Adjustment
    const momentumScore = 50 + Math.max(-10, Math.min(10, change24h * 1.5));

    // Weighted Composite before Emergency Override
    let longProb =
      optionsScore * 0.25 +
      srScore * 0.25 +
      mtfScore * 0.35 +
      momentumScore * 0.15;

    const emergencyActive = manualEmergency || detectedCrisis;
    if (emergencyActive) {
      longProb -= 14; // Risk-off geopolitical shock penalty
    }

    longProb = Math.round(Math.max(10, Math.min(90, longProb)));
    const shortProb = 100 - longProb;

    let biasLabel = 'Neutral / Coin Toss';
    if (emergencyActive) biasLabel = 'Risk-Off / Defensive';
    else if (longProb >= 58) biasLabel = 'Bullish Tilt';
    else if (shortProb >= 58) biasLabel = 'Bearish Tilt';

    return {
      longProb,
      shortProb,
      biasLabel,
      emergencyActive,
      optionsScore: Math.round(optionsScore),
      srScore: Math.round(srScore),
      mtfScore: Math.round(mtfScore),
      momentumScore: Math.round(momentumScore)
    };
  }, [price, change24h, putCallRatio, maxPain, support, resistance, timeframes, manualEmergency, detectedCrisis]);

  const copySnapshot = () => {
    const text = `BTC Pulse AI Snapshot (${new Date().toLocaleString()})
Price: $${price.toLocaleString(undefined, { maximumFractionDigits: 2 })} (${change24h >= 0 ? '+' : ''}${change24h.toFixed(2)}%)
Bias: ${analysis.biasLabel}
LONG: ${analysis.longProb}% | SHORT: ${analysis.shortProb}%
Emergency Override: ${analysis.emergencyActive ? 'ACTIVE' : 'Clear'}
Max Pain: $${maxPain.toLocaleString()} | P/C Ratio: ${putCallRatio.toFixed(2)}
Support: $${support.toLocaleString()} | Resistance: $${resistance.toLocaleString()}
Feed: Binance=${binanceStatus.toUpperCase()} | News=${newsStatus.toUpperCase()}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans pb-16">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight">BTC Pulse AI</h1>
              <p className="text-xs text-zinc-400">Live Probability & Risk Engine</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                binanceStatus === 'live'
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              {binanceStatus === 'live' ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              Binance: {binanceStatus === 'live' ? 'LIVE' : 'Fallback'}
            </span>

            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                newsStatus === 'live'
                  ? 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              News: {newsStatus === 'live' ? 'LIVE' : 'Fallback'}
            </span>

            <button
              onClick={refreshAll}
              className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 transition"
              title="Refresh Live Feeds"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-amber-400' : ''}`} />
            </button>

            <button
              onClick={copySnapshot}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs transition"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Snapshot'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-5 space-y-5">
        {/* Emergency Banner */}
        {analysis.emergencyActive && (
          <div className="rounded-xl bg-red-500/15 border border-red-500/40 p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-red-300">
                Emergency Geopolitical Risk Override ACTIVE
              </h2>
              <p className="text-xs text-red-200/80 mt-0.5">
                {manualEmergency
                  ? 'Manual risk-off override is enabled. Long probability penalized by -14%.'
                  : 'Crisis keyword detected in live news feed. Long probability automatically penalized by -14%.'}
              </p>
            </div>
          </div>
        )}

        {/* Top Live Price & Composite Probability Gauge */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Live Ticker */}
          <div className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mb-1">
                <span>BTC / USDT</span>
                {lastUpdated && (
                  <span>{lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                )}
              </div>
              <div className="text-3xl font-bold tracking-tight">
                ${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div
                className={`inline-flex items-center gap-1 text-sm font-semibold mt-1 ${
                  change24h >= 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {change24h >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                {change24h >= 0 ? '+' : ''}
                {change24h.toFixed(2)}% (24h)
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 mt-4 border-t border-zinc-800 text-
