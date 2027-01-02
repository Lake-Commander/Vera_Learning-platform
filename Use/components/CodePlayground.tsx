'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Terminal, AlertCircle, Sparkles, TrendingUp, TrendingDown, Layers, HelpCircle, Eye, Moon, Sun } from 'lucide-react';
import { toast } from 'sonner';


interface StockConfig {
  name: string;
  initialPrice: number;
  scale: number;
}

const STOCK_TEMPLATES: Record<string, StockConfig> = {
  MTNN: { name: 'MTN Nigeria Plc', initialPrice: 220.50, scale: 0.50 },
  DANGCEM: { name: 'Dangote Cement Plc', initialPrice: 530.00, scale: 1.00 },
  GTCO: { name: 'GTCO Holdings Plc', initialPrice: 44.20, scale: 0.15 },
  ZENITHBANK: { name: 'Zenith Bank Plc', initialPrice: 38.80, scale: 0.10 },
  BUAFOODS: { name: 'BUA Foods Plc', initialPrice: 370.00, scale: 0.80 }
};

const STRATEGIES = {
  breakout: `// Stock Breakout Strategy: Buy on 20-candle high, liquidate on 10-candle low
const N_BUY = 20;
const N_SELL = 10;
if (ctx.candles.length < N_BUY) return;

const recentBuy = ctx.candles.slice(-N_BUY);
const recentSell = ctx.candles.slice(-N_SELL);

const hi = Math.max(...recentBuy.map(c => c.high));
const lo = Math.min(...recentSell.map(c => c.low));

// If no stock is owned, check for a breakout buy signal
if (ctx.shares === 0) {
  if (ctx.price >= hi) {
    // Buy 100 shares of the stock with available cash
    const qty = Math.floor(ctx.cash / ctx.ask);
    const buyQty = Math.min(100, qty);
    if (buyQty > 0) {
      ctx.buy(buyQty);
      ctx.log(\`BUY BREAKOUT: Purchased \${buyQty} shares @ ₦\${ctx.ask.toFixed(2)}\`);
    }
  }
} else {
  // If we hold shares, liquidate if price slips below the exit low (Trailing Stop)
  if (ctx.price <= lo) {
    ctx.log(\`LIQUIDATION: Price slipped below low (₦\${lo.toFixed(2)}). Selling position.\`);
    ctx.liquidate();
  }
}`,
  meanReversion: `// Mean Reversion Strategy: Buy when price is below average, liquidate above
const N = 15;
if (ctx.candles.length < N) return;

const recent = ctx.candles.slice(-N);
const sum = recent.reduce((acc, c) => acc + c.close, 0);
const avg = sum / N;

// standard deviation for a simple Bollinger Band
const variance = recent.reduce((acc, c) => acc + Math.pow(c.close - avg, 2), 0) / N;
const sd = Math.sqrt(variance);

const lowerBand = avg - 1.5 * sd;
const upperBand = avg + 1.5 * sd;

if (ctx.shares === 0) {
  if (ctx.price <= lowerBand) {
    const qty = Math.floor(ctx.cash / ctx.ask);
    const buyQty = Math.min(200, qty);
    if (buyQty > 0) {
      ctx.buy(buyQty);
      ctx.log(\`MEAN REVERSION: Undervalued! Buy \${buyQty} shares @ ₦\${ctx.ask.toFixed(2)}\`);
    }
  }
} else {
  if (ctx.price >= upperBand) {
    ctx.log(\`MEAN REVERSION: Overvalued! Taking profits @ ₦\${ctx.bid.toFixed(2)}\`);
    ctx.liquidate();
  }
}`
};

const TICKS_PER_CANDLE = 30;
const INITIAL_CASH = 1000000; // Starting with ₦1,000,000 cash balance
const MAX_CANDLES = 1500;
const VISIBLE_CANDLES = 110;
const SPEED_STEPS = [1, 2, 5, 10, 20, 40, 80, 200, 500, 1000];
const GBM_SIGMA = 0.00055;
const GBM_MU = 0.000005;

interface Candle {
  open: number;
  high: number;
  low: number;
  close: number;
}

interface Trade {
  type: 'BUY' | 'SELL';
  qty: number;
  price: number;
  cashAfter: number;
  wealthAfter: number;
  timestamp: string;
}


