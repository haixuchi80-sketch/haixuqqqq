import React, { useState, useMemo } from 'react';
import { useOrderStore } from '../../stores/orderStore';
import { useShopStore } from '../../stores/shopStore';
import { 
  TrendingUp, 
  ShoppingBag, 
  DollarSign, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  ChevronDown, 
  CheckCircle,
  HelpCircle,
  Globe,
  Compass,
  ArrowRight,
  TrendingDown,
  Calendar
} from 'lucide-react';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend 
} from 'recharts';

interface OverviewTabProps {
  currency: string;
}

type Period = 'today' | 'yesterday' | '7days' | 'month' | 'custom';
type ChartType = 'line' | 'bar' | 'area';
type MetricType = 'sales' | 'orders' | 'visitors' | 'conversion';

export default function OverviewTab({ currency = '€' }: OverviewTabProps) {
  const { orders } = useOrderStore();
  const { settings } = useShopStore();
  
  const [period, setPeriod] = useState<Period>('month');
  const [comparePrev, setComparePrev] = useState(true);
  const [chartType, setChartType] = useState<ChartType>('area');
  const [activeMetric, setActiveMetric] = useState<MetricType>('sales');

  const [customStart, setCustomStart] = useState('2026-06-01');
  const [customEnd, setCustomEnd] = useState('2026-06-17');

  // Calculate stats based on orders store
  const stats = useMemo(() => {
    const totalSales = orders.reduce((sum, order) => sum + (order.total || 0), 0);
    const completedOrdersCount = orders.length;
    const aov = completedOrdersCount > 0 ? totalSales / completedOrdersCount : 0;
    
    // Growth indicators
    return {
      sales: { value: totalSales, change: 18.2, up: true },
      orders: { value: completedOrdersCount, change: 12.4, up: true },
      aov: { value: aov, change: 5.1, up: true },
      conversion: { value: 3.24, change: 0.35, up: true }
    };
  }, [orders]);

  // Simulated daily values for chart corresponding to active period
  const trendData = useMemo(() => {
    const dates = period === 'today' 
      ? ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
      : period === 'yesterday'
        ? ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00']
        : period === '7days'
          ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
          : ['06-01', '06-03', '06-05', '06-07', '06-09', '06-11', '06-13', '06-15', '06-17'];

    const multiplier = activeMetric === 'sales' ? 120 
      : activeMetric === 'orders' ? 1.5 
      : activeMetric === 'visitors' ? 45 
      : 0.03;

    return dates.map((d, i) => {
      const base = 10 + Math.sin(i * 1.1) * 4 + (i * 0.5);
      const currentVal = Math.round(base * multiplier * 10) / 10;
      const prevVal = Math.round((base * 0.85 + Math.cos(i * 0.9) * 2) * multiplier * 10) / 10;
      
      return {
        label: d,
        current: currentVal,
        previous: prevVal
      };
    });
  }, [period, activeMetric]);

  const metricLabel = {
    sales: `总销售额 (${currency})`,
    orders: '订单总数',
    visitors: '会话总数',
    conversion: '转化率 (%)'
  };

  return (
    <div className="space-y-6">
      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-3 border border-slate-200 rounded">
        <div className="flex flex-wrap items-center gap-2">
          {(['today', 'yesterday', '7days', 'month', 'custom'] as Period[]).map((p) => (
            <button
              key={p}
              id={`btn-period-${p}`}
              onClick={() => setPeriod(p)}
              className={`text-xs px-2.5 py-1.5 rounded transition-all cursor-pointer font-medium ${
                period === p 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {p === 'today' && '今天'}
              {p === 'yesterday' && '昨天'}
              {p === '7days' && '过去7天'}
              {p === 'month' && '本月至今'}
              {p === 'custom' && '自定义区间'}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-700 select-none">
            <input 
              type="checkbox" 
              checked={comparePrev}
              onChange={(e) => setComparePrev(e.target.checked)}
              className="rounded border-slate-300 text-slate-900 focus:ring-slate-900 w-3.5 h-3.5"
            />
            <span>对比上期</span>
          </label>

          {period === 'custom' && (
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 p-1 rounded">
              <input 
                type="date" 
                value={customStart} 
                onChange={(e) => setCustomStart(e.target.value)}
                className="bg-transparent border-0 focus:ring-0 text-[11px] p-0.5 text-slate-800"
              />
              <span className="text-slate-400 font-mono">至</span>
              <input 
                type="date" 
                value={customEnd} 
                onChange={(e) => setCustomEnd(e.target.value)}
                className="bg-transparent border-0 focus:ring-0 text-[11px] p-0.5 text-slate-800"
              />
            </div>
          )}
        </div>
      </div>

      {/* KPI Cards Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" id="kpi-bento-grid">
        {/* Metric 1 */}
        <button 
          id="kpi-sales-card"
          onClick={() => setActiveMetric('sales')}
          className={`text-left p-4 rounded border transition-all cursor-pointer ${
            activeMetric === 'sales' ? 'border-slate-800 bg-white ring-1 ring-slate-800' : 'border-slate-200 bg-white hover:border-slate-400'
          }`}
        >
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[11px] uppercase tracking-wider font-semibold">总销售额</span>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate-900 tracking-tight">{currency}{stats.sales.value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[10px]">
            <span className="text-emerald-600 font-semibold flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +{stats.sales.change}%
            </span>
            <span className="text-slate-400">vs 上期</span>
          </div>
        </button>

        {/* Metric 2 */}
        <button 
          id="kpi-orders-card"
          onClick={() => setActiveMetric('orders')}
          className={`text-left p-4 rounded border transition-all cursor-pointer ${
            activeMetric === 'orders' ? 'border-slate-800 bg-white ring-1 ring-slate-800' : 'border-slate-200 bg-white hover:border-slate-400'
          }`}
        >
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[11px] uppercase tracking-wider font-semibold">订单总数</span>
            <ShoppingBag className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate-900 tracking-tight">{stats.orders.value} 单</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[10px]">
            <span className="text-emerald-600 font-semibold flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +{stats.orders.change}%
            </span>
            <span className="text-slate-400">vs 上期</span>
          </div>
        </button>

        {/* Metric 3 */}
        <button 
          id="kpi-aov-card"
          onClick={() => setActiveMetric('visitors')} // Link visitors toggle to this slot
          className={`text-left p-4 rounded border transition-all cursor-pointer ${
            activeMetric === 'visitors' ? 'border-slate-800 bg-white ring-1 ring-slate-800' : 'border-slate-200 bg-white hover:border-slate-400'
          }`}
        >
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[11px] uppercase tracking-wider font-semibold">会话访客数</span>
            <Users className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate-900 tracking-tight">4,890 次</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[10px]">
            <span className="text-emerald-600 font-semibold flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +9.8%
            </span>
            <span className="text-slate-400">vs 行业平均</span>
          </div>
        </button>

        {/* Metric 4 */}
        <button 
          id="kpi-conversion-card"
          onClick={() => setActiveMetric('conversion')}
          className={`text-left p-4 rounded border transition-all cursor-pointer ${
            activeMetric === 'conversion' ? 'border-slate-800 bg-white ring-1 ring-slate-800' : 'border-slate-200 bg-white hover:border-slate-400'
          }`}
        >
          <div className="flex justify-between items-start text-slate-500">
            <span className="text-[11px] uppercase tracking-wider font-semibold">整店转化率</span>
            <TrendingUp className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1">
            <span className="text-lg font-bold text-slate-900 tracking-tight">{stats.conversion.value}%</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[10px]">
            <span className="text-emerald-600 font-semibold flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> +{stats.conversion.change}%
            </span>
            <span className="text-slate-400">持续跑赢同行</span>
          </div>
        </button>
      </div>

      {/* Main Graph Panel */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-4" id="main-analytics-chart-panel">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">{metricLabel[activeMetric]} 业绩趋势</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">多维时段智能归并拟合销售起伏波形图</p>
          </div>
          <div className="flex items-center gap-2 border border-slate-200 p-1 rounded bg-slate-50 text-[11px] font-medium">
            {(['line', 'bar', 'area'] as ChartType[]).map((t) => (
              <button
                key={t}
                id={`btn-chart-${t}`}
                onClick={() => setChartType(t)}
                className={`px-2 py-1 rounded transition-all cursor-pointer ${
                  chartType === t ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t === 'line' && '折线图'}
                {t === 'bar' && '柱状图'}
                {t === 'area' && '面积图'}
              </button>
            ))}
          </div>
        </div>

        {/* Recharts canvas */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'area' ? (
              <AreaChart data={trendData} margin={{ left: -15, right: 10, top: 10, bottom: 0 }}>
                <defs>
                  <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                  </linearGradient>
                  {comparePrev && (
                    <linearGradient id="prevGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.05}/>
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                    </linearGradient>
                  )}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '4px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Area name="当期表现" type="monotone" dataKey="current" stroke="#0f172a" strokeWidth={2} fill="url(#currentGradient)" />
                {comparePrev && <Area name="对比期基础" type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={1} strokeDasharray="4 4" fill="url(#prevGradient)" />}
              </AreaChart>
            ) : chartType === 'bar' ? (
              <BarChart data={trendData} margin={{ left: -15, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '4px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Bar name="当期表现" dataKey="current" fill="#0f172a" radius={[2, 2, 0, 0]} />
                {comparePrev && <Bar name="对比期基础" dataKey="previous" fill="#cbd5e1" radius={[2, 2, 0, 0]} />}
              </BarChart>
            ) : (
              <LineChart data={trendData} margin={{ left: -15, right: 10, top: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 9, fill: '#64748b' }} />
                <Tooltip contentStyle={{ fontSize: '10px', backgroundColor: '#0f172a', color: '#fff', borderRadius: '4px' }} />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                <Line name="当期表现" type="monotone" dataKey="current" stroke="#0f172a" strokeWidth={2} activeDot={{ r: 4 }} />
                {comparePrev && <Line name="对比期基础" type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={1} strokeDasharray="4 4" />}
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two columns - Bestsellers & Geographics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white border border-slate-200 rounded p-4" id="overview-bestsellers-card">
          <div className="border-b border-slate-100 pb-2.5 mb-3 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">🏆 热销畅销商品 TOP 5</h3>
            <span className="text-[10px] text-slate-400 font-medium">按当月成交额</span>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {[
              { id: 1, name: '经典针织羊毛风衣', total: 6420, qty: 18, trend: 'up' },
              { id: 2, name: '手工打造硬质真皮托特包', total: 4200, qty: 15, trend: 'up' },
              { id: 3, name: '高级舒适免熨亚麻衬衫', total: 2843, qty: 29, trend: 'up' },
              { id: 4, name: '北欧极简风圆领套头毛衣', total: 1980, qty: 11, trend: 'down' },
              { id: 5, name: '工坊级精细印花手工真丝丝巾', total: 1150, qty: 23, trend: 'up' }
            ].map((prod) => (
              <div key={prod.id} className="flex justify-between items-center py-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center rounded bg-slate-100 text-slate-800 font-bold text-[10px]">{prod.id}</span>
                  <span className="font-semibold text-slate-800 truncate max-w-xs">{prod.name}</span>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div className="text-[11px]">
                    <span className="text-slate-900 font-bold block">{currency}{prod.total.toLocaleString()}</span>
                    <span className="text-[10px] text-slate-400 block">{prod.qty} 件售出</span>
                  </div>
                  {prod.trend === 'up' ? (
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 text-rose-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Market Geographic Dispersion */}
        <div className="bg-white border border-slate-200 rounded p-4" id="overview-geo-card">
          <div className="border-b border-slate-100 pb-2.5 mb-3 flex justify-between items-center">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">🌍 销售地区分布</h3>
            <span className="text-[10px] text-slate-400 font-medium">按买家归属国划分</span>
          </div>
          <div className="space-y-3 pt-1">
            {[
              { flag: '🇮🇹', name: '意大利', amt: 12400, percent: 64.1 },
              { flag: '🇧🇪', name: '比利时', amt: 3500, percent: 18.0 },
              { flag: '🇩🇪', name: '德国', amt: 2200, percent: 11.3 },
              { flag: '🇫🇷', name: '法国', amt: 1120, percent: 5.7 },
              { flag: '🌍', name: '其他地区', amt: 180, percent: 0.9 }
            ].map((region) => (
              <div key={region.name} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span>{region.flag}</span>
                    <span>{region.name}</span>
                  </span>
                  <span>{currency}{region.amt.toLocaleString()} <span className="text-slate-400">({region.percent}%)</span></span>
                </div>
                <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-900 rounded-full" style={{ width: `${region.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two columns - Traffic Referrals & Customer Retention Types */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Traffic Referrals */}
        <div className="bg-white border border-slate-200 rounded p-4" id="overview-traffic-card">
          <div className="border-b border-slate-100 pb-2.5 mb-3">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">📱 渠道流量来源</h3>
          </div>
          <div className="space-y-3.5">
            {[
              { name: '直接访问', val: 45, count: 2195, color: 'bg-slate-900' },
              { name: 'Google 搜索', val: 30, count: 1470, color: 'bg-slate-700' },
              { name: 'Instagram 社交引流', val: 15, count: 735, color: 'bg-slate-500' },
              { name: 'EDM 邮件营销', val: 8, count: 390, color: 'bg-slate-350' },
              { name: '其他渠道', val: 2, count: 100, color: 'bg-slate-200' }
            ].map((chan) => (
              <div key={chan.name} className="flex items-center gap-3 text-xs">
                <span className="w-24 text-slate-600 font-medium truncate">{chan.name}</span>
                <div className="flex-1 bg-slate-50 h-3 rounded overflow-hidden relative">
                  <div className={`h-full ${chan.color}`} style={{ width: `${chan.val}%` }} />
                </div>
                <span className="w-20 text-right font-bold text-slate-800">{chan.val}% <span className="text-slate-400 font-normal">({chan.count})</span></span>
              </div>
            ))}
          </div>
        </div>

        {/* Customer Cohort Stats */}
        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="overview-retention-card">
          <div className="border-b border-slate-100 pb-2.5 mb-3">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">👥 客户留存与结构</h3>
          </div>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="bg-slate-50 p-3.5 border border-slate-150 rounded text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">🆕 新成交客户</span>
              <span className="text-xl font-mono font-bold text-slate-900 block mt-1">65%</span>
              <span className="text-[10px] text-slate-500 block mt-0.5">当月: 83 名买家</span>
            </div>
            <div className="bg-slate-950 p-3.5 rounded text-center text-white">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">🔁 回头复购客</span>
              <span className="text-xl font-mono font-bold text-amber-300 block mt-1">35%</span>
              <span className="text-[10px] text-slate-300 block mt-0.5">当月: 45 名买家</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-450 leading-relaxed mt-2 p-1 bg-amber-50 text-amber-900 rounded border border-amber-100/50">
            💡 诊断报告: 熟客复购率当前高出本季度基准 5 个百分点，表明网店具有极强的客户黏度及买家二次购买习惯，拉新转化漏斗整体十分丰满！
          </p>
        </div>
      </div>

      {/* Checkout Conversion Funnel Card */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-4" id="overview-funnel-card">
        <div className="border-b border-slate-100 pb-2 mb-1 flex justify-between items-center">
          <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">🛒 结账转化漏斗</h3>
          <span className="text-[10px] bg-slate-100 rounded px-2 py-0.5 font-semibold text-slate-700">行业最优基准</span>
        </div>

        <div className="space-y-3.5">
          {[
            { stage: '1. 会话访问总流量 (Sessions)', val: 3890, pct: 100, color: 'bg-slate-900', target: '100%' },
            { stage: '2. 加入购物车 (Add to Cart)', val: 467, pct: 12, color: 'bg-slate-700', target: '8%' },
            { stage: '3. 发起结账登记 (checkout)', val: 186, pct: 4.8, color: 'bg-slate-500', target: '4%' },
            { stage: '4. 支付成功订单 (purchased)', val: 128, pct: 3.2, color: 'bg-slate-400', target: '2.2%' }
          ].map((item) => (
            <div key={item.stage} className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span className="text-slate-700">{item.stage}</span>
                <span className="text-slate-900 font-bold">{item.val.toLocaleString()} 次 <span className="text-slate-400">({item.pct}%)</span></span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct === 100 ? 100 : item.pct * 4}%` }} />
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded shrink-0">
                  行业均值: {item.target} (超越)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
