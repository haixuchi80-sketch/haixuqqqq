import React, { useState } from 'react';
import { useFinanceStore, BillingInvoice } from '../../stores/financeStore';
import { 
  Check, 
  HelpCircle, 
  CreditCard, 
  Clock, 
  AlertTriangle, 
  Download, 
  Plus, 
  ToggleLeft, 
  ToggleRight,
  FileText,
  Bookmark
} from 'lucide-react';

interface BillingTabProps {
  currency: string;
}

const PLANS = [
  { name: 'Basic', price: 29 },
  { name: 'Shopify', price: 79 },
  { name: 'Advanced', price: 299 },
  { name: 'Plus', price: 2300 },
];

export default function BillingTab({ currency = '€' }: BillingTabProps) {
  const { billing, selectPlan, updateCard } = useFinanceStore();
  const { currentPlan, trialDaysLeft, billingPeriod, paymentCard, invoiceHistory } = billing;
  
  // Billing cycle toggle
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>(billingPeriod);
  
  // Card edit states
  const [showCardForm, setShowCardForm] = useState(false);
  const [cardBrand, setCardBrand] = useState('Visa');
  const [cardLast4, setCardLast4] = useState('4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  
  // Dynamic alerts
  const [selectedInvoice, setSelectedInvoice] = useState<BillingInvoice | null>(null);

  const handleCycleToggle = () => {
    setCycle(prev => prev === 'monthly' ? 'yearly' : 'monthly');
  };

  const handleSelectPlan = (planName: 'Basic' | 'Shopify' | 'Advanced' | 'Plus') => {
    selectPlan(planName, cycle);
    alert(`成功订阅升级至 Shopify ${planName} (${cycle === 'yearly' ? '按年预缴' : '按月缴费'}) 方案！首张扣账发票已顺利生成在账单历史中。`);
  };

  const handleCardUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardLast4 || cardLast4.length !== 4) {
      alert('请填入正确的 4 位信用卡尾号！');
      return;
    }
    updateCard({
      brand: cardBrand,
      last4: cardLast4,
      expiry: cardExpiry,
    });
    setShowCardForm(false);
    alert('扣税信用卡绑定关系已更新。');
  };

  return (
    <div className="space-y-6">
      {/* Current plan status header */}
      <div className="bg-white border border-slate-200 rounded p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="billing-current-plan-header">
        <div className="space-y-1">
          <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">当前的网店授权订阅状态</span>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-slate-900 tracking-tight">
              {currentPlan === 'trial' ? `🆕 新手免费白名单试用中` : `📦 Shopify ${currentPlan} 方案`}
            </span>
            {currentPlan !== 'trial' && (
              <span className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-100 rounded px-2 py-0.5" id="plan-billing-mode">
                {billingPeriod === 'yearly' ? '按年计价 (省25%)' : '按月例行结扣'}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            {currentPlan === 'trial' 
              ? `您的平台演示沙箱将在 ${trialDaysLeft} 天后截止，敬请变更选择以下付费方案，使店铺保持公开售货状态。` 
              : `下次订阅自动托收扣账日: 2026-07-17 | 预估出账金额: ${currency}${
                currentPlan === 'Basic' ? (billingPeriod === 'yearly' ? 22 : 29) :
                currentPlan === 'Shopify' ? (billingPeriod === 'yearly' ? 59 : 79) :
                currentPlan === 'Advanced' ? (billingPeriod === 'yearly' ? 226 : 299) : 2300
              }.00`}
          </p>
        </div>

        {currentPlan === 'trial' && (
          <div className="flex items-center gap-1.5 text-xs bg-amber-50 text-amber-800 border border-amber-100 px-3 py-2 rounded" id="trial-alert-badge">
            <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
            <span>免费试用仅剩 3 天，请绑定有效信用卡续付</span>
          </div>
        )}
      </div>

      {/* Plan comparisons table and billing cycle toggle */}
      <div className="bg-white border border-slate-200 rounded p-4 space-y-6" id="billing-plans-selector-card">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">选择/变更适合您体量的 Shopify 付费方案</h3>
            <p className="text-[11.5px] text-slate-500 mt-0.5">年付方式免去频繁账期扣退，并可在月租定价基础上尊享立减 25% 的平台巨献特惠：</p>
          </div>

          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <span className={`text-xs font-medium ${cycle === 'monthly' ? 'text-slate-900' : 'text-slate-400'}`}>按月付</span>
            <button 
              id="billing-cycle-toggle-btn"
              onClick={handleCycleToggle}
              className="text-slate-800 hover:text-slate-950 focus:outline-none transition-transform cursor-pointer"
              aria-label="Toggle billing cycle"
            >
              {cycle === 'monthly' ? (
                <ToggleLeft className="w-9 h-9 text-slate-400" />
              ) : (
                <ToggleRight className="w-9 h-9 text-slate-900" />
              )}
            </button>
            <span className={`text-xs font-medium ${cycle === 'yearly' ? 'text-slate-900' : 'text-slate-400'} flex items-center gap-1`}>
              按年预付 <span className="bg-emerald-50 text-emerald-800 font-bold border border-emerald-100 text-[9px] px-1.5 py-0.5 rounded font-mono">省25%</span>
            </span>
          </div>
        </div>

        {/* Bento grid comparison */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="plans-compare-grid">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.name;
            const price = cycle === 'yearly' ? Math.round(plan.price * 0.75) : plan.price;
            
            let staffCount = '2 个';
            let feePercent = '2%';
            let cogsLabel = '基础指标';
            if (plan.name === 'Shopify') { staffCount = '5 个'; feePercent = '1%'; cogsLabel = '标准报表'; }
            else if (plan.name === 'Advanced') { staffCount = '15 个'; feePercent = '0.5%'; cogsLabel = '深度高精分析'; }
            else if (plan.name === 'Plus') { staffCount = '无限多账户'; feePercent = '0.15%'; cogsLabel = '定制引擎'; }

            return (
              <div 
                key={plan.name} 
                id={`plan-card-${plan.name}`}
                className={`border rounded p-4 flex flex-col justify-between transition-all ${
                  isCurrent 
                    ? 'border-slate-900 bg-slate-950 text-white ring-1 ring-slate-900' 
                    : 'border-slate-200 bg-white hover:border-slate-400'
                }`}
              >
                <div className="space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-widest">{plan.name} 方案</span>
                    <div className="mt-2.5 flex items-baseline gap-1">
                      <span className="text-2xl font-bold tracking-tight">{currency}{price}</span>
                      <span className="text-[10px] opacity-75">/ 月</span>
                    </div>
                    {cycle === 'yearly' && (
                      <span className="text-[9px] font-semibold text-emerald-600 block mt-1">
                        年结预付 {currency}{price * 12}
                      </span>
                    )}
                  </div>

                  <div className="border-t border-slate-100/10 my-3" />

                  {/* Feature list */}
                  <ul className="space-y-2 text-xs">
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <span>员工子账号: {staffCount}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <span>跨国交易扣点: {feePercent}</span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-slate-450 shrink-0" />
                      <span>报表分级: {cogsLabel}</span>
                    </li>
                    <li className="flex items-center gap-1.5 font-semibold text-[10px] opacity-85">
                      <span>🎉 Shopify Payments 渠道免点费</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4">
                  <button 
                    id={`select-plan-btn-${plan.name}`}
                    onClick={() => handleSelectPlan(plan.name as any)}
                    disabled={isCurrent}
                    className={`w-full py-1.5 px-3 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                      isCurrent 
                        ? 'bg-white/10 text-white border border-white/20 cursor-default' 
                        : 'bg-slate-900 hover:bg-slate-800 text-white border border-slate-900'
                    }`}
                  >
                    {isCurrent ? '当前正处于此订阅中' : `升级/更改至此方案`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment methods card and Invoices list (Double Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoice ledger (Column 1-2) */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-4 lg:col-span-2" id="billing-invoices-ledger-card">
          <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">往期系统订阅年/月折算税费发票登记簿</h3>
          
          {selectedInvoice && (
            <div className="bg-slate-50 border border-slate-150 rounded p-3 text-xs flex justify-between items-center group animate-fade-in" id="active-invoice-drawer">
              <div>
                <span className="font-semibold text-slate-800 block">发票详情 # {selectedInvoice.id}</span>
                <span className="text-slate-500 block text-[10px]">{selectedInvoice.description}</span>
                <span className="text-[10px] text-slate-400 mt-1 block">开具时间: {selectedInvoice.date} | 应税扣款: {currency}{selectedInvoice.amount.toFixed(2)}</span>
              </div>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => alert(`已向浏览器安全组件发出该笔发票的原始 PDF 打印。`)}
                  className="text-[10px] bg-slate-900 hover:bg-slate-800 text-white rounded px-2.5 py-1 font-medium select-none cursor-pointer"
                >
                  打印此发票
                </button>
                <button 
                  onClick={() => setSelectedInvoice(null)}
                  className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 rounded px-2.5 py-1 font-medium select-none cursor-pointer"
                >
                  折收
                </button>
              </div>
            </div>
          )}

          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="py-2.5">发票批流水号</th>
                  <th className="py-2.5">账单开具时间</th>
                  <th className="py-2.5">扣款说明</th>
                  <th className="py-2.5 text-right">征收本征金额</th>
                  <th className="py-2.5 text-center">发票交付状态</th>
                  <th className="py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100" id="invoices-table-body">
                {invoiceHistory.map((invoice) => (
                  <tr key={invoice.id} id={`invoice-row-${invoice.id}`} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 font-semibold text-slate-800">{invoice.id}</td>
                    <td className="py-3 text-slate-500">{invoice.date}</td>
                    <td className="py-3 text-slate-650 max-w-xs truncate" title={invoice.description}>{invoice.description}</td>
                    <td className="py-3 text-right font-bold text-slate-900">{currency}{invoice.amount.toFixed(2)}</td>
                    <td className="py-3 text-center">
                      <span className="inline-flex items-center text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-semibold">
                        {invoice.status === 'paid' ? '✅ 扣缴付讫' : '⏳ 扣缴失败'}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button 
                        id={`invoice-drill-trigger-${invoice.id}`}
                        onClick={() => setSelectedInvoice(invoice)}
                        className="text-[10.5px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer font-semibold mx-auto"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        查看
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment card profile (Column 3) */}
        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="payment-card-profile-card">
          {showCardForm ? (
            <form onSubmit={handleCardUpdate} className="space-y-4" id="billing-card-form">
              <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-widest">更换支付信用卡</span>
                <button 
                  type="button" 
                  id="cancel-card-form"
                  onClick={() => setShowCardForm(false)}
                  className="text-slate-400 hover:text-slate-600 rounded bg-slate-50 border border-slate-100 p-1 cursor-pointer"
                >
                  折叠
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">卡品牌</label>
                  <select 
                    id="card-form-brand"
                    value={cardBrand} 
                    onChange={(e) => setCardBrand(e.target.value)}
                    className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-800 bg-white cursor-pointer"
                  >
                    <option value="Visa">Visa (维萨国际名卡)</option>
                    <option value="Mastercard">Mastercard (万事达多国卡)</option>
                    <option value="American Express">American Express (运通卡)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">信用卡卡号尾号 (最后 4 位)</label>
                  <input 
                    type="text" 
                    id="card-form-last4"
                    value={cardLast4} 
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g,'').slice(0,4))}
                    className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-800 bg-white"
                    placeholder="e.g. 4242"
                    maxLength={4}
                    required
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">有效期 (MM/YY)</label>
                  <input 
                    type="text" 
                    id="card-form-expiry"
                    value={cardExpiry} 
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-800 bg-white"
                    placeholder="e.g. 12/28"
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                id="save-card-btn"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2 text-xs font-semibold cursor-pointer transition-colors"
              >
                保存并验证该付款信用卡关系
              </button>
            </form>
          ) : (
            <div className="space-y-4" id="billing-card-detail-view">
              <div className="border-b border-slate-100 pb-2 flex justify-between items-center">
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">店铺首选默认计费信用卡</h3>
                <button 
                  id="open-card-form"
                  onClick={() => setShowCardForm(true)}
                  className="text-[10px] text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 font-medium transition-all cursor-pointer"
                >
                  更换托付卡
                </button>
              </div>

              <div className="bg-slate-900 text-white rounded p-4 relative overflow-hidden flex flex-col justify-between h-36 border border-slate-800" id="credit-card-isometric-mock">
                {/* Visual card glow */}
                <div className="absolute -right-16 -top-16 w-32 h-32 bg-slate-800 rounded-full blur-2xl opacity-50" />
                
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold font-mono tracking-widest">DEVE ADMIN ACCESS</span>
                  <span className="text-[10px] text-slate-400 font-medium tracking-tight">PLATINUM LEVEL</span>
                </div>

                <div className="space-y-2 mt-4">
                  <div className="flex gap-2 items-center font-mono text-base tracking-widest">
                    <span>••••</span>
                    <span>••••</span>
                    <span>••••</span>
                    <span id="pci-card-last4">{paymentCard.last4}</span>
                  </div>

                  <div className="flex justify-between items-end text-[10px]">
                    <div>
                      <span className="text-slate-500 block text-[8px] uppercase tracking-wider">CARDBRAND</span>
                      <span className="font-semibold block" id="pci-card-brand">{paymentCard.brand}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500 block text-[8px] uppercase tracking-wider">EXPIRES</span>
                      <span className="font-semibold block font-mono" id="pci-card-expiry">{paymentCard.expiry}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 pt-4 mt-6 text-[10px] text-slate-400">
            ℹ️ 所有信用卡信息、授权与收单动作均通过 Shopify 独家安全 PCI-DSS 最高等级系统托管保护，本控制台不截留或上传任何纯明文信用卡密码。
          </div>
        </div>
      </div>
    </div>
  );
}
