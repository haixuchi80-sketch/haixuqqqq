import React from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { BarChart, Bar, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Award, Globe, DollarSign, Percent } from 'lucide-react';

export default function AnalyticsDashboard() {
  const { markets } = useMarketStore();

  // Aggregate market details
  const totalSales = markets.reduce((sum, m) => sum + (m.salesThisMonth || 0), 0);
  const totalOrders = markets.reduce((sum, m) => sum + (m.ordersThisMonth || 0), 0);
  const activeMarketsCount = markets.filter(m => m.status === 'active').length;

  const chartData = markets.map(m => ({
    name: m.name.split('（')[0], // Clean name
    sales: m.salesThisMonth,
    orders: m.ordersThisMonth,
    aov: m.ordersThisMonth > 0 ? Math.round((m.salesThisMonth / m.ordersThisMonth) * 100) / 100 : 0,
    percentage: totalSales > 0 ? Math.round((m.salesThisMonth / totalSales) * 1000) / 10 : 0,
  })).sort((a, b) => b.sales - a.sales);

  const colors = ['#1a1a1a', '#404040', '#737373', '#a3a3a3', '#d4d4d4'];

  const opportunities = [
    { country: '🇩🇪 德国', reason: '欧盟第二大市场，跨境购买力极高', tip: '建议在当前欧盟统一配送的基础上，单独拆分升级为“德国”尊享市场。', icon: '📈' },
    { country: '🇬🇧 英国', reason: '脱欧后具有独立的海关、税率及英镑(GBP)定价需求', tip: '需建立单独市场，并设置自定义关税计算与本地化运费。', icon: '🇬🇧' },
    { country: '🇯🇵 日本', reason: '高消费力奢侈品/高定市场，极重包装与本土化体验', tip: '适合建立子品牌并配套日语翻译，推行.00整数定价。', icon: '🌸' }
  ];

  return (
    <div className="space-y-6" id="markets-analytics-dash">
      {/* 4 Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs" id="stat-sales">
          <div className="flex justify-between items-center text-neutral-500 mb-2">
            <span className="text-xs font-medium tracking-tight">本月海外总销售 (Global Umsatz)</span>
            <DollarSign className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-semibold text-neutral-900 font-mono">
            €{totalSales.toLocaleString('it-IT')}
          </div>
          <p className="text-[10px] text-emerald-600 mt-1 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" />
            <span>较上月提升 18.4%</span>
          </p>
        </div>

        <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs" id="stat-orders">
          <div className="flex justify-between items-center text-neutral-500 mb-2">
            <span className="text-xs font-medium tracking-tight">国际订单总数 (Global Orders)</span>
            <Award className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-semibold text-neutral-900 font-mono">
            {totalOrders} 单
          </div>
          <p className="text-[10px] text-neutral-400 mt-1">付款转化率 3.12%</p>
        </div>

        <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs" id="stat-active">
          <div className="flex justify-between items-center text-neutral-500 mb-2">
            <span className="text-xs font-medium tracking-tight">开通市场席位 (Markets Space)</span>
            <Globe className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-semibold text-neutral-900 font-mono">
            {activeMarketsCount} / {markets.length}
          </div>
          <p className="text-[10px] text-neutral-400 mt-1">可用配额：无限可用</p>
        </div>

        <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs" id="stat-aov">
          <div className="flex justify-between items-center text-neutral-500 mb-2">
            <span className="text-xs font-medium tracking-tight">综合客单价 (Global AOV)</span>
            <Percent className="w-4 h-4 text-neutral-400" />
          </div>
          <div className="text-2xl font-semibold text-neutral-900 font-mono">
            €{totalOrders > 0 ? Math.round(totalSales / totalOrders) : 0}
          </div>
          <p className="text-[10px] text-neutral-400 mt-1">跨国物流客单承受力强</p>
        </div>
      </div>

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="lg:col-span-2 border border-neutral-100 bg-white p-6 rounded-lg shadow-xs">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 mb-4">
            各个市场销售对比 (Markets Gross Sales EUR)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" fontSize={11} tickLine={false} axisLine={false} stroke="#888888" />
                <YAxis fontSize={11} tickLine={false} axisLine={false} stroke="#888888" />
                <Tooltip
                  cursor={{ fill: '#f5f5f5' }}
                  contentStyle={{ background: '#1a1a1a', border: 'none', borderRadius: '4px', color: '#fff' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar dataKey="sales" fill="#1a1a1a" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Share breakdown */}
        <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 mb-4">
            市场销售占比及客单价分析
          </h3>
          <div className="space-y-4">
            {chartData.map((m, idx) => (
              <div key={m.name} className="flex flex-col space-y-1.5 pb-3 border-b border-neutral-50 last:border-0 last:pb-0">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-neutral-800">{m.name}</span>
                  <span className="font-mono text-neutral-900 font-medium">
                    €{m.sales.toLocaleString('it-IT')} ({m.percentage}%)
                  </span>
                </div>
                <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${m.percentage}%`,
                      backgroundColor: colors[idx % colors.length]
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                  <span>订单: {m.orders}单</span>
                  <span>AOV: €{Math.round(m.aov)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Market Expansion Opportunities */}
      <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 mb-4">
          📈 基于前台 IP/货币探针挖掘的全球市场增长机遇
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {opportunities.map((o) => (
            <div key={o.country} className="p-4 rounded-lg bg-neutral-50 border border-neutral-100/50 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-lg">{o.icon}</span>
                  <h4 className="font-semibold text-xs text-neutral-800">{o.country}</h4>
                  <span className="ml-auto text-[9px] font-mono font-bold uppercase text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">HIGH DEMAND</span>
                </div>
                <div className="text-[11px] text-neutral-500 font-mono leading-relaxed mb-3">
                  <strong>痛点：</strong>{o.reason}
                </div>
              </div>
              <p className="text-[10px] text-neutral-400 leading-normal border-t border-neutral-100 pt-2.5">
                💡 <strong>行动建议：</strong>{o.tip}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
