import React, { useState } from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { ShieldCheck, HelpCircle, Save, Settings, Layers, Calendar, DollarSign, Wallet } from 'lucide-react';

export default function B2BConfigPanel() {
  const { b2bConfig, updateB2BConfig } = useMarketStore();
  const [successMsg, setSuccessMsg] = useState(false);

  // local form states
  const [accessControl, setAccessControl] = useState(b2bConfig.accessControl);
  const [catalogName, setCatalogName] = useState(b2bConfig.catalogName);
  const [discountPercentage, setDiscountPercentage] = useState(b2bConfig.discountPercentage);
  const [paymentTerm, setPaymentTerm] = useState(b2bConfig.paymentTerm);
  const [minOrderValue, setMinOrderValue] = useState(b2bConfig.minOrderValue);
  const [minOrderQty, setMinOrderQty] = useState(b2bConfig.minOrderQty);
  const [taxExempt, setTaxExempt] = useState(b2bConfig.taxExempt);

  const handleSave = () => {
    updateB2BConfig({
      accessControl,
      catalogName,
      discountPercentage: Number(discountPercentage),
      paymentTerm,
      minOrderValue: Number(minOrderValue),
      minOrderQty: Number(minOrderQty),
      taxExempt
    });
    setSuccessMsg(true);
    setTimeout(() => {
      setSuccessMsg(false);
    }, 3000);
  };

  return (
    <div className="space-y-6" id="b2b-config-panel">
      {/* Overview Intro */}
      <div className="border border-neutral-100 bg-linear-to-r from-neutral-50 to-neutral-100/50 p-6 rounded-lg shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-neutral-900" />
            B2B 批发业务配置中心
          </h3>
          <p className="text-xs text-neutral-500 mt-1 max-w-xl leading-relaxed">
            在此管理大宗订单、分销网络和跨国批发商的门栓访问权。B2B 客户登录专属账户后，系统将自动核销并套用特定的离岸批发折扣价与付款条款。
          </p>
        </div>
        <button
          onClick={handleSave}
          className="bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs py-2 px-4 rounded flex items-center gap-1.5 transition-all cursor-pointer font-mono shadow-xs shrink-0"
        >
          <Save className="w-3.5 h-3.5" />
          保存 B2B 策略
        </button>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-100 animate-slide-in">
          ⚡ B2B 批发市场全局定价与渠道安全授权方案保存成功！
        </div>
      )}

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column - main settings */}
        <div className="lg:col-span-2 space-y-6">
          {/* Access Control Card */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5 pb-2 border-b border-neutral-50">
              <Settings className="w-3.5 h-3.5" />
              【访问控制】Gatekeeper Security
            </h4>
            <div className="space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="access"
                  value="invited"
                  checked={accessControl === 'invited'}
                  onChange={() => setAccessControl('invited')}
                  className="mt-1 accent-neutral-900"
                />
                <div className="text-xs">
                  <span className="font-semibold text-neutral-800 block">仅限受邀公司访问 (Invite Only)</span>
                  <span className="text-neutral-400 block mt-0.5">仅管理员在后台审核通过并发送激活邮件的认证公司可在商店前台查看大货起订价。</span>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="access"
                  value="login"
                  checked={accessControl === 'login'}
                  onChange={() => setAccessControl('login')}
                  className="mt-1 accent-neutral-900"
                />
                <div className="text-xs">
                  <span className="font-semibold text-neutral-800 block">所有人可访问（需登录）(All Registered)</span>
                  <span className="text-neutral-400 block mt-0.5">任何在前台自主注册并登陆的客户均可看到阶梯批发价，无需管理员事前硬核授权。</span>
                </div>
              </label>
            </div>
          </div>

          {/* Directory & Discount pricing */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5 pb-2 border-b border-neutral-50">
              <Layers className="w-3.5 h-3.5" />
              【B2B 专属目录与起订定价】Wholesale Catalog
            </h4>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-neutral-500 mb-1.5">目录名称 (Catalog Label)</label>
                  <input
                    type="text"
                    value={catalogName}
                    onChange={(e) => setCatalogName(e.target.value)}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label className="block text-xs text-neutral-500 mb-1.5 mb-1.5">统一折扣比率 (Base Discount, %)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={discountPercentage}
                      onChange={(e) => setDiscountPercentage(Number(e.target.value))}
                      className="w-full text-xs border border-neutral-150 p-2 pr-8 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                    />
                    <span className="absolute right-3 top-2 text-neutral-400 text-xs font-mono">% OFF</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-neutral-50 rounded text-xs text-neutral-500 flex justify-between items-center border border-neutral-100 font-mono">
                <span>零售价对比实例:</span>
                <span className="font-semibold text-neutral-800">
                  €1,000.00 原本零售价 → B2B专属批发价: €{Math.round(1000 * (1 - discountPercentage / 100))}.00 (累计减免 {discountPercentage}%)
                </span>
              </div>
            </div>
          </div>

          {/* Terms & Threshold limits */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5 pb-2 border-b border-neutral-50">
              <Calendar className="w-3.5 h-3.5" />
              【结算账单 & 起订门槛】Terms & Threshold
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">结算账期 (Payment Terms)</label>
                <select
                  value={paymentTerm}
                  onChange={(e) => setPaymentTerm(e.target.value as any)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                >
                  <option value="Net 30">Net 30天 (自发货之日起30天内清偿)</option>
                  <option value="Net 60">Net 60天 (自发货之日起60天内清偿)</option>
                  <option value="Due on receipt">现场即期结清 (收到货品立即划扣)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">起用订单货值门槛 (MOA, €)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-neutral-400 text-xs">€</span>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(Number(e.target.value))}
                    className="w-full text-xs border border-neutral-150 p-2 pl-6 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">起订量门槛 (MOQ, 件)</label>
                <input
                  type="number"
                  value={minOrderQty}
                  onChange={(e) => setMinOrderQty(Number(e.target.value))}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Quick summaries */}
        <div className="space-y-6">
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              关贸跟征税规则免除
            </h4>

            <div className="space-y-3">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={taxExempt}
                  onChange={(e) => setTaxExempt(e.target.checked)}
                  className="rounded border-neutral-300 text-neutral-900 focus:ring-opacity-0 focus:ring-neutral-900 h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                />
                <span className="text-xs font-medium text-neutral-800">对 B2B 批发订单直接免征增值税</span>
              </label>
              <p className="text-[10px] text-neutral-400 leading-relaxed">
                勾选后，系统认为批发买手为经认证的企业。结账时不征收意大利 22% 增值税或美国本地关税，客户需在其经营属地自行完成反向征税申报。
              </p>
            </div>
          </div>

          <div className="border border-neutral-100 bg-neutral-900 text-white p-6 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-widest text-neutral-400">
              ⚡ LIVE B2B WHOLESALER EXPERIENCE
            </h4>
            <div className="text-xs space-y-3 font-mono">
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-450">认证机构:</span>
                <span className="text-neutral-200">ABC Elite S.r.l (Milano)</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-450">绑定价目表:</span>
                <span className="text-neutral-200">{catalogName || 'B2B 专供目录'}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-450">付款条件:</span>
                <span className="text-emerald-450 font-bold">{paymentTerm}</span>
              </div>
              <div className="flex justify-between border-b border-neutral-800 pb-2">
                <span className="text-neutral-450">税收政策:</span>
                <span className="text-neutral-300">{taxExempt ? '免征 (VAT Exempt)' : '统一课征 (22%)'}</span>
              </div>
              <div className="text-[10px] text-neutral-500 pt-2 leading-relaxed">
                * 该客户登录后，前台将显示专属带 B2B 标识的采购单结算按键。
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}