export default function CodePlayground() {
  const [activeStock, setActiveStock] = useState<string>('MTNN');
  const [editorCode, setEditorCode] = useState<string>(STRATEGIES.breakout);
  const [lastAppliedSrc, setLastAppliedSrc] = useState<string>('');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [botEnabled, setBotEnabled] = useState<boolean>(false);
  const [botStatus, setBotStatus] = useState<'idle' | 'running' | 'error'>('idle');
  const [botError, setBotError] = useState<string>('');
  const [botLogLines, setBotLogLines] = useState<string[]>([]);
  const [trades, setTrades] = useState<Trade[]>([]);
  
  // Dynamic Portfolio Hook parameters
  const [cashBalance, setCashBalance] = useState<number>(INITIAL_CASH);
  const [ownedShares, setOwnedShares] = useState<number>(0);
  const [averagePrice, setAveragePrice] = useState<number>(0);
  const [unrealizedPnL, setUnrealizedPnL] = useState<number>(0);
  const [botTradesCount, setBotTradesCount] = useState<number>(0);
  const [botProfit, setBotProfit] = useState<number>(0);

  const [price, setPrice] = useState<number>(STOCK_TEMPLATES.MTNN.initialPrice);
  const [bid, setBid] = useState<number>(STOCK_TEMPLATES.MTNN.initialPrice);
  const [ask, setAsk] = useState<number>(STOCK_TEMPLATES.MTNN.initialPrice);
  const [currentGen, setCurrentGen] = useState<string>('gbm');
  const [distVisible, setDistVisible] = useState<boolean>(false);
  const [speedIndex, setSpeedIndex] = useState<number>(4); // Default to 20 t/s
  const [activeTab, setActiveTab] = useState<'chart' | 'dist'>('chart');

  // Canvas Refs
  const mainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const distCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Non-state Simulation Engines references to prevent React re-renders on high-speed loops
  const simState = useRef({
    candles: [] as Candle[],
    currentCandle: null as Candle | null,
    tickBuf: 0,
    lastPrice: STOCK_TEMPLATES.MTNN.initialPrice,
    lastBid: STOCK_TEMPLATES.MTNN.initialPrice,
    lastAsk: STOCK_TEMPLATES.MTNN.initialPrice,
    cash: INITIAL_CASH,
    shares: 0,
    avgPrice: 0,
    trades: [] as Trade[],
    botProfit: 0,
    botTradesCount: 0,
    scrollOffset: 0,
    variance: 0.00055 * 0.00055,
    lastShock: 0,
    hawkesLambda: 0.02,
    ob: {
      bids: new Map<number, number>(),
      asks: new Map<number, number>(),
      lastTradeTick: Math.round(STOCK_TEMPLATES.MTNN.initialPrice / 0.01),
      refTick: Math.round(STOCK_TEMPLATES.MTNN.initialPrice / 0.01),
      recentMove: 0,
      prevMid: null as number | null,
      spreadTicks: 1,
    }
  });

  const botFnRef = useRef<Function | null>(null);
  const isPlayingRef = useRef<boolean>(false);
  const loopTimeoutRef = useRef<any>(null);

  // Highlight keywords
  const getHighlightedCode = () => {
    const re = new RegExp(
      '(\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/)' + 
      '|(`(?:\\\\.|[^`\\\\])*`|"(?:\\\\.|[^"\\\\])*"|\'(?:\\\\.|[^\'\\\\])*\')' + 
      '|\\b(const|let|var|function|return|if|else|for|while|break|continue|new|typeof|instanceof|of|in|do|switch|case|default|void|delete|class|extends|try|catch|finally|throw|yield|await|async)\\b' + 
      '|\\b(true|false|null|undefined|NaN|Infinity|this)\\b' + 
      '|\\b(\\d[\\d_]*\\.?\\d*(?:[eE][+-]?\\d+)?)\\b' + 
      '|([A-Za-z_$][\\w$]*)(?=\\s*\\()',
      'g'
    );
    let out = '', last = 0, m;
    while ((m = re.exec(editorCode))) {
      out += escapeHtml(editorCode.slice(last, m.index));
      let cls = m[1] ? 'text-gray-500 italic' : m[2] ? 'text-green-500' : m[3] ? 'text-red-500 font-bold'
                : m[4] ? 'text-amber-500' : m[5] ? 'text-blue-500' : 'text-purple-500';
      out += `<span class="${cls}">${escapeHtml(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    out += escapeHtml(editorCode.slice(last));
    return out;
  };

  const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const compileBot = useCallback((codeToCompile: string) => {
    try {
      const compiled = new Function('ctx', '"use strict";\n' + codeToCompile);
      botFnRef.current = compiled;
      setBotStatus('running');
      setBotError('');
      setLastAppliedSrc(codeToCompile);
      return true;
    } catch (e: any) {
      botFnRef.current = null;
      setBotStatus('error');
      setBotError(e.message);
      return false;
    }
  }, []);

  // Sync initial setup
  useEffect(() => {
    compileBot(editorCode);
  }, [compileBot]);


  const boxMuller = () => {
    let u, v, s;
    do { u = Math.random() * 2 - 1; v = Math.random() * 2 - 1; s = u * u + v * v; } while (s >= 1 || s === 0);
    return u * Math.sqrt(-2 * Math.log(s) / s);
  };

  const studentT = (nu: number) => {
    let chi2 = 0;
    for (let i = 0; i < nu; i++) { const g = boxMuller(); chi2 += g * g; }
    return boxMuller() / Math.sqrt(chi2 / nu);
  };

  const generateNextTick = useCallback(() => {
    const s = simState.current;
    const config = STOCK_TEMPLATES[activeStock];
    const stepSize = config.scale * 0.05;
    let logRet = 0;

    switch (currentGen) {
      case 'gbm':
        logRet = GBM_MU + GBM_SIGMA * boxMuller();
        break;
      case 'jump':
        logRet = GBM_MU + GBM_SIGMA * boxMuller();
        if (Math.random() < 0.005) logRet += (Math.random() < .5 ? -1 : 1) * (3 + Math.random() * 5) * GBM_SIGMA;
        break;
      case 'studentt': {
        const nu = 4;
        const scale = GBM_SIGMA * Math.sqrt((nu - 2) / nu);
        logRet = GBM_MU + scale * studentT(nu);
        break;
      }
      case 'ou':
        logRet = 0.0035 * (Math.log(config.initialPrice) - Math.log(s.lastPrice)) + GBM_SIGMA * boxMuller();
        break;
      case 'garch': {
        const omega = GBM_SIGMA * GBM_SIGMA * (1 - 0.10 - 0.88), alpha = 0.10, beta = 0.88;
        s.variance = omega + alpha * s.lastShock * s.lastShock + beta * s.variance;
        const shock = Math.sqrt(s.variance) * boxMuller();
        s.lastShock = shock;
        logRet = GBM_MU + shock;
        break;
      }
      case 'heston': {
        const kappa = 0.02, theta = GBM_SIGMA * GBM_SIGMA, xi = 0.00004;
        s.variance += kappa * (theta - s.variance) + xi * Math.sqrt(Math.max(s.variance, 0)) * boxMuller();
        s.variance = Math.max(s.variance, 1e-12);
        logRet = GBM_MU + Math.sqrt(s.variance) * boxMuller();
        break;
      }
      case 'hawkes': {
        const base = 0.02, decay = 0.04, excite = 0.18;
        s.hawkesLambda = base + (s.hawkesLambda - base) * (1 - decay);
        logRet = GBM_MU + GBM_SIGMA * boxMuller();
        if (Math.random() < s.hawkesLambda) {
          logRet += (Math.random() < .5 ? -1 : 1) * (2 + Math.random() * 4) * GBM_SIGMA;
          s.hawkesLambda += excite;
        }
        break;
      }
      case 'orderbook': {
        const ob = s.ob;
        if (!ob.bids.size || !ob.asks.size) {
          ob.bids.clear(); ob.asks.clear();
          const midTick = Math.round(s.lastPrice / stepSize);
          for (let i = 1; i <= 8; i++) {
            ob.bids.set(midTick - i, 5 + Math.floor(Math.random() * 10));
            ob.asks.set(midTick + i, 5 + Math.floor(Math.random() * 10));
          }
        }
        const bestBid = Array.from(ob.bids.keys()).sort((a, b) => b - a)[0] || ob.lastTradeTick;
        const bestAsk = Array.from(ob.asks.keys()).sort((a, b) => a - b)[0] || ob.lastTradeTick;
        const mid = (bestBid + bestAsk) / 2;
        ob.spreadTicks = bestAsk - bestBid;
        s.lastPrice = mid * stepSize;
        return mid * stepSize;
      }
    }

    s.lastPrice *= Math.exp(logRet);
    return Math.round(s.lastPrice / stepSize) * stepSize;
  }, [currentGen, activeStock]);


  const renderChart = useCallback(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const dpr = window.devicePixelRatio || 1;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, W, H);

    const s = simState.current;
    const totalBars = s.candles.length + (s.currentCandle ? 1 : 0);
    if (totalBars === 0) return;

    const ML = 10 * dpr, MR = 90 * dpr, MT = 20 * dpr, MB = 30 * dpr, CW = W - ML - MR, CH = H - MT - MB;
    const centerBar = Math.max(0, totalBars - 1 - s.scrollOffset);
    const half = Math.floor(VISIBLE_CANDLES / 2);
    const firstBar = centerBar - half, lastBar = firstBar + VISIBLE_CANDLES - 1;

    let pMin = Infinity, pMax = -Infinity;
    for (let b = Math.max(0, firstBar); b <= lastBar; b++) {
      const c = b < s.candles.length ? s.candles[b] : s.currentCandle;
      if (!c) continue;
      if (c.low < pMin) pMin = c.low;
      if (c.high > pMax) pMax = c.high;
    }

    if (pMin === Infinity) { pMin = s.lastPrice * 0.99; pMax = s.lastPrice * 1.01; }
    const pad = (pMax - pMin) * 0.10;
    pMin -= pad; pMax += pad;
    const pRange = pMax - pMin;
    const toY = (p: number) => MT + (1 - (p - pMin) / pRange) * CH;
    const toX = (bar: number) => ML + (bar - firstBar + 0.5) * (CW / VISIBLE_CANDLES);

    // Draw grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#222';
    ctx.font = `${10 * dpr}px monospace`;
    ctx.fillStyle = '#666';
    for (let i = 0; i <= 7; i++) {
      const p = pMin + pRange * i / 7;
      const y = toY(p);
      ctx.beginPath(); ctx.moveTo(ML, y); ctx.lineTo(W - MR, y); ctx.stroke();
      ctx.fillText('₦' + p.toFixed(2), W - MR + 8 * dpr, y + 3 * dpr);
    }

    // Draw candles
    const candleW = CW / VISIBLE_CANDLES, bodyW = Math.max(1.5 * dpr, candleW * 0.72);
    for (let b = Math.max(0, firstBar); b < totalBars; b++) {
      const c = b < s.candles.length ? s.candles[b] : s.currentCandle;
      if (!c) continue;
      const bull = c.close >= c.open;
      const clr = bull ? '#22c55e' : '#ef4444';
      const cx = toX(b);
      const bTop = toY(Math.max(c.open, c.close));
      const bBot = toY(Math.min(c.open, c.close));

      ctx.strokeStyle = clr;
      ctx.beginPath();
      ctx.moveTo(cx, toY(c.high));
      ctx.lineTo(cx, toY(c.low));
      ctx.stroke();

      ctx.fillStyle = clr;
      ctx.fillRect(cx - bodyW / 2, bTop, bodyW, Math.max(1, bBot - bTop));
    }

    // Average execution price lines
    if (s.shares > 0 && s.avgPrice > 0) {
      const py = toY(s.avgPrice);
      ctx.strokeStyle = '#A2CD85';
      ctx.setLineDash([4 * dpr, 4 * dpr]);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(ML, py); ctx.lineTo(W - MR, py); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#A2CD85';
      ctx.fillText('AVG COST', W - MR + 8 * dpr, py - 6 * dpr);
    }
  }, [activeStock]);

  const drawDistribution = useCallback(() => {
    const canvas = distCanvasRef.current;
    if (!canvas || !distVisible) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#111';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#A2CD85';
    ctx.font = '12px monospace';
    ctx.fillText("Log-Return distribution snapshot mapped.", 10, 20);
  }, [distVisible]);


  const runLoop = useCallback(() => {
    if (!isPlayingRef.current) return;

    const s = simState.current;
    const currentPrice = generateNextTick();

    s.lastPrice = currentPrice;
    const spread = (currentGen === 'orderbook') ? Math.max(0.10, s.ob.spreadTicks * 0.05) : (0.10 + Math.random() * 0.50);
    s.lastBid = currentPrice;
    s.lastAsk = currentPrice + spread;

    if (!s.currentCandle) {
      s.currentCandle = { open: currentPrice, high: currentPrice, low: currentPrice, close: currentPrice };
    } else {
      s.currentCandle.high = Math.max(s.currentCandle.high, currentPrice);
      s.currentCandle.low = Math.min(s.currentCandle.low, currentPrice);
      s.currentCandle.close = currentPrice;
    }

    s.tickBuf++;
    if (s.tickBuf >= TICKS_PER_CANDLE) {
      s.candles.push({ ...s.currentCandle });
      if (s.candles.length > MAX_CANDLES) s.candles.shift();
      s.currentCandle = { open: currentPrice, high: currentPrice, low: currentPrice, close: currentPrice };
      s.tickBuf = 0;
    }

    // Execute sandbox stock trading logic context
    if (botEnabled && botFnRef.current) {
      const ctxObj = {
        price: s.lastPrice,
        bid: s.lastBid,
        ask: s.lastAsk,
        cash: s.cash,
        shares: s.shares,
        avgPrice: s.avgPrice,
        equity: s.shares * s.lastPrice,
        unrealized: s.shares * (s.lastPrice - s.avgPrice),
        candles: s.candles,
        bar: s.currentCandle,
        buy: (qty: number) => { handleOrder('BUY', qty); },
        sell: (qty: number) => { handleOrder('SELL', qty); },
        liquidate: () => { handleOrder('SELL', s.shares); },
        log: (msg: string) => { setBotLogLines(prev => [...prev.slice(-30), msg]); }
      };

      try {
        botFnRef.current(ctxObj);
      } catch (err: any) {
        setBotError(err.message);
        setBotStatus('error');
      }
    }

    setPrice(s.lastPrice);
    setBid(s.lastBid);
    setAsk(s.lastAsk);
    setCashBalance(s.cash);
    setOwnedShares(s.shares);
    setAveragePrice(s.avgPrice);
    setUnrealizedPnL(s.shares > 0 ? s.shares * (s.lastPrice - s.avgPrice) : 0);

    renderChart();
    if (distVisible) drawDistribution();

    const tps = SPEED_STEPS[speedIndex];
    loopTimeoutRef.current = setTimeout(runLoop, Math.max(10, Math.round(1000 / tps)));
  }, [currentGen, botEnabled, speedIndex, distVisible, renderChart, generateNextTick, drawDistribution, activeStock]);

  const handleOrder = (type: 'BUY' | 'SELL', qty: number) => {
    const s = simState.current;
    if (qty <= 0) return;

    if (type === 'BUY') {
      const totalCost = qty * s.lastAsk;
      if (totalCost > s.cash) {
        setBotLogLines(prev => [...prev.slice(-30), `❌ REJECTED: Insufficient cash balance for ₦${totalCost.toFixed(2)} order`]);
        return;
      }
      s.cash -= totalCost;
      s.avgPrice = ((s.avgPrice * s.shares) + totalCost) / (s.shares + qty);
      s.shares += qty;
    } else {
      if (qty > s.shares) {
        qty = s.shares; // Limit selling to actual holdings
      }
      if (qty === 0) return;
      const totalRevenue = qty * s.lastBid;
      const pnl = qty * (s.lastBid - s.avgPrice);

      s.cash += totalRevenue;
      s.shares -= qty;
      if (s.shares === 0) s.avgPrice = 0;

      if (botEnabled) {
        s.botProfit += pnl;
        s.botTradesCount++;
        setBotProfit(s.botProfit);
        setBotTradesCount(s.botTradesCount);
      }
    }

    const t: Trade = {
      type,
      qty,
      price: type === 'BUY' ? s.lastAsk : s.lastBid,
      cashAfter: s.cash,
      wealthAfter: s.cash + (s.shares * s.lastPrice),
      timestamp: new Date().toLocaleTimeString()
    };

    s.trades.push(t);
    setTrades([...s.trades]);
    setCashBalance(s.cash);
    setOwnedShares(s.shares);
    setAveragePrice(s.avgPrice);
  };

  // Switch Active Stock and reset local cache
  const handleStockSwitch = (ticker: string) => {
    setActiveStock(ticker);
    const config = STOCK_TEMPLATES[ticker];
    
    // Pause loop
    setIsRunning(false);
    isPlayingRef.current = false;
    clearTimeout(loopTimeoutRef.current);

    simState.current = {
      candles: [], currentCandle: null, tickBuf: 0, lastPrice: config.initialPrice,
      lastBid: config.initialPrice, lastAsk: config.initialPrice, cash: INITIAL_CASH,
      shares: 0, avgPrice: 0, trades: [], botProfit: 0, botTradesCount: 0, scrollOffset: 0,
      variance: 0.00055 * 0.00055, lastShock: 0, hawkesLambda: 0.02,
      ob: { bids: new Map(), asks: new Map(), lastTradeTick: Math.round(config.initialPrice / 0.01), refTick: Math.round(config.initialPrice / 0.01), recentMove: 0, prevMid: null, spreadTicks: 1 }
    };

    setPrice(config.initialPrice);
    setBid(config.initialPrice);
    setAsk(config.initialPrice);
    setCashBalance(INITIAL_CASH);
    setOwnedShares(0);
    setAveragePrice(0);
    setUnrealizedPnL(0);
    setTrades([]);
    setBotLogLines([]);
    setBotProfit(0);
    setBotTradesCount(0);

    setTimeout(() => {
      resizeCanvas();
    }, 100);
  };

  const resizeCanvas = () => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    canvas.width = canvas.clientWidth * (window.devicePixelRatio || 1);
    canvas.height = canvas.clientHeight * (window.devicePixelRatio || 1);
    renderChart();
  };

  useEffect(() => {
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [renderChart]);

  useEffect(() => {
    isPlayingRef.current = isRunning;
    if (isRunning) {
      runLoop();
    } else {
      clearTimeout(loopTimeoutRef.current);
    }
    return () => clearTimeout(loopTimeoutRef.current);
  }, [isRunning, runLoop]);


  return (
    <div className="w-full flex flex-col gap-6 font-mono select-none text-black dark:text-white pb-12">
      
      {/* Simulation Dashboard Controller */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white dark:bg-[#111] border-2 border-black dark:border-white/10 rounded-xl shadow-[4px_4px_0px_#111111] dark:shadow-[4px_4px_0px_#ffffff20]">
        <div className="flex flex-wrap items-center gap-2">
          {!isRunning ? (
            <button 
              onClick={() => setIsRunning(true)}
              className="bg-[#A2CD85] border-2 border-black hover:bg-[#8bb46c] text-black font-black uppercase text-xs px-4 py-2.5 rounded-lg shadow-[2px_2px_0px_#000] active:translate-y-[1px] cursor-pointer flex items-center gap-1.5"
            >
              <Play className="w-4 h-4" /> Start Simulation
            </button>
          ) : (
            <button 
              onClick={() => setIsRunning(false)}
              className="bg-[#FF9864] border-2 border-black hover:bg-[#e07f4d] text-black font-black uppercase text-xs px-4 py-2.5 rounded-lg shadow-[2px_2px_0px_#000] active:translate-y-[1px] cursor-pointer flex items-center gap-1.5"
            >
              <Pause className="w-4 h-4" /> Pause Simulation
            </button>
          )}

          <button 
            onClick={() => handleStockSwitch(activeStock)}
            className="bg-white dark:bg-slate-900 border-2 border-black dark:border-white/20 text-black dark:text-white font-black uppercase text-xs px-4 py-2.5 rounded-lg shadow-[2px_2px_0px_#000] dark:shadow-[2px_2px_0px_#ffffff20] active:translate-y-[1px] cursor-pointer flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" /> Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-black uppercase">
          <div className="flex items-center gap-2">
            <span>Asset:</span>
            <select 
              value={activeStock}
              onChange={(e) => handleStockSwitch(e.target.value)}
              className="bg-white dark:bg-slate-900 border-2 border-black dark:border-white/20 px-2 py-1.5 rounded-md font-bold cursor-pointer"
            >
              {Object.entries(STOCK_TEMPLATES).map(([ticker, conf]) => (
                <option key={ticker} value={ticker}>{ticker} — {conf.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>Model:</span>
            <select 
              value={currentGen}
              onChange={(e) => setCurrentGen(e.target.value)}
              className="bg-white dark:bg-slate-900 border-2 border-black dark:border-white/20 px-2 py-1.5 rounded-md font-bold cursor-pointer"
            >
              <option value="gbm">Geometric Brownian</option>
              <option value="jump">Jump-Diffusion (Merton)</option>
              <option value="studentt">Student-t Fat Tails</option>
              <option value="ou">Ornstein-Uhlenbeck</option>
              <option value="garch">GARCH(1,1) Volatility</option>
              <option value="heston">Heston Stochastic Vol</option>
              <option value="hawkes">Hawkes Self-Exciting</option>
              <option value="orderbook">Multi-Agent Order Book</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span>Speed:</span>
            <input 
              type="range" 
              min="0" max="9" 
              value={speedIndex}
              onChange={(e) => setSpeedIndex(parseInt(e.target.value))}
              className="w-24 cursor-pointer accent-black dark:accent-white" 
            />
            <span className="bg-gray-100 dark:bg-slate-800 border-2 border-black dark:border-white/20 px-2 py-0.5 rounded">
              {SPEED_STEPS[speedIndex]} t/s
            </span>
          </div>
        </div>
      </div>

      {/* Main Sandbox Grid Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* COLUMN 1: Editor & Strategy Config */}
        <div className="lg:col-span-5 p-5 bg-white dark:bg-[#111] border-2 border-black dark:border-white/10 rounded-xl shadow-[4px_4px_0px_#111111] dark:shadow-[4px_4px_0px_#ffffff20] space-y-4">
          <div className="flex items-center justify-between border-b border-gray-200 dark:border-white/10 pb-3">
            <h3 className="text-xs font-black uppercase tracking-wider flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${botStatus === 'running' ? 'bg-green-500 animate-pulse' : botStatus === 'error' ? 'bg-red-500' : 'bg-gray-400'}`} />
              SabiScript Strategy Editor
            </h3>
            
            <div className="flex items-center gap-2">
              <select 
                onChange={(e) => {
                  const s = e.target.value as keyof typeof STRATEGIES;
                  if (STRATEGIES[s]) {
                    setEditorCode(STRATEGIES[s]);
                    compileBot(STRATEGIES[s]);
                  }
                }}
                className="bg-gray-50 dark:bg-slate-900 border-2 border-black dark:border-white/20 px-2 py-1.5 rounded-md font-bold text-[10px] cursor-pointer"
              >
                <option value="">Load Template...</option>
                <option value="breakout">N-Bar Breakout Plan</option>
                <option value="meanReversion">Mean Reversion Plan</option>
              </select>

              <button 
                onClick={() => compileBot(editorCode)}
                disabled={editorCode === lastAppliedSrc}
                className="bg-[#528CF0] border-2 border-black hover:bg-blue-600 disabled:opacity-50 text-white font-black uppercase text-[10px] px-2.5 py-1.5 rounded shadow-[1.5px_1.5px_0px_#000] cursor-pointer"
              >
                Apply
              </button>
            </div>
          </div>

          {/* Interactive Code Editor Pane */}
          <div className="relative w-full h-[300px] border-2 border-black dark:border-white/20 bg-gray-50 dark:bg-slate-950 font-mono text-xs overflow-hidden">
            <pre 
              className="absolute inset-0 p-4 pointer-events-none whitespace-pre-wrap overflow-auto z-0"
              dangerouslySetInnerHTML={{ __html: getHighlightedCode() }}
            />
            <textarea
              value={editorCode}
              onChange={(e) => setEditorCode(e.target.value)}
              spellCheck="false"
              className="absolute inset-0 w-full h-full p-4 bg-transparent text-transparent caret-black dark:caret-white font-mono text-xs outline-none border-none resize-none z-10 whitespace-pre-wrap"
            />
          </div>

          {botError && (
            <div className="flex items-center gap-2 p-3 bg-red-100 border border-red-500 rounded-lg text-red-700 text-xs font-bold leading-snug">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>Compilation Fault: {botError}</span>
            </div>
          )}

          {/* Bot Console Logs */}
          <div className="space-y-2">
            <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1.5"><Terminal className="w-3.5 h-3.5"/> Strategy Thread Logger</h4>
            <div className="p-3 bg-black border border-gray-800 rounded-lg h-36 overflow-y-auto text-[11px] font-mono text-gray-400 space-y-1">
              {botLogLines.length === 0 ? (
                <span className="italic text-gray-600">Waiting for trigger sequences...</span>
              ) : (
                botLogLines.map((log, idx) => (
                  <div key={idx} className="border-b border-white/5 pb-1 last:border-none">{log}</div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* COLUMN 2: Graphic Chart Matrix */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-4 bg-white dark:bg-[#111] border-2 border-black dark:border-white/10 rounded-xl shadow-[4px_4px_0px_#111111] dark:shadow-[4px_4px_0px_#ffffff20] flex flex-col gap-4">
            
            {/* Live OHLC pricing banner */}
            <div className="flex flex-wrap items-center justify-between border-b border-gray-200 dark:border-white/10 pb-3 gap-2">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">{STOCK_TEMPLATES[activeStock].name} ({activeStock})</span>
                <span className="text-xl font-bold font-mono text-[#528CF0] tracking-wider mt-0.5">
                  ₦{price.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold uppercase font-mono">
                <div className="flex flex-col text-right">
                  <span className="text-[9px] font-black text-gray-400">Bid (Buy Limit)</span>
                  <span className="text-emerald-600">₦{bid.toFixed(2)}</span>
                </div>
                <div className="flex flex-col text-right">
                  <span className="text-[9px] font-black text-gray-400">Ask (Sell Limit)</span>
                  <span className="text-rose-600">₦{ask.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Interactive Graph Area */}
            <div className="relative w-full h-[400px] border-2 border-black dark:border-white/20 rounded-xl overflow-hidden bg-black">
              {/* Quick Buy/Sell Triggers on graph */}
              <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2">
                <button 
                  onClick={() => handleOrder('BUY', 10)}
                  className="bg-[#22c55e] border-2 border-black text-black hover:bg-emerald-600 font-black uppercase text-[10px] px-3 py-1.5 rounded shadow-[1.5px_1.5px_0px_#000] cursor-pointer"
                >
                  Buy 10 Shares
                </button>
                <button 
                  onClick={() => handleOrder('SELL', 10)}
                  className="bg-[#ef4444] border-2 border-black text-black hover:bg-rose-600 font-black uppercase text-[10px] px-3 py-1.5 rounded shadow-[1.5px_1.5px_0px_#000] cursor-pointer"
                >
                  Sell 10 Shares
                </button>
                <button 
                  onClick={() => handleOrder('SELL', ownedShares)}
                  disabled={ownedShares === 0}
                  className="bg-white disabled:opacity-40 border-2 border-black text-black hover:bg-gray-200 font-black uppercase text-[10px] px-3 py-1.5 rounded shadow-[1.5px_1.5px_0px_#000] cursor-pointer"
                >
                  Liquidate Position
                </button>
                <button 
                  onClick={() => setBotEnabled(prev => !prev)}
                  className={`border-2 border-black text-black font-black uppercase text-[10px] px-3 py-1.5 rounded shadow-[1.5px_1.5px_0px_#000] cursor-pointer transition-colors ${botEnabled ? 'bg-[#528CF0] text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
                >
                  {botEnabled ? 'Bot Active' : 'Enable Bot'}
                </button>
              </div>

              <canvas ref={mainCanvasRef} className="w-full h-full block" />
            </div>

            {/* Portfolio Status and Asset stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="p-3 bg-gray-50 dark:bg-slate-900 border-2 border-black dark:border-white/10 rounded-xl flex flex-col justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 border-b border-black/10 pb-1.5 mb-2 flex items-center gap-1.5"><Layers className="w-3.5 h-3.5"/> Portfolio Ledger</h4>
                <div className="space-y-1.5 text-xs font-mono font-black uppercase">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Holdings:</span>
                    <span>{ownedShares} units</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Avg Cost:</span>
                    <span>₦{averagePrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Cash:</span>
                    <span>₦{cashBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-slate-900 border-2 border-black dark:border-white/10 rounded-xl flex flex-col justify-between">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 border-b border-black/10 pb-1.5 mb-2 flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5"/> Bot Strategy Yield</h4>
                <div className="space-y-1.5 text-xs font-mono font-black uppercase">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Executions:</span>
                    <span>{botTradesCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Profit:</span>
                    <span className={botProfit >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      ₦{botProfit.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Open Value:</span>
                    <span className={unrealizedPnL >= 0 ? 'text-emerald-600' : 'text-rose-600'}>
                      {unrealizedPnL >= 0 ? '+' : ''}₦{unrealizedPnL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-gray-50 dark:bg-slate-900 border-2 border-black dark:border-white/10 rounded-xl">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 border-b border-black/10 pb-1.5 mb-2">Simulation Fills</h4>
                <div className="max-h-24 overflow-y-auto space-y-1 text-[11px] font-mono">
                  {trades.length === 0 ? (
                    <span className="italic text-gray-400">No transactions recorded.</span>
                  ) : (
                    trades.slice(-5).reverse().map((trade, idx) => (
                      <div key={idx} className="flex justify-between border-b border-black/5 pb-1">
                        <span className="uppercase font-bold">{trade.type} filled</span>
                        <span className="font-bold">
                          {trade.qty} units @ ₦{trade.price.toFixed(2)}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}