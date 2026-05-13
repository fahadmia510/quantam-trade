import React, { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, Wallet, History, Award, Settings, Menu, X } from 'lucide-react';

const BinaryTradingPlatform = () => {
  // Core state
  const [balance, setBalance] = useState(10000);
  const [selectedAsset, setSelectedAsset] = useState('BTC/USD');
  const [tradeAmount, setTradeAmount] = useState(10);
  const [timeframe, setTimeframe] = useState(60);
  const [activeTrades, setActiveTrades] = useState([]);
  const [tradeHistory, setTradeHistory] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Asset categories
  const assets = {
    crypto: [
      { name: 'BTC/USD', basePrice: 67000, volatility: 500 },
      { name: 'ETH/USD', basePrice: 3200, volatility: 100 },
      { name: 'BNB/USD', basePrice: 580, volatility: 30 },
      { name: 'SOL/USD', basePrice: 145, volatility: 15 },
    ],
    forex: [
      { name: 'EUR/USD', basePrice: 1.08, volatility: 0.002 },
      { name: 'GBP/USD', basePrice: 1.26, volatility: 0.003 },
      { name: 'USD/JPY', basePrice: 151.5, volatility: 0.5 },
      { name: 'AUD/USD', basePrice: 0.65, volatility: 0.002 },
    ],
    stocks: [
      { name: 'AAPL', basePrice: 175, volatility: 3 },
      { name: 'GOOGL', basePrice: 141, volatility: 2.5 },
      { name: 'TSLA', basePrice: 175, volatility: 8 },
      { name: 'MSFT', basePrice: 380, volatility: 5 },
    ]
  };

  const allAssets = [...assets.crypto, ...assets.forex, ...assets.stocks];
  const currentAssetData = allAssets.find(a => a.name === selectedAsset);

  // Generate realistic price movement
  const generatePrice = (basePrice, volatility) => {
    const trend = Math.sin(Date.now() / 10000) * volatility * 0.3;
    const noise = (Math.random() - 0.5) * volatility;
    return basePrice + trend + noise;
  };

  // Initialize chart data
  useEffect(() => {
    const initialData = [];
    const now = Date.now();
    for (let i = 100; i >= 0; i--) {
      initialData.push({
        time: now - i * 1000,
        price: generatePrice(currentAssetData.basePrice, currentAssetData.volatility),
      });
    }
    setChartData(initialData);
    setCurrentPrice(initialData[initialData.length - 1].price);
  }, [selectedAsset]);

  // Update price in real-time
  useEffect(() => {
    const interval = setInterval(() => {
      const newPrice = generatePrice(currentAssetData.basePrice, currentAssetData.volatility);
      setCurrentPrice(newPrice);
      setChartData(prev => {
        const updated = [...prev, { time: Date.now(), price: newPrice }];
        return updated.slice(-100);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentAssetData]);

  // Update active trades
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTrades(prev => {
        return prev.map(trade => {
          const remaining = trade.expiryTime - Date.now();
          if (remaining <= 0) {
            // Trade expired, calculate result
            const profit = trade.direction === 'call' 
              ? (currentPrice > trade.entryPrice ? trade.amount * 0.85 : -trade.amount)
              : (currentPrice < trade.entryPrice ? trade.amount * 0.85 : -trade.amount);
            
            setBalance(b => b + trade.amount + profit);
            setTradeHistory(h => [{
              ...trade,
              exitPrice: currentPrice,
              profit,
              status: profit > 0 ? 'win' : 'loss',
              exitTime: Date.now()
            }, ...h]);
            
            return null;
          }
          return { ...trade, timeRemaining: remaining };
        }).filter(Boolean);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentPrice]);

  const placeTrade = (direction) => {
    if (tradeAmount > balance) {
      alert('অপর্যাপ্ত ব্যালেন্স!');
      return;
    }

    const trade = {
      id: Date.now(),
      asset: selectedAsset,
      direction,
      amount: tradeAmount,
      entryPrice: currentPrice,
      entryTime: Date.now(),
      expiryTime: Date.now() + (timeframe * 1000),
      timeRemaining: timeframe * 1000,
      timeframe
    };

    setActiveTrades(prev => [...prev, trade]);
    setBalance(b => b - tradeAmount);
  };

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const winRate = tradeHistory.length > 0 
    ? ((tradeHistory.filter(t => t.status === 'win').length / tradeHistory.length) * 100).toFixed(1)
    : 0;

  const totalProfit = tradeHistory.reduce((sum, t) => sum + t.profit, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white font-sans">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Space+Mono:wght@400;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Space Mono', monospace;
          overflow-x: hidden;
        }
        
        .font-display {
          font-family: 'Orbitron', sans-serif;
        }
        
        .glow-text {
          text-shadow: 0 0 10px rgba(168, 85, 247, 0.5),
                       0 0 20px rgba(168, 85, 247, 0.3),
                       0 0 30px rgba(168, 85, 247, 0.2);
        }
        
        .glow-box {
          box-shadow: 0 0 20px rgba(168, 85, 247, 0.3),
                      0 0 40px rgba(168, 85, 247, 0.1);
        }
        
        .neon-border {
          border: 1px solid rgba(168, 85, 247, 0.3);
          box-shadow: inset 0 0 20px rgba(168, 85, 247, 0.1),
                      0 0 20px rgba(168, 85, 247, 0.2);
        }
        
        @keyframes pulse-glow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(168, 85, 247, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(168, 85, 247, 0.5);
          }
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.5s ease-out;
        }
        
        .chart-grid {
          background-image: 
            linear-gradient(rgba(168, 85, 247, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(168, 85, 247, 0.05) 1px, transparent 1px);
          background-size: 50px 30px;
        }
        
        .cyber-grid {
          background-image: 
            linear-gradient(rgba(168, 85, 247, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(168, 85, 247, 0.03) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        
        .scrollbar-thin::-webkit-scrollbar {
          width: 6px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.5);
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: rgba(168, 85, 247, 0.3);
          border-radius: 3px;
        }
        
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: rgba(168, 85, 247, 0.5);
        }
      `}</style>

      {/* Header */}
      <header className="border-b border-purple-500/20 backdrop-blur-xl bg-slate-950/50 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-purple-500/10 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="font-display text-2xl md:text-3xl font-black glow-text">
              QUANTUM<span className="text-purple-400">TRADE</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-2 rounded-lg neon-border">
              <Wallet size={20} className="text-purple-400" />
              <span className="font-display font-bold text-lg">
                ${balance.toFixed(2)}
              </span>
            </div>
            <button className="p-2 hover:bg-purple-500/10 rounded-lg transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-73px)]">
        {/* Sidebar */}
        <aside className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0
          fixed lg:relative
          w-72 bg-slate-950/50 backdrop-blur-xl border-r border-purple-500/20
          transition-transform duration-300 z-40 h-full
          cyber-grid
        `}>
          <div className="p-4 space-y-4 h-full flex flex-col">
            <div className="md:hidden bg-gradient-to-r from-purple-500/20 to-pink-500/20 px-4 py-3 rounded-lg neon-border">
              <div className="flex items-center gap-2">
                <Wallet size={20} className="text-purple-400" />
                <span className="font-display font-bold text-lg">
                  ${balance.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 p-3 rounded-lg border border-green-500/20">
                <div className="text-green-400 text-xs font-bold mb-1">WIN RATE</div>
                <div className="font-display text-xl font-black">{winRate}%</div>
              </div>
              <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 p-3 rounded-lg border border-purple-500/20">
                <div className="text-purple-400 text-xs font-bold mb-1">PROFIT</div>
                <div className={`font-display text-xl font-black ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${Math.abs(totalProfit).toFixed(0)}
                </div>
              </div>
            </div>

            {/* Asset Categories */}
            <div className="flex-1 overflow-y-auto scrollbar-thin space-y-3">
              <div>
                <h3 className="text-purple-400 text-xs font-bold mb-2 flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-purple-500/50"></span>
                  CRYPTO
                </h3>
                <div className="space-y-1">
                  {assets.crypto.map(asset => (
                    <button
                      key={asset.name}
                      onClick={() => setSelectedAsset(asset.name)}
                      className={`
                        w-full text-left px-3 py-2 rounded-lg transition-all
                        ${selectedAsset === asset.name 
                          ? 'bg-purple-500/20 neon-border text-purple-300 font-bold' 
                          : 'hover:bg-purple-500/5 text-gray-400'
                        }
                      `}
                    >
                      {asset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-pink-400 text-xs font-bold mb-2 flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-pink-500/50"></span>
                  FOREX
                </h3>
                <div className="space-y-1">
                  {assets.forex.map(asset => (
                    <button
                      key={asset.name}
                      onClick={() => setSelectedAsset(asset.name)}
                      className={`
                        w-full text-left px-3 py-2 rounded-lg transition-all
                        ${selectedAsset === asset.name 
                          ? 'bg-purple-500/20 neon-border text-purple-300 font-bold' 
                          : 'hover:bg-purple-500/5 text-gray-400'
                        }
                      `}
                    >
                      {asset.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-cyan-400 text-xs font-bold mb-2 flex items-center gap-2">
                  <span className="w-6 h-0.5 bg-cyan-500/50"></span>
                  STOCKS
                </h3>
                <div className="space-y-1">
                  {assets.stocks.map(asset => (
                    <button
                      key={asset.name}
                      onClick={() => setSelectedAsset(asset.name)}
                      className={`
                        w-full text-left px-3 py-2 rounded-lg transition-all
                        ${selectedAsset === asset.name 
                          ? 'bg-purple-500/20 neon-border text-purple-300 font-bold' 
                          : 'hover:bg-purple-500/5 text-gray-400'
                        }
                      `}
                    >
                      {asset.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="p-4 md:p-6 space-y-4">
            {/* Chart Section */}
            <div className="bg-slate-950/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 overflow-hidden">
              <div className="p-4 border-b border-purple-500/20 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-black text-purple-300">{selectedAsset}</h2>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="font-display text-3xl font-black">
                      ${currentPrice.toFixed(currentAssetData.name.includes('USD/JPY') ? 1 : 2)}
                    </span>
                    {chartData.length > 1 && (
                      <span className={`flex items-center gap-1 text-sm font-bold ${
                        chartData[chartData.length - 1].price > chartData[chartData.length - 2].price
                          ? 'text-green-400'
                          : 'text-red-400'
                      }`}>
                        {chartData[chartData.length - 1].price > chartData[chartData.length - 2].price 
                          ? <TrendingUp size={16} /> 
                          : <TrendingDown size={16} />
                        }
                        {Math.abs(
                          ((chartData[chartData.length - 1].price - chartData[chartData.length - 2].price) / 
                          chartData[chartData.length - 2].price) * 100
                        ).toFixed(2)}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Chart */}
              <div className="h-80 md:h-96 p-4 chart-grid relative">
                {chartData.length > 0 && (() => {
                  const minPrice = Math.min(...chartData.map(p => p.price));
                  const maxPrice = Math.max(...chartData.map(p => p.price));
                  const priceRange = maxPrice - minPrice;
                  
                  return (
                    <div className="w-full h-full relative">
                      {/* Price bars as visual elements */}
                      <div className="absolute inset-0 flex items-end justify-between gap-0.5">
                        {chartData.map((d, i) => {
                          const heightPercent = ((d.price - minPrice) / priceRange) * 100;
                          const isUp = i > 0 && d.price > chartData[i-1].price;
                          
                          return (
                            <div
                              key={i}
                              className="flex-1 relative group"
                              style={{
                                height: `${Math.max(heightPercent, 2)}%`,
                              }}
                            >
                              <div 
                                className={`w-full h-full transition-all ${
                                  isUp 
                                    ? 'bg-gradient-to-t from-green-500/40 to-green-400/60' 
                                    : 'bg-gradient-to-t from-red-500/40 to-red-400/60'
                                }`}
                                style={{
                                  boxShadow: isUp 
                                    ? '0 0 10px rgba(34, 197, 94, 0.3)' 
                                    : '0 0 10px rgba(239, 68, 68, 0.3)'
                                }}
                              />
                              {/* Tooltip on hover */}
                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block bg-slate-900 border border-purple-500/50 rounded-lg px-3 py-2 text-xs whitespace-nowrap z-10">
                                <div className="font-bold text-purple-300">${d.price.toFixed(2)}</div>
                                <div className="text-gray-400 text-xs">
                                  {new Date(d.time).toLocaleTimeString()}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      
                      {/* Overlay line chart */}
                      <svg 
                        className="absolute inset-0 w-full h-full pointer-events-none"
                        viewBox="0 0 1000 400"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="50%" stopColor="#ec4899" />
                            <stop offset="100%" stopColor="#06b6d4" />
                          </linearGradient>
                          <filter id="glow">
                            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                            <feMerge>
                              <feMergeNode in="coloredBlur"/>
                              <feMergeNode in="SourceGraphic"/>
                            </feMerge>
                          </filter>
                        </defs>
                        
                        <polyline
                          fill="none"
                          stroke="url(#lineGradient)"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          filter="url(#glow)"
                          points={chartData.map((d, i) => {
                            const x = (i / (chartData.length - 1)) * 1000;
                            const y = 400 - (((d.price - minPrice) / priceRange) * 380) - 10;
                            return `${x},${y}`;
                          }).join(' ')}
                        />
                        
                        {/* Current price indicator */}
                        <circle
                          cx="1000"
                          cy={400 - (((currentPrice - minPrice) / priceRange) * 380) - 10}
                          r="8"
                          fill="#a855f7"
                          filter="url(#glow)"
                        >
                          <animate
                            attributeName="r"
                            values="8;12;8"
                            dur="1.5s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      </svg>
                      
                      {/* Price labels */}
                      <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between text-xs text-gray-400 pr-2">
                        <div className="bg-slate-900/80 px-2 py-1 rounded">${maxPrice.toFixed(2)}</div>
                        <div className="bg-slate-900/80 px-2 py-1 rounded">${((maxPrice + minPrice) / 2).toFixed(2)}</div>
                        <div className="bg-slate-900/80 px-2 py-1 rounded">${minPrice.toFixed(2)}</div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* Trading Panel */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-slate-950/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6 space-y-4">
                <h3 className="font-display text-xl font-bold text-purple-300">TRADE SETUP</h3>
                
                <div>
                  <label className="text-sm text-gray-400 mb-2 block">AMOUNT ($)</label>
                  <input
                    type="number"
                    value={tradeAmount}
                    onChange={(e) => setTradeAmount(Number(e.target.value))}
                    className="w-full bg-slate-900/50 border border-purple-500/30 rounded-lg px-4 py-3 text-white font-display text-lg focus:outline-none focus:border-purple-500 transition-colors"
                    min="1"
                  />
                  <div className="flex gap-2 mt-2">
                    {[10, 50, 100, 500].map(amount => (
                      <button
                        key={amount}
                        onClick={() => setTradeAmount(amount)}
                        className="flex-1 bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 rounded-lg py-2 text-sm font-bold transition-colors"
                      >
                        ${amount}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-gray-400 mb-2 block">TIMEFRAME</label>
                  <div className="grid grid-cols-4 gap-2">
                    {[30, 60, 120, 300].map(time => (
                      <button
                        key={time}
                        onClick={() => setTimeframe(time)}
                        className={`
                          py-3 rounded-lg font-bold text-sm transition-all
                          ${timeframe === time
                            ? 'bg-purple-500 text-white'
                            : 'bg-slate-900/50 border border-purple-500/30 hover:bg-purple-500/10'
                          }
                        `}
                      >
                        {time < 60 ? `${time}s` : `${time/60}m`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button
                    onClick={() => placeTrade('call')}
                    disabled={tradeAmount > balance}
                    className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-display font-black text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-all animate-pulse-glow"
                  >
                    <TrendingUp size={24} />
                    CALL
                  </button>
                  <button
                    onClick={() => placeTrade('put')}
                    disabled={tradeAmount > balance}
                    className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-display font-black text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-all animate-pulse-glow"
                  >
                    <TrendingDown size={24} />
                    PUT
                  </button>
                </div>
              </div>

              {/* Active Trades */}
              <div className="bg-slate-950/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6">
                <h3 className="font-display text-xl font-bold text-purple-300 mb-4 flex items-center gap-2">
                  <Award size={24} />
                  ACTIVE TRADES ({activeTrades.length})
                </h3>
                <div className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin">
                  {activeTrades.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No active trades
                    </div>
                  ) : (
                    activeTrades.map(trade => (
                      <div key={trade.id} className="bg-slate-900/50 border border-purple-500/30 rounded-lg p-4 animate-slide-up">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-display font-bold">{trade.asset}</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            trade.direction === 'call' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {trade.direction.toUpperCase()}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <div className="text-gray-400 text-xs">Entry</div>
                            <div className="font-bold">${trade.entryPrice.toFixed(2)}</div>
                          </div>
                          <div>
                            <div className="text-gray-400 text-xs">Amount</div>
                            <div className="font-bold">${trade.amount}</div>
                          </div>
                        </div>
                        <div className="mt-3 bg-purple-500/10 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-purple-500 to-pink-500 h-full transition-all"
                            style={{ 
                              width: `${(trade.timeRemaining / (trade.timeframe * 1000)) * 100}%` 
                            }}
                          />
                        </div>
                        <div className="text-center mt-2 font-display text-lg font-bold text-purple-300">
                          {formatTime(trade.timeRemaining)}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Trade History */}
            <div className="bg-slate-950/50 backdrop-blur-xl rounded-2xl border border-purple-500/20 p-6">
              <h3 className="font-display text-xl font-bold text-purple-300 mb-4 flex items-center gap-2">
                <History size={24} />
                TRADE HISTORY
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-purple-500/20 text-gray-400 text-xs">
                      <th className="text-left py-3 px-2">ASSET</th>
                      <th className="text-left py-3 px-2">TYPE</th>
                      <th className="text-right py-3 px-2">ENTRY</th>
                      <th className="text-right py-3 px-2">EXIT</th>
                      <th className="text-right py-3 px-2">AMOUNT</th>
                      <th className="text-right py-3 px-2">PROFIT</th>
                      <th className="text-center py-3 px-2">RESULT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tradeHistory.slice(0, 10).map(trade => (
                      <tr key={trade.id} className="border-b border-purple-500/10 hover:bg-purple-500/5 transition-colors">
                        <td className="py-3 px-2 font-bold">{trade.asset}</td>
                        <td className="py-3 px-2">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            trade.direction === 'call' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {trade.direction.toUpperCase()}
                          </span>
                        </td>
                        <td className="text-right py-3 px-2">${trade.entryPrice.toFixed(2)}</td>
                        <td className="text-right py-3 px-2">${trade.exitPrice.toFixed(2)}</td>
                        <td className="text-right py-3 px-2">${trade.amount}</td>
                        <td className={`text-right py-3 px-2 font-bold ${
                          trade.profit > 0 ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {trade.profit > 0 ? '+' : ''}${trade.profit.toFixed(2)}
                        </td>
                        <td className="text-center py-3 px-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                            trade.status === 'win' 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-red-500/20 text-red-400'
                          }`}>
                            {trade.status === 'win' ? 'WIN' : 'LOSS'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {tradeHistory.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No trade history yet
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default BinaryTradingPlatform;
