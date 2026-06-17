import React, { useState } from 'react';
import { useFinanceStore, PayoutRecord } from '../../stores/financeStore';
import { 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  HelpCircle, 
  ChevronRight, 
  ArrowLeft, 
  Download, 
  Building, 
  Mail, 
  CreditCard,
  Settings,
  X,
  FileSpreadsheet
} from 'lucide-react';

interface PaymentsTabProps {
  currency: string;
}

export default function PaymentsTab({ currency = '€' }: PaymentsTabProps) {
  const { payoutSettings, payoutHistory, updatePayoutSettings } = useFinanceStore();
  const [selectedPayout, setSelectedPayout] = useState<PayoutRecord | null>(null);
  
  // Settings edit states
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [formPeriod, setFormPeriod] = useState(payoutSettings.period);
  const [formBank, setFormBank] = useState(payoutSettings.bankName);
  const [formIban, setFormIban] = useState(payoutSettings.iban);
  const [formMinAmount, setFormMinAmount] = useState(payoutSettings.minAmount);
  const [formEmail, setFormEmail] = useState(payoutSettings.email);
  const [formEmailNotification, setFormEmailNotification] = useState(payoutSettings.emailNotification);
  
  const [successMsg, setSuccessMsg] = useState('');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updatePayoutSettings({
      period: formPeriod,
      bankName: formBank,
      iban: formIban,
      minAmount: Number(formMinAmount),
      email: formEmail,
      emailNotification: formEmailNotification,
    });
    setSuccessMsg('结算设置已于系统安全通道更新同步。');
    setIsEditingSettings(false);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="space-y-6">
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-100 p-3 text-xs text-emerald-800 rounded flex items-center gap-1.5 animate-fade-in" id="settings-success-banner">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {selectedPayout ? (
        /* ================= DETAILED VIEW ================= */
        <div className="bg-white border border-slate-200 rounded p-4 space-y-5 animate-fade-in" id="payout-details-view">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <button 
              id="back-to-payouts-btn"
              onClick={() => setSelectedPayout(null)}
              className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-medium transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              返回结算列表
            </button>
            <div className="flex items-center gap-2">
              <button 
                id="payout-download-csv"
                className="flex items-center gap-1 text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 rounded px-2.5 py-1.5 transition-colors border border-slate-200 cursor-pointer font-medium"
                onClick={() => alert('已成功生成该期对账单 CSV 格式，请核查后续系统盘账单！')}
              >
                <FileSpreadsheet className="w-3 h-3" />
                导出 CSV
              </button>
              <button 
                id="payout-download-pdf"
                className="flex items-center gap-1 text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 rounded px-2.5 py-1.5 transition-colors border border-slate-200 cursor-pointer font-medium"
                onClick={() => window.print()}
              >
                <Download className="w-3 h-3" />
                打印 PDF 报表
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded border border-slate-100">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">结算对账单号</span>
              <span className="text-xs font-semibold text-slate-800 mt-1 block">{selectedPayout.id}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">结算至账户</span>
              <span className="text-xs font-semibold text-slate-800 mt-1 block">{selectedPayout.bankAccount}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">结算时间</span>
              <span className="text-xs font-semibold text-slate-800 mt-1 block">
                {selectedPayout.date} {selectedPayout.status === 'cleared' ? '14:30' : '预计'}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">订单与对账批次</span>
              <span className="text-xs font-semibold text-slate-800 mt-1 block">共包纳 {selectedPayout.ordersCount} 个有效订单</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* Reconciliation summary column */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1.5">结算收入分列明细</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">订单销售产品应收 (Orders Gross)</span>
                  <span className="text-slate-800 font-medium">+{currency}{selectedPayout.details.orderRevenue.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">向买方代收的总运费 (Shipping Collected)</span>
                  <span className="text-slate-800 font-medium">+{currency}{selectedPayout.details.shippingRevenue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Reconciliation deductions column */}
            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-1.5">转账前各项调账扣减和手续费</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">当期退款扣回款 (Refund Deductions)</span>
                  <span className="text-red-600 font-medium">-{currency}{selectedPayout.details.refundDeduction.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Shopify 支付通道技术费 (Gateways Fee)</span>
                  <span className="text-red-600 font-medium">-{currency}{selectedPayout.details.feeDeduction.toFixed(2)}</span>
                </div>
                {selectedPayout.details.chargebackDeduction > 0 && (
                  <div className="flex justify-between">
                    <span className="text-slate-500">争议查复/拒付保证金扣除 (Disputes Reserved)</span>
                    <span className="text-red-600 font-medium">-{currency}{selectedPayout.details.chargebackDeduction.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 flex justify-between items-center bg-slate-900 -mx-4 -mb-4 p-4 rounded-b text-white">
            <span className="text-xs font-medium opacity-85">本期银行渠道最终实际滚出入账 (Actual Disbursed)</span>
            <span className="text-base font-bold">{currency}{selectedPayout.details.actualSettled.toFixed(2)}</span>
          </div>
        </div>
      ) : (
        /* ================= OVERVIEW & SETTINGS VIEW ================= */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left / Payout list column (Column 1-2) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Top pending card */}
            <div className="bg-white border border-slate-200 rounded p-4 relative overflow-hidden" id="pending-payouts-card">
              <span className="text-[10px] font-semibold text-amber-800 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded absolute right-4 top-4">
                滚存待出账
              </span>
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">即将结算余额估计</h3>
              <div className="mt-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-3">
                <div>
                  <span className="text-3xl font-bold text-slate-900 tracking-tight">{currency}3,200.00</span>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    预计汇缴结算日: 2026-06-19 (顺延2个工作日)
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded text-[11px] text-slate-600 space-y-1 w-full md:w-auto">
                  <div className="flex justify-between gap-4">
                    <span>关联结算批次:</span>
                    <span className="font-medium text-slate-800">共 28 笔买单流水</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span>通道费/预滚税:</span>
                    <span className="font-medium text-red-600">-€32.00</span>
                  </div>
                </div>
              </div>
            </div>

            {/* History ledger list */}
            <div className="bg-white border border-slate-200 rounded p-4" id="payout-history-ledger-card">
              <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest mb-4">往期款项出入流水对账单</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-medium">
                      <th className="py-2.5">结算流水号</th>
                      <th className="py-2.5">结算日期</th>
                      <th className="py-2.5">到账银行账户</th>
                      <th className="py-2.5">结算金额</th>
                      <th className="py-2.5 text-center">当前状态</th>
                      <th className="py-2.5"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100" id="payouts-table-body">
                    {payoutHistory.map((item) => (
                      <tr 
                        key={item.id} 
                        id={`payout-row-${item.id}`}
                        onClick={() => setSelectedPayout(item)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 font-semibold text-slate-800">{item.id}</td>
                        <td className="py-3 text-slate-500">{item.date}</td>
                        <td className="py-3 text-slate-500">{item.bankAccount}</td>
                        <td className="py-3 font-bold text-slate-950">{currency}{item.amount.toFixed(2)}</td>
                        <td className="py-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded font-medium ${
                            item.status === 'cleared' 
                              ? 'bg-slate-100 text-slate-800' 
                              : 'bg-amber-50 text-amber-800 animate-pulse'
                          }`}>
                            {item.status === 'cleared' ? '已汇缴完税' : '处理中'}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform inline" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right / Settings configuration (Column 3) */}
          <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="payout-settings-card">
            {isEditingSettings ? (
              <form onSubmit={handleSaveSettings} className="space-y-4" id="payout-settings-form">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-1.5 font-medium text-xs text-slate-900">
                    <Settings className="w-3.5 h-3.5 text-slate-600" />
                    <span>参数变更表 (Change Settings)</span>
                  </div>
                  <button 
                    type="button" 
                    id="cancel-settings-btn"
                    onClick={() => setIsEditingSettings(false)}
                    className="p-1 text-slate-400 hover:text-slate-600 rounded bg-slate-50 border border-slate-100 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      结算结算周期
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <label id="period-opt-2days" className={`border rounded p-2 text-center block cursor-pointer transition-colors ${
                        formPeriod === '2days' 
                          ? 'border-slate-900 bg-slate-950 text-white' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}>
                        <input 
                          type="radio" 
                          name="period" 
                          value="2days" 
                          checked={formPeriod === '2days'} 
                          onChange={() => setFormPeriod('2days')}
                          className="sr-only"
                        />
                        <span className="block font-medium">每2日</span>
                        <span className="text-[9px] opacity-75">滚存最快</span>
                      </label>
                      
                      <label id="period-opt-weekly" className={`border rounded p-2 text-center block cursor-pointer transition-colors ${
                        formPeriod === 'weekly' 
                          ? 'border-slate-900 bg-slate-950 text-white' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}>
                        <input 
                          type="radio" 
                          name="period" 
                          value="weekly" 
                          checked={formPeriod === 'weekly'} 
                          onChange={() => setFormPeriod('weekly')}
                          className="sr-only"
                        />
                        <span className="block font-medium">每周五</span>
                        <span className="text-[9px] opacity-75">标准记账</span>
                      </label>

                      <label id="period-opt-monthly" className={`border rounded p-2 text-center block cursor-pointer transition-colors ${
                        formPeriod === 'monthly' 
                          ? 'border-slate-900 bg-slate-950 text-white' 
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}>
                        <input 
                          type="radio" 
                          name="period" 
                          value="monthly" 
                          checked={formPeriod === 'monthly'} 
                          onChange={() => setFormPeriod('monthly')}
                          className="sr-only"
                        />
                        <span className="block font-medium">每月1号</span>
                        <span className="text-[9px] opacity-75">大账期</span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      首要入账银行账户
                    </label>
                    <input 
                      type="text" 
                      id="input-bank-name"
                      value={formBank} 
                      onChange={(e) => setFormBank(e.target.value)}
                      className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-700 bg-white"
                      placeholder="开户银行名称"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      国际银行 IBAN 代码
                    </label>
                    <input 
                      type="text" 
                      id="input-iban"
                      value={formIban} 
                      onChange={(e) => setFormIban(e.target.value)}
                      className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-700 bg-white"
                      placeholder="IBAN 编码"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block mb-1">
                      最低出账起付阈价
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-slate-400 font-semibold">{currency}</span>
                      <input 
                        type="number" 
                        id="input-min-amount"
                        value={formMinAmount} 
                        onChange={(e) => setFormMinAmount(Number(e.target.value))}
                        className="w-full border border-slate-200 rounded p-1.5 pl-6 focus:outline-none focus:border-slate-700 bg-white"
                        placeholder="25.00"
                        min="0"
                        required
                      />
                    </div>
                    <p className="text-[9px] text-slate-400 mt-1">低于该金额将合并自动移存至下期结账日计发。</p>
                  </div>

                  <div className="pt-1.5">
                    <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700 select-none">
                      <input 
                        type="checkbox" 
                        id="input-email-notif"
                        checked={formEmailNotification}
                        onChange={(e) => setFormEmailNotification(e.target.checked)}
                        className="w-3.5 h-3.5 text-slate-900 border-slate-300 rounded focus:ring-slate-900"
                      />
                      <span>每次划账到款后发送账单回单至邮箱</span>
                    </label>
                  </div>

                  {formEmailNotification && (
                    <div>
                      <input 
                        type="email" 
                        id="input-notif-email"
                        value={formEmail} 
                        onChange={(e) => setFormEmail(e.target.value)}
                        className="w-full border border-slate-200 rounded p-1.5 focus:outline-none focus:border-slate-700 bg-white"
                        placeholder="电子邮件"
                        required={formEmailNotification}
                      />
                    </div>
                  )}
                </div>

                <button 
                  type="submit" 
                  id="save-payout-settings-btn"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2 text-xs font-medium cursor-pointer transition-colors"
                >
                  保存设置参数
                </button>
              </form>
            ) : (
              <div className="space-y-4" id="payout-settings-view">
                <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                  <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">店铺首选结算到账账户</h3>
                  <button 
                    id="edit-settings-trigger"
                    onClick={() => setIsEditingSettings(true)}
                    className="flex items-center gap-1 text-[10px] text-slate-600 hover:text-slate-900 bg-slate-50 border border-slate-200 rounded px-2 py-1 transition-all font-medium cursor-pointer"
                  >
                    <Settings className="w-3 h-3" />
                    参数调整
                  </button>
                </div>

                <div className="space-y-4 text-xs text-slate-600">
                  <div className="bg-slate-50 border border-slate-100 rounded p-3 flex gap-2.5 items-start">
                    <Clock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-800 block">结算处理周期</span>
                      <span>
                        {payoutSettings.period === '2days' 
                          ? '每 2 个工作日极速汇滚（系统首选）' 
                          : payoutSettings.period === 'weekly' 
                            ? '每周周五定期提汇' 
                            : '每月首日批量合并汇付'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded p-3 flex gap-2.5 items-start">
                    <Building className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-800 block">合作托收银行</span>
                      <span className="block text-slate-700">{payoutSettings.bankName}</span>
                      <span className="block font-mono text-[10px] mt-1 text-slate-500">{payoutSettings.iban}</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded p-3 flex gap-2.5 items-start">
                    <CreditCard className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-800 block">起付基数</span>
                      <span>{currency}{payoutSettings.minAmount.toFixed(2)} 额外结存</span>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-100 rounded p-3 flex gap-2.5 items-start">
                    <Mail className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-800 block">划账对账单邮件订阅</span>
                      <span>{payoutSettings.emailNotification ? `已启用发送至 ${payoutSettings.email}` : '未启用'}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            <div className="border-t border-slate-100 pt-4 mt-6 text-[10px] text-slate-400">
              ℹ️ 欧盟或多国财务准则要求极严格，变更此托收银行账户会触发系统48小时临时冻结对账，旨在完成欧洲反洗钱(AML)及税务合法查实核准。
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
