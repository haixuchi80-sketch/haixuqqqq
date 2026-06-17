import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, BookOpen, AlertCircle, ShoppingBag } from 'lucide-react';

export default function FaqSection() {
  const faqs = [
    {
      q: '境外客户下单购买时，如何检测并显示正确的货币？',
      a: 'Shopify Markets 默认启用前台 IP 归属地自动检测。当海外买家从特定国家访问您的店铺时，探针会自动拦截并弹窗引导或静默跳转到其对应的专属多币种二级目录（如 mystore.com/en-us/）。产品价格也会依据商家的定价设置，实时拉取并转换对应货币显示。'
    },
    {
      q: '什么是 DDP（完税交货）与 DAP（未完税交货）？有什么区别？',
      a: '· DDP（Delivered Duty Paid - 完税后交货）：商家在结账层级计算并向买家征收进口关税/关税（DDP模式下客户付款包含全部税品，结关时物流快递公司行使代垫代缴，消费者在最终收货时无需支付任何额外杂税费用，体验极佳）。\n· DAP（Delivered At Place - 目的地交货）：结账时不征收进口杂税。货抵达境外目的国口岸通关时，由当地海关在投递前联系买家自行支付进口关税和增值税，容易造成拒签退货，体验较差。'
    },
    {
      q: '如果汇率大幅波动，价格转换会产生亏损吗？如何防范？',
      a: 'Shopify 每天会自动从权威国际汇率中心拉取最新基准汇率更新。为了隔离短期外汇波动、并吸收平台货币转换中产生的换汇损耗（通常为1.5%），您可以在“货币与定价”中自定义调升价格（如设置调升百分比 5% ），并在四舍五入规则中对齐 .99 或 .00 结尾以巩固单品利润。'
    },
    {
      q: '为什么配置了翻译但前台不显示？',
      a: '请检查您的语言状态：1. 该语言必须处于“已发布 (Published)”状态。2. 该语言必须已经分配并在对应的 Market 语种列表里勾选启用。3. 确信产品标题、描述在翻译编辑器中均已完成并点击保存。'
    },
    {
      q: 'B2B 批发客户该如何下单？零售客户可以看到批发价吗？',
      a: '零售客户和普通匿名访客绝不可查看批发价格。B2B 价格由“盖特克门栓”安全阻隔。批发商必须在您发送的公司邀请函中激活账户并登录 B2B 专用账户，系统在匹配到其对应的商务地点后，才会解锁，并在产品展示页和购物车层级直接代换为批发底价。'
    },
    {
      q: '跨境多包裹税单HS品类编码（Harmonized System Code）是必须填写的吗？',
      a: '是的。如果您启用自动海关估税计算（DDP完税），强烈建议您在产品详情中为每件商品的物流属性补充填写 6 位以上的全球统一 HS 编码。系统会以此精准对应该物品在买手所在国家的具体海关税率分类，规避因海关品类错配造成的罚款扣留。'
    }
  ];

  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-6" id="faq-section-viewport">
      <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
        
        {/* Module title header */}
        <div className="flex items-center gap-2 border-b border-neutral-50 pb-3">
          <BookOpen className="w-4 h-4 text-neutral-800" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
            🌍 全球商业常识及国际结算答疑 (Markets FAQ)
          </h3>
        </div>

        {/* Info card */}
        <div className="p-4 bg-amber-50/50 rounded-lg flex items-start gap-3 border border-amber-100/50">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <strong>新手卖家出海提醒：</strong>开展多币种境外销售前，请务必核对您的收款渠道（如 Shopify Payments 或 Stripe）是否全面开通了多币种（Multi-Currency Settlements）自清算配置。未分配国家的订单流，默认会自动降级划归到系统的“统一国际兜底市场”中。
          </p>
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="border border-neutral-100 rounded-lg overflow-hidden transition-all bg-neutral-50/30"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full text-left p-4 flex justify-between items-center bg-white hover:bg-neutral-50/50 transition-colors cursor-pointer select-none"
                >
                  <span className="text-xs font-semibold text-neutral-800 flex items-center gap-2">
                    <span className="text-neutral-400 font-mono">Q{idx + 1}.</span>
                    {faq.q}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-neutral-550" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-neutral-550" />
                  )}
                </button>

                {isOpen && (
                  <div className="p-4 bg-white border-t border-neutral-100 text-xs text-neutral-500 whitespace-pre-line leading-relaxed">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
