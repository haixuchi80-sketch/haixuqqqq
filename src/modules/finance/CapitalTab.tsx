import React, { useState } from 'react';
import { useFinanceStore, CapitalOffer } from '../../stores/financeStore';
import { 
  Building2, 
  CheckCircle2, 
  HelpCircle, 
  TrendingUp, 
  ShieldAlert, 
  ArrowUpRight, 
  DollarSign, 
  Gauge, 
  ChevronRight,
  Sparkles
} from 'lucide-react';

interface CapitalTabProps {
  currency: string;
}

export default function CapitalTab({ currency = '€' }: CapitalTabProps) {
  const { capital, applyForCapital, makeCapitalRepayment } = useFinanceStore();
  const { activeLoan, offers } = capital;
  
  const [selectedOfferId, setSelectedOfferId] = useState<string>(offers[1]?.id || '');
  const [repayAmount, setRepayAmount] = useState('');
  const [repaySuccess, setRepaySuccess] = useState('');

  const selectedOffer = offers.find(o => o.id === selectedOfferId) || offers[0];

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOffer) return;
    applyForCapital(selectedOffer.id);
  };

  const handleManualRepay = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLoan || !repayAmount) return;

    const amt = Number(repayAmount);
    if (amt <= 0) return;

    makeCapitalRepayment(amt, '主动转账提速提前清讫还款');
    setRepayAmount('');
    setRepaySuccess('手动快速还款款项已划拨，并成功调增当前偿清进度！');
    setTimeout(() => setSuccessEmpty(), 3000);
  };

  const setSuccessEmpty = () => {
    setRepaySuccess('');
  };

  // Safe percentage calculation
  const getProgressPercent = () => {
    if (!activeLoan) return 0;
    return (activeLoan.collected / activeLoan.payback) * 100;
  };

  const progressPercent = getProgressPercent();

  return (
    <div className="space-y-6">
      {activeLoan ? (
        /* ================= ACTIVE LOAN STATE ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="active-loan-board">
          {/* Progress dashboard (Column 1-2) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded p-4 space-y-5">
              <div className="flex justify-between items-start border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">活跃期 Shopify Capital 融资跟进</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">申请批复日期: {activeLoan.date} | 自动分流还款额度 (10% 销售抽头)</p>
                </div>
                <span className="font-semibold text-xs bg-slate-900 text-white rounded px-2.5 py-0.5" id="loan-status-tag">
                  还款履行中
                </span>
              </div>

              {/* Repay progress visual */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-500">还款履约总进度 (Progress)</span>
                  <span className="text-slate-900">{progressPercent.toFixed(1)}% <span className="text-slate-400 font-normal">({currency}{activeLoan.collected.toFixed(2)} / {currency}{activeLoan.payback.toFixed(2)})</span></span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    id="loan-repay-progress-bar"
                    className="h-full bg-slate-900 rounded-full transition-all duration-700"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>下发资金额: {currency}{activeLoan.borrowed.toFixed(2)}</span>
                  <span>尚需扣回金额: {currency}{(activeLoan.payback - activeLoan.collected).toFixed(2)}</span>
                </div>
              </div>

              {/* Capital repayment logs */}
              <div className="space-y-3 pt-3">
                <span className="text-[10px] text-slate-450 font-bold uppercase tracking-wider block border-b border-slate-100 pb-1">最近自动/手动还款流水账</span>
                <div className="divide-y divide-slate-100 text-xs">
                  {activeLoan.history.length === 0 ? (
                    <div className="py-6 text-center text-slate-400">尚无自动扣除记录，当下一次订单结算流水生成时，将自动对本期销售抽离10%进行偿还。</div>
                  ) : (
                    activeLoan.history.map((h, idx) => (
                      <div key={idx} className="flex justify-between py-2.5">
                        <div className="space-y-0.5">
                          <span className="text-slate-800 font-medium">{h.description}</span>
                          <span className="text-[10px] text-slate-400 block">{h.date}</span>
                        </div>
                        <span className="font-bold text-slate-900">+{currency}{h.amount.toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Speed up manual payback form (Column 3) */}
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 rounded p-4" id="manual-repay-card">
              <h3 className="text-xs font-semibold text-slate-905 uppercase tracking-widest border-b border-slate-100 pb-2 mb-4">一键主动并账提速还款</h3>
              
              {repaySuccess && (
                <div className="bg-emerald-50 border border-emerald-100 rounded p-3 text-xs text-emerald-800 mb-3" id="repay-success-badge">
                  {repaySuccess}
                </div>
              )}

              <form onSubmit={handleManualRepay} className="space-y-4">
                <div className="text-xs">
                  <label className="text-[10px] text-slate-500 font-bold block mb-1">转入金额 (Reimburse Amount)</label>
                  <div className="relative">
                    <span className="absolute left-2.5 top-1.5 text-slate-400 font-semibold">{currency}</span>
                    <input 
                      type="number" 
                      id="manual-repay-input"
                      value={repayAmount} 
                      onChange={(e) => setRepayAmount(e.target.value)}
                      className="w-full border border-slate-200 rounded p-2 pl-6 focus:outline-none focus:border-slate-850 bg-white"
                      placeholder="e.g. 500.00"
                      min="1"
                      required
                    />
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">
                    主动还款能提前降低财务负债，支持关联卡/银行一键托划，无任何隐藏预付款滞纳手续费。
                  </p>
                </div>

                <button 
                  type="submit" 
                  id="submit-manual-repay-btn"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2 text-xs font-medium cursor-pointer transition-colors"
                >
                  确证划离并进行预还款
                </button>
              </form>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded p-4 space-y-3" id="loan-info-policy-card">
              <div className="flex items-center gap-1.5 font-semibold text-xs text-slate-900">
                <ShieldAlert className="w-4 h-4 text-slate-700" />
                <span>免息无固定期限声明</span>
              </div>
              <p className="text-[10px] text-slate-500 leading-normal">
                Shopify Capital 不是抵押贷款，它是以固定购买未来店铺营收的折让进行合作。因此，**不需要缴纳年利息，不设置强制到期日**！唯一的收款动作来自于您往后每一笔订单发生时提取的 10% 顺流份额，直至购销调拨还清。
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* ================= AVAILABLE OFFERS STATE ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="capital-offers-view">
          {/* Offers list and Apply calculator (Column 1-2) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-slate-200 rounded p-4 space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">Shopify Capital 融资专线快速通道</h3>
                <p className="text-[11px] text-slate-500 mt-0.5">恭喜！您的店铺经营已通过系统基础核算评估，下述为我们为您度身定制的免抵押流动性出资报价：</p>
              </div>

              {/* Offer choice cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3" id="offers-choice-grid">
                {offers.map((offer) => (
                  <label 
                    key={offer.id} 
                    id={`offer-label-${offer.id}`}
                    className={`border rounded p-3 text-center block cursor-pointer transition-all ${
                      selectedOfferId === offer.id 
                        ? 'border-slate-900 bg-slate-950 text-white shadow-sm' 
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-755'
                    }`}
                  >
                    <input 
                      type="radio" 
                      name="capital_offer" 
                      value={offer.id} 
                      checked={selectedOfferId === offer.id} 
                      onChange={() => setSelectedOfferId(offer.id)}
                      className="sr-only"
                    />
                    <Sparkles className={`w-4 h-4 mx-auto mb-1 ${selectedOfferId === offer.id ? 'text-amber-300' : 'text-slate-300'}`} />
                    <span className="block text-sm font-bold">{currency}{offer.amount.toLocaleString()}</span>
                    <span className="block text-[10px] opacity-75 mt-0.5">到账流动资金</span>
                    <div className={`border-t my-2 ${selectedOfferId === offer.id ? 'border-slate-800' : 'border-slate-100'}`} />
                    <span className="block text-[10px] font-semibold">固定需还款: {currency}{offer.payback.toLocaleString()}</span>
                    <span className="block text-[9px] opacity-75 mt-0.5">{offer.rate}% 固定费率</span>
                  </label>
                ))}
              </div>

              {/* Calculations Simulator box */}
              {selectedOffer && (
                <div className="bg-slate-50 border border-slate-150 rounded p-4 space-y-3 text-xs" id="offer-calc-sim">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">还款机制与模拟核算演示</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-slate-600">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">固定抽成比例</span>
                      <span className="text-sm font-bold text-slate-800 block mt-0.5">每笔订单总销的 10%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">预订平均月销售</span>
                      <span className="text-sm font-bold text-slate-800 block mt-0.5">{currency}5,000.00 / 月</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-medium">假定理论还清时长</span>
                      <span className="text-sm font-bold text-slate-800 block mt-0.5">
                        约 {((selectedOffer.payback) / 500).toFixed(1)} 个月
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-450 leading-relaxed border-t border-slate-200/50 pt-2.5">
                    演示说明: 当您的月成交额达到 {currency}5,000 时，系统每月将同步自动拦截 {currency}500 归拨融资账户直扣，销售越多还款越快投递，销售淡季分流下降，保障零利息资金回流压力。
                  </p>
                </div>
              )}

              <button 
                id="apply-loan-btn"
                onClick={handleApply}
                className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2.5 text-xs font-semibold cursor-pointer transition-colors"
              >
                在线申请并一键划拨款项至店铺账户 ({currency}{selectedOffer?.amount.toLocaleString()})
              </button>
            </div>
          </div>

          {/* Eligibility explanation (Column 3) */}
          <div className="bg-white border border-slate-200 rounded p-4 space-y-4" id="eligibility-info-card">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">系统授信资格评估要点</h3>
            <div className="space-y-4 text-xs text-slate-600">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold block uppercase tracking-wider">🗓️ 1. 网店活跃历史</span>
                <p className="text-[11px] leading-relaxed">您的网店必须在 Shopify 平台上有至少 6 个月连续真实交易账期及良好的完税数据链发状态。</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold block uppercase tracking-wider">📈 2. 稳定的交易额表现</span>
                <p className="text-[11px] leading-relaxed">月平均有效真实收件成交流水必须保持在最低 2,000 欧元以上且趋势曲线抗波动性佳。</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold block uppercase tracking-wider">🛡️ 3. 极低的纠纷与退款争议率</span>
                <p className="text-[11px] leading-relaxed">近3个月总争议拒付率需要稳定收敛于 1% 以下，以保证底层经营流向具有良性造血。例如您当期表现完美！</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold block uppercase tracking-wider">💳 4. 深度托付 Shopify Payments</span>
                <p className="text-[11px] leading-relaxed">本金划取及自动抽流均绑定在首选多国收汇通道内，免去境外频繁跨行手续麻烦。</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
