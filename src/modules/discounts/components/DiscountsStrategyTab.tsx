import React from 'react';
import { Lightbulb, Info, BadgeAlert, Coins, HelpCircle, Flame, Star, PackagePlus, Zap } from 'lucide-react';

export default function DiscountsStrategyTab({ onApplyPreset }: { onApplyPreset: (preset: any) => void }) {
  
  // Tactical recommended timings matrix data
  const matrix = [
    { scenario: '新客首单转化', recommend: '折扣口令 (Welcome Code)', intensity: '10% - 15% 间', example: 'WELCOME10', purpose: '极大减少跨门槛购买心理摩擦' },
    { scenario: '拯救挽回流失购物车', recommend: '折扣码 (Comeback Code)', intensity: '10% 封顶', example: 'COMEBACK10', purpose: '定点EDM召回弃购客群' },
    { scenario: '大型全场节日大促', recommend: '全店自动折扣 (Auto Applied)', intensity: '15% - 20% 间', example: 'AUTO_WINTER', purpose: '无需消费者记码，提高合并动销' },
    { scenario: 'VIP高价值常客专崇', recommend: '专享限额口令 (VIP Code)', intensity: '20% - 30% 大额', example: 'VIP50', purpose: '常客身份标示，培养极高品牌忠实度' },
    { scenario: '爆款死库存清理', recommend: '买X送Y自动版 (BOGO / Buy X Get Y)', intensity: '赠品免费/折上折', example: 'BOGO_TEE', purpose: '拉升每单搭售，同时大仓泄流死存' },
    { scenario: '单笔订单客单翻拉', recommend: '满额免收基础派件费', intensity: '全免配送费', example: 'FREESHIP', purpose: '通过满额免邮反升 AOV 客单阶' }
  ];

  // Chic pre-made setups users can click to quickly load
  const playbooks = [
    {
      id: 'strat-1',
      title: '策略1: 阶梯满减 (提升平均客单 AOV)',
      desc: '自动折扣分阶进行，大仓系统自动匹配最优一档。',
      presets: [
        { code: '满€50减€5', type: 'fixed_amount', value: 5, minRequirement: 'Spend €50' },
        { code: '满€100减€15', type: 'fixed_amount', value: 15, minRequirement: 'Spend €100' },
        { code: '满€200减€40', type: 'fixed_amount', value: 40, minRequirement: 'Spend €200' }
      ]
    },
    {
      id: 'strat-2',
      title: '策略2: VIP特权大码 + 全店自动打折',
      desc: '老客可在全店自动9折大促基础上，再叠加VIP专享20%大码。',
      presets: [
        { code: 'VIP20_STACK', type: 'percentage', value: 20, combinable: true, minRequirement: 'VIP Segment only' }
      ]
    },
    {
      id: 'strat-3',
      title: '策略3: 新客首购大礼包券',
      desc: '专门针对首次到店还没下过单的新合伙人客群核减。',
      presets: [
        { code: 'WELCOME10', type: 'percentage', value: 10, oncePerCustomer: true, minRequirement: 'First purchase' }
      ]
    },
    {
      id: 'strat-4',
      title: '策略4: 捆绑买X送Y (快速倾销)',
      desc: '买2件正价核心上衣，即可完全免单赠送一件周边领带配件。',
      presets: [
        { code: 'BUY2GET1', type: 'buy_x_get_y', buyQuantity: 2, getYQuantity: 1, valueText: 'Buy 2, Get 1 Accessories Free' }
      ]
    },
    {
      id: 'strat-5',
      title: '策略5: 限时特快秒杀 (饥饿促销)',
      desc: '高额50%扣抵，但通过总发放次数限20人，制造紧迫恐慌。',
      presets: [
        { code: 'FLASH50', type: 'percentage', value: 50, usageLimit: 20, minRequirement: 'First 20 customers' }
      ]
    }
  ];

  return (
    <div className="space-y-4 text-xs animate-fadeIn">
      
      {/* Title block */}
      <div>
        <h3 className="font-extrabold text-[12.5px] text-neutral-800 tracking-tight flex items-center">
          💡 品牌核销大盘战略 & 最佳时机指南 (Playbooks)
        </h3>
        <p className="text-[10px] text-neutral-400 mt-0.5">
          由高阶财务精算设计的经典折扣核销量化矩阵。提供一键预设写入。
        </p>
      </div>

      {/* Strategies carousel cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {playbooks.map((p) => (
          <div key={p.id} className="bg-white border border-neutral-200 hover:border-neutral-900 rounded-xl p-4.5 space-y-3 shadow-xs hover:shadow-sm transition-all flex flex-col justify-between select-none">
            <div className="space-y-1.5">
              <span className="text-[8.5px] font-mono text-neutral-400 uppercase tracking-widest font-bold">BRANDING_STRATEGY</span>
              <h4 className="font-extrabold text-neutral-900 text-xs">{p.title}</h4>
              <p className="text-[10px] leading-relaxed text-[#666]">{p.desc}</p>
            </div>

            <div className="pt-3 border-t border-dashed border-neutral-150 flex flex-wrap gap-1.5 items-center justify-between">
              <div className="flex flex-wrap gap-1">
                {p.presets.map((pre, j) => (
                  <span key={j} className="bg-neutral-100 font-mono text-neutral-800 border px-1.5 py-0.5 rounded text-[9.5px] font-bold">
                    {pre.code}
                  </span>
                ))}
              </div>
              <button
                onClick={() => onApplyPreset(p.presets[0])}
                className="text-[9px] hover:bg-neutral-900 hover:text-white font-extrabold text-neutral-900 border border-neutral-250 px-2.5 py-1 rounded-lg flex items-center space-x-1 uppercase tracking-wide font-mono transition-all cursor-pointer"
              >
                <Zap className="w-2.5 h-2.5 text-orange-500 fill-orange-500" />
                <span>载入预设</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Recommended scene timings table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        <div className="p-3 bg-neutral-50/50 border-b border-neutral-200 flex items-center justify-between">
          <span className="font-extrabold text-neutral-800">Shopify 经典营销场景 & 折扣面额最佳强度参考表 (Matrix Guide)</span>
          <span className="text-[9px] text-neutral-400 font-mono font-bold">TACTICAL_TIMING_CORRELATION</span>
        </div>

        <table className="w-full text-left border-collapse text-[11px]">
          <thead>
            <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-400 font-mono text-[9px] uppercase font-bold tracking-wider">
              <th className="p-3">大盘营销场景</th>
              <th className="p-3">最适合折扣类型</th>
              <th className="p-3">经典强度区间</th>
              <th className="p-3">拟定卡券案例</th>
              <th className="p-3">核心撬动效能主旨</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-sans">
            {matrix.map((m, idx) => (
              <tr key={idx} className="hover:bg-neutral-50/60 transition-colors">
                <td className="p-3 font-extrabold text-neutral-800">{m.scenario}</td>
                <td className="p-3 font-semibold text-[#333]">{m.recommend}</td>
                <td className="p-3 font-mono font-bold text-amber-800 bg-amber-50/20">{m.intensity}</td>
                <td className="p-3"><code className="font-mono bg-neutral-100 border border-neutral-250 px-1 py-0.5 rounded text-[9.5px] font-bold">{m.example}</code></td>
                <td className="p-3 text-neutral-450 italic">{m.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
