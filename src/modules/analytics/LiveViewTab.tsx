import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, 
  ShoppingBag, 
  DollarSign, 
  Activity, 
  MapPin, 
  Chrome, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';

interface LiveViewTabProps {
  currency: string;
}

interface LiveOrder {
  timeAgo: string;
  name: string;
  amount: number;
  city: string;
  status: 'paid' | 'pending';
}

const CITIES = ['米兰', '罗马', '布鲁塞尔', '巴黎', '柏林', '慕尼黑', '都灵'];
const NAMES = ['张伟', '阿莱西奥', '米歇尔', '克拉拉', '路德维希', '埃琳娜', '马里奥', '乔万尼'];

export default function LiveViewTab({ currency = '€' }: LiveViewTabProps) {
  // Live states
  const [onlineUsers, setOnlineUsers] = useState(47);
  const [hourOrders, setHourOrders] = useState(8);
  const [hourSales, setHourSales] = useState(520);
  const [refreshCountdown, setRefreshCountdown] = useState(30);

  // Simulated live orders flow log
  const [orderFlow, setOrderFlow] = useState<LiveOrder[]>([
    { timeAgo: '02分钟前', name: '罗伯特', amount: 103.70, city: '米兰', status: 'paid' },
    { timeAgo: '08分钟前', name: '埃玛', amount: 45.00, city: '罗马', status: 'paid' },
    { timeAgo: '15分钟前', name: '卢卡斯', amount: 220.00, city: '布鲁塞尔', status: 'paid' },
    { timeAgo: '23分钟前', name: '让·雅克', amount: 67.00, city: '巴黎', status: 'paid' },
    { timeAgo: '31分钟前', name: '汉斯', amount: 89.00, city: '柏林', status: 'paid' },
  ]);

  // Periodic simulations
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshCountdown((prev) => {
        if (prev <= 1) {
          // Trigger a random change to simulate realistic live updates
          setOnlineUsers((u) => Math.max(30, u + Math.floor(Math.random() * 7) - 3));
          
          // 40% chance of a new order during countdown trigger
          if (Math.random() > 0.6) {
            const randomCity = CITIES[Math.floor(Math.random() * CITIES.length)];
            const randomName = NAMES[Math.floor(Math.random() * NAMES.length)];
            const randomAmt = Math.round((25 + Math.random() * 150) * 10) / 10;
            
            setHourOrders((o) => o + 1);
            setHourSales((s) => s + Math.round(randomAmt));

            setOrderFlow((flow) => [
              { timeAgo: '00分钟前', name: randomName, amount: randomAmt, city: randomCity, status: 'paid' },
              ...flow.slice(0, 4)
            ]);
          }

          return 30;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Force simulation a new purchase transaction
  const triggerLiveTransaction = () => {
    const randomCity = CITIES[Math.floor(Math.random() * CITIES.length)];
    const randomName = NAMES[Math.floor(Math.random() * NAMES.length)];
    const randomAmt = Math.round((20 + Math.random() * 180) * 10) / 10;
    
    setHourOrders(o => o + 1);
    setHourSales(s => s + Math.round(randomAmt));
    setOnlineUsers(u => u + 2);

    setOrderFlow((flow) => [
      { timeAgo: '刚刚成交', name: randomName, amount: randomAmt, city: randomCity, status: 'paid' },
      ...flow.slice(0, 4)
    ]);
  };

  return (
    <div className="space-y-6">
      
      {/* Live Header Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="live-header-board">
        {/* Onlines Card */}
        <div className="bg-white border border-slate-200 rounded p-4 flex justify-between items-center relative overflow-hidden" id="live-online-card">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">当前网店在线人数</span>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-slate-900 tracking-tight font-mono">{onlineUsers} 人</span>
              <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-100 rounded px-1 text-center font-semibold">
                ● 实时在线
              </span>
            </div>
            <p className="text-[10px] text-slate-400">系统将在 {refreshCountdown} 秒后再次重算在线会话人数</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-full">
            <Users className="w-5 h-5 text-slate-800 animate-pulse" />
          </div>
        </div>

        {/* Orders Card */}
        <div className="bg-white border border-slate-200 rounded p-4 flex justify-between items-center" id="live-orders-card">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">过去 1 小时下单数</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight font-mono">{hourOrders} 单</span>
            <p className="text-[10px] text-slate-400">实时成均成交效率良好</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-full">
            <ShoppingBag className="w-5 h-5 text-slate-800" />
          </div>
        </div>

        {/* Sales Card */}
        <div className="bg-white border border-slate-200 rounded p-4 flex justify-between items-center" id="live-sales-card">
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">过去 1 小时销售额</span>
            <span className="text-2xl font-bold text-slate-900 tracking-tight font-mono">{currency}{hourSales.toLocaleString()}</span>
            <p className="text-[10px] text-slate-400">流水顺畅归并</p>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded-full">
            <DollarSign className="w-5 h-5 text-slate-800" />
          </div>
        </div>
      </div>

      {/* Button to simulate traffic manually */}
      <div className="flex justify-between items-center bg-slate-900 text-white p-3 rounded border border-slate-800">
        <span className="text-xs font-semibold flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>自动化实时测试沙箱: 支持一键模拟海外访客下单,触发交易行为对流!</span>
        </span>
        <button 
          onClick={triggerLiveTransaction}
          className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-black p-1.5 px-3 rounded text-[11px] cursor-pointer transition-colors"
        >
          ⚡ 触发模拟订单
        </button>
      </div>

      {/* Double column - Interactive World Geolocation Heat and Actions Page Map */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Geographic distributions (Column 1-3) */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded p-4 space-y-4" id="live-geo-heat-panel">
          <div className="border-b border-slate-100 pb-2 mb-1 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest flex items-center gap-1">
              <MapPin className="w-4 h-4 text-slate-700" />
              <span>实时访客地理热度分布</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-medium">每30秒全量重分流</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Elegant text map box */}
            <div className="border border-slate-150 rounded bg-slate-50/50 p-4 flex flex-col justify-center gap-3">
              {[
                { flag: '🇮🇹', country: '意大利', users: Math.round(onlineUsers * 0.49), pct: 48.9, color: 'bg-slate-900' },
                { flag: '🇩🇪', country: '德国', users: Math.round(onlineUsers * 0.17), pct: 17.0, color: 'bg-slate-700' },
                { flag: '🇫🇷', country: '法国', users: Math.round(onlineUsers * 0.13), pct: 12.8, color: 'bg-slate-500' },
                { flag: '🇺🇸', country: '美国', users: Math.round(onlineUsers * 0.11), pct: 10.6, color: 'bg-slate-355' },
                { flag: '🇬🇧', country: '英国', users: Math.round(onlineUsers * 0.06), pct: 6.4, color: 'bg-slate-200' },
              ].map((loc) => (
                <div key={loc.country} className="space-y-1 text-xs">
                  <div className="flex justify-between text-slate-700 font-medium">
                    <span className="flex items-center gap-1.5">
                      <span>{loc.flag}</span>
                      <span>{loc.country}</span>
                    </span>
                    <span>{loc.users}人 ({loc.pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className={`h-full ${loc.color} rounded-full`} style={{ width: `${loc.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Simulated Live World Map Grid Canvas */}
            <div className="border border-slate-150 rounded p-4 flex flex-col justify-between relative h-full min-h-[190px] bg-slate-900 text-white">
              <span className="text-[8px] font-mono text-slate-500 uppercase">全球在线访客拓扑布线图</span>
              <div className="flex-1 flex items-center justify-center relative">
                {/* Simulated coordinate beacons flashing */}
                <div className="absolute top-[25%] left-[20%] w-3 h-3 bg-indigo-500 rounded-full animate-ping opacity-75" />
                <div className="absolute top-[35%] left-[45%] w-4 h-4 bg-emerald-500 rounded-full animate-ping opacity-90" />
                <div className="absolute top-[40%] left-[50%] w-3 h-3 bg-emerald-500 rounded-full animate-ping opacity-75" />
                <div className="absolute top-[28%] left-[75%] w-3 h-3 bg-amber-500 rounded-full animate-ping opacity-75" />

                <div className="text-center font-mono space-y-1">
                  <Activity className="w-7 h-7 text-emerald-400 mx-auto animate-pulse" />
                  <span className="text-[11px] font-bold text-slate-300 block">多区域活动链路实时贯通</span>
                  <p className="text-[9px] text-slate-500 max-w-[190px] mx-auto leading-normal">
                    系统内置 WebSockets 原生分流网关，正在源源不断监听和合并全球各地访问 IP...
                  </p>
                </div>
              </div>
              <div className="flex justify-between text-[8px] font-mono text-slate-600">
                <span>LAT: 45.4642 N</span>
                <span>LON: 9.1900 E</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Visitor Behavior - path lists (Column 4-5) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="live-paths-panel">
          <div className="border-b border-slate-100 pb-2 mb-2">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">📋 当前页面在线分布</h3>
          </div>
          <div className="divide-y divide-slate-150 text-xs">
            {[
              { path: '/products/classic-wool-trench', desc: '浏览经典羊毛风衣产品详情页', count: Math.round(onlineUsers * 0.35) },
              { path: '/collections/capsule-new', desc: '浏览精选极简胶囊系列商品列表', count: Math.round(onlineUsers * 0.25) },
              { path: '/cart', desc: '🛒 正在编辑及合并购物车', count: Math.round(onlineUsers * 0.15) },
              { path: '/checkouts/payment-gate', desc: '💳 正在填单并输入信用卡付款', count: Math.round(onlineUsers * 0.10) },
              { path: '/', desc: '浏览网店首选主页', count: Math.round(onlineUsers * 0.15) },
            ].map((pStat) => (
              <div key={pStat.path} className="flex justify-between items-center py-2.5">
                <div className="space-y-0.5 truncate max-w-[160px] md:max-w-xs">
                  <span className="font-mono text-[10px] text-slate-800 font-bold block">{pStat.path}</span>
                  <span className="text-[10px] text-slate-400 block">{pStat.desc}</span>
                </div>
                <span className="text-[11px] font-bold text-slate-900 bg-slate-100 rounded px-2 py-0.5 shrink-0">
                  {pStat.count} 人在看
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live Order Flow Stream & Live Channel Attribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Live checkout stream */}
        <div className="bg-white border border-slate-200 rounded p-4" id="live-order-stream-card">
          <div className="border-b border-slate-100 pb-2 mb-2 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">💰 实时最新成交流水链</h3>
            <span className="text-[9px] bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 rounded-full font-mono font-bold animate-pulse">监听就绪</span>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {orderFlow.map((order, index) => (
              <div key={index} className="flex justify-between items-center py-2.5 animate-slide-down">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    <span>买家 ** {order.name.slice(-3)}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 block">{order.timeAgo} | 地点: {order.city}</span>
                </div>
                <span className="font-black text-slate-900">{currency}{order.amount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Channel Traffic Real-time attributes */}
        <div className="bg-white border border-slate-200 rounded p-4" id="live-channel-traffic-card">
          <div className="border-b border-slate-100 pb-2 mb-2.5">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">📱 首触归因流量渠道</h3>
          </div>
          <div className="space-y-4 pt-1">
            {[
              { name: '直接访问', val: 38.3, count: Math.round(onlineUsers * 0.38) },
              { name: 'Google 搜索', val: 31.9, count: Math.round(onlineUsers * 0.31) },
              { name: 'Instagram 社交引流', val: 19.1, count: Math.round(onlineUsers * 0.19) },
              { name: 'EDM 邮件营销归属', val: 10.7, count: Math.round(onlineUsers * 0.10) },
            ].map((att) => (
              <div key={att.name} className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-650 font-medium">
                  <span>{att.name}</span>
                  <span>{att.count}人 ({att.val}%)</span>
                </div>
                <div className="w-full bg-slate-50 h-3 rounded overflow-hidden">
                  <div className="h-full bg-slate-900 rounded" style={{ width: `${att.val}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
