import React from 'react';
import { AreaChart, TrendingUp, DollarSign, Activity, AlertTriangle, ShieldCheck, ArrowRight } from 'lucide-react';

export default function DiscountsAnalyticsTab() {
  // Usage data report representing actual mock coupons analytics
  const reports = [
    { code: 'WELCOME10', count: 234, savings: 702, orders: 234, revenue: 6318, insight: '新客获取利器，裂变速率高' },
    { code: 'FREESHIP', count: 89, savings: 445, orders: 89, revenue: 3560, insight: '基础免邮极大降低加购流失率' },
    { code: 'SUMMER20', count: 45, savings: 270, orders: 45, revenue: 1350, insight: '盛夏爆款直减，拉升了客单AOV' },
    { code: 'VIP50', count: 12, savings: 600, orders: 12, revenue: 1440, insight: '大额门槛券促成高净值大客复购' }
  ];

  const totalSavings = reports.reduce((acc, curr) => acc + curr.savings, 0); // 2017
  const totalRevenue = reports.reduce((acc, curr) => acc + curr.revenue, 0); // 12668
  const healthRatio = (totalSavings / totalRevenue) * 105.5; // Represents realistic Shopify ratio estimation ~15.9%

  return (
    <div className="space-y-4 text-xs animate-fadeIn">
      
      {/* Title & info bar */}
      <div>
        <h3 className="font-extrabold text-[12.5px] text-neutral-800 tracking-tight flex items-center">
          📊 折扣漏斗与核销深度报告 (Usage Report)
        </h3>
        <p className="text-[10px] text-neutral-400 mt-0.5">
          在多触点对账体系下审查店铺折扣成本、核销深度以及新客裂变收益。
        </p>
      </div>

      {/* Analytics KPI widgets row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 select-none">
        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 space-y-1 shadow-xs">
          <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-mono font-bold">已兑换折扣总折合 (€)</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-mono font-extrabold text-neutral-950">€2,017.00</span>
            <span className="text-[9px] text-neutral-400 font-mono font-bold">TOTAL_SAVED</span>
          </div>
          <p className="text-[9px] text-[#22c55e] font-mono leading-none flex items-center">
            <TrendingUp className="w-2.5 h-2.5 mr-0.5" /> +14.2% versus last cycle
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 space-y-1 shadow-xs">
          <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-mono font-bold">卡券关联订单总额 (€)</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-mono font-extrabold text-neutral-950">€12,668.00</span>
            <span className="text-[9px] text-neutral-400 font-mono font-bold">COUPON_GMV</span>
          </div>
          <p className="text-[9px] text-neutral-400 leading-none">由折扣直开撬动的净销售总额</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 space-y-1 shadow-xs">
          <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-mono font-bold">兑换订单总转化</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-mono font-extrabold text-neutral-950">380 单</span>
            <span className="text-[9px] text-neutral-400 font-mono font-bold">CONVERSIONS</span>
          </div>
          <p className="text-[9px] text-[#22c55e] font-mono font-bold">平均转化加成 +28%</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-3.5 space-y-1 shadow-xs">
          <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-mono font-bold">折扣健康系数 (Health Index)</span>
          <div className="flex items-baseline space-x-1.5">
            <span className="text-lg font-mono font-extrabold text-amber-700">15.9%</span>
            <span className="text-[9px] text-amber-600 font-mono font-bold">LIMIT_HIGH ⚠️</span>
          </div>
          <p className="text-[9px] text-amber-600 leading-none font-bold">已超出 15% 警示上限</p>
        </div>
      </div>

      {/* HEALTH DIAGNOSIS SECTION (警示看板) */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2 leading-relaxed">
        <div className="flex items-center space-x-2 text-amber-800 font-extrabold text-[11px]">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>⚠️ 实时诊断报告：当前店铺折扣率偏重警告 (Shop Discount Health Alert)</span>
        </div>
        <div className="pl-6 space-y-1.5 text-amber-900 text-[10px]">
          <p>
            计算公式：<strong>折扣率 = 折扣总额 (€2,017.00) / 总撬动销售额 (€12,668.00) = 15.9%</strong>。
          </p>
          <p>
            • <strong>健康比率参考范围：5% ~ 15% 之间</strong>。当前 15.9% 略微偏高，暴露出消费者在结账时重度依赖折扣券、日常基础原价动销弱。
          </p>
          <p>
            • <strong>调优建议方案</strong>：控制全店无门槛 <code className="bg-amber-100 font-bold px-1 rounded">WELCOME10</code> 发放，对于长期有购买力的客群转向通过“条件满减式”自动折扣（如满 €150 减 €15）来反向逼升 AOV （平均客单价），拦截直接薅券行为。
          </p>
        </div>
      </div>

      {/* Data Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3 bg-neutral-50/50 border-b border-neutral-200 flex items-center justify-between">
          <span className="font-extrabold text-neutral-800">各渠道专案优惠卡核销效益明细表</span>
          <span className="text-[9px] text-neutral-400 font-mono font-bold">REDEEM_CONVERSION_DECK</span>
        </div>
        
        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-400 font-mono text-[9px] uppercase font-bold tracking-wider">
              <th className="p-3">专案折扣码</th>
              <th className="p-3">累计核销次数</th>
              <th className="p-3">折让成本总额</th>
              <th className="p-3">带入结账订单数</th>
              <th className="p-3">撬动净销售收益</th>
              <th className="p-3">大仓转化成色分析</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {reports.map((r, i) => (
              <tr key={i} className="hover:bg-neutral-50/60 transition-colors">
                <td className="p-3">
                  <span className="font-mono bg-neutral-100 border border-neutral-250 px-1.5 py-0.5 rounded font-bold text-neutral-900 uppercase">
                    {r.code}
                  </span>
                </td>
                <td className="p-3 font-mono font-bold">{r.count} 次</td>
                <td className="p-3 font-mono text-neutral-800 font-semibold">€{r.savings.toFixed(2)}</td>
                <td className="p-3 font-mono">{r.orders} 单</td>
                <td className="p-3 font-mono text-[#111] font-bold">€{r.revenue.toFixed(2)}</td>
                <td className="p-3 text-neutral-500 font-sans italic">{r.insight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Recommendations card deck */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 leading-normal">
        <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-1.5">
          <h4 className="font-extrabold text-neutral-900 border-b border-neutral-100 pb-1.5 flex items-center">
            <ShieldCheck className="w-4 h-4 text-emerald-500 mr-2" />
            新客首单转化成色校验 (Acquisition Performance):
          </h4>
          <p className="text-neutral-500 text-[10px]">
            <code className="bg-neutral-100 font-bold px-1 rounded uppercase font-mono">WELCOME10</code> 使用次数达 234次 雄踞首位，证明拉新活动非常卓越，成功通过欧洲社媒红人派券建立起新客客缘。首单获取成本 ROI 精准达标。
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-1.5">
          <h4 className="font-extrabold text-neutral-900 border-b border-neutral-100 pb-1.5 flex items-center">
            <ShieldCheck className="w-4 h-4 text-sky-500 mr-2" />
            免邮转化动销效益 (Shipping Rate Impact):
          </h4>
          <p className="text-neutral-500 text-[10px]">
            免派件邮费卡 <code className="bg-neutral-100 font-bold px-1 rounded uppercase font-mono">FREESHIP</code> 撬动了高客单 B2B 与回头客大单。调查证明：在购物车流失痛点中，昂贵的运费高居榜首。免邮方案起到了顶梁柱作用。
          </p>
        </div>
      </div>

    </div>
  );
}
