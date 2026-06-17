import React, { useState } from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { Market } from '../../types';
import { Plus, Globe, Settings, TrendingUp, AlertCircle, Sparkles, PlusCircle } from 'lucide-react';

interface OverviewProps {
  onManageMarket: (id: string) => void;
}

export default function Overview({ onManageMarket }: OverviewProps) {
  const { markets, addMarket } = useMarketStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMarketName, setNewMarketName] = useState('');
  const [newCountry, setNewCountry] = useState('united_kingdom');
  const [newCurrency, setNewCurrency] = useState('GBP');

  const handleCreate = () => {
    if (!newMarketName) return;

    let icon = '🌐';
    let countries: string[] = [];

    if (newCountry === 'japan') {
      icon = '🇯🇵';
      countries = ['japan'];
    } else if (newCountry === 'united_kingdom') {
      icon = '🇬🇧';
      countries = ['united_kingdom'];
    } else if (newCountry === 'australia') {
      icon = '🇦🇺';
      countries = ['australia'];
    } else {
      countries = [newCountry];
    }

    let symbol = '£';
    if (newCurrency === 'USD') symbol = '$';
    else if (newCurrency === 'JPY') symbol = '¥';
    else if (newCurrency === 'EUR') symbol = '€';
    else if (newCurrency === 'AUD') symbol = 'A$';

    addMarket({
      name: newMarketName,
      type: 'international',
      icon,
      countries,
      currency: newCurrency,
      currencySymbol: symbol,
      languages: ['en'],
      primaryLanguage: 'en',
      domains: { type: 'subdirectory', value: `mystore.com/${newCountry.replace('_', '-')}` },
      pricingStrategy: {
        mode: 'exchange_rate',
        exchangeRate: newCurrency === 'JPY' ? 160 : 1.25,
        adjustmentType: 'increase',
        adjustmentValue: 5,
        adjustmentMode: 'percentage',
        roundRule: '.99',
        taxIncluded: false
      },
      catalog: { type: 'all' },
      taxAndDuty: { rates: {}, collectDutyAtCheckout: false, dutyMode: 'DAP' },
      shipping: {
        ruleId: `${newCountry}_shipping`,
        rules: [{ name: 'Standard Delivery', cost: 20, duration: '6-11 days' }]
      },
      salesThisMonth: 0,
      ordersThisMonth: 0,
      status: 'active'
    });

    setNewMarketName('');
    setShowAddModal(false);
  };

  const primaryMarket = markets.find(m => m.type === 'primary');
  const internationalMarkets = markets.filter(m => m.type === 'international');
  const b2bMarkets = markets.filter(m => m.type === 'b2b');

  return (
    <div className="space-y-6" id="overview-markets-root">
      
      {/* Intro actions header bar */}
      <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-400">
            Overview of Registered Commercial Markets
          </h3>
          <p className="text-xs text-neutral-500 mt-0.5">
            在此管控特定地理标志网关的定价微调、汇率规则、翻译对齐状态
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs py-2 px-3.5 rounded border border-neutral-950 flex items-center gap-1.5 transition-all cursor-pointer font-sans shadow-xs"
        >
          <Plus className="w-4 h-4" />
          添加新出海市场
        </button>
      </div>

      {/* Primary Market Card Section */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
          🇮🇹 主要市场 (Primary Base Sovereign Market)
        </h3>
        
        {primaryMarket && (
          <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-neutral-200 transition-colors">
            <div className="flex items-start gap-3">
              <span className="text-3xl mt-0.5 leading-none">{primaryMarket.icon}</span>
              <div>
                <h4 className="font-semibold text-sm text-neutral-800">{primaryMarket.name}</h4>
                <div className="text-xs text-neutral-450 font-mono mt-1 space-y-1">
                  <span>主要货币: {primaryMarket.currency} ({primaryMarket.currencySymbol}) · 结算语言: 意大利语</span>
                  <span className="block text-[11px] text-neutral-400 underline">绑定URL: {primaryMarket.domains.value}</span>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col items-start sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 gap-2 border-neutral-50">
              <div className="text-left sm:text-right">
                <span className="text-[10px] text-neutral-400 uppercase font-mono block">本月在岸总额 Run Rate</span>
                <span className="text-md font-bold text-neutral-900 font-mono">
                  €{primaryMarket.salesThisMonth.toLocaleString('it-IT')}
                </span>
                <span className="text-[10px] text-neutral-500 block">订单: {primaryMarket.ordersThisMonth}单</span>
              </div>
              <button
                onClick={() => onManageMarket(primaryMarket.id)}
                className="bg-white border border-neutral-150 p-1.5 px-3 rounded text-neutral-700 text-xs hover:bg-neutral-50 transition-colors select-none font-medium cursor-pointer"
              >
                管理配置
              </button>
            </div>
          </div>
        )}
      </div>

      {/* International Markets */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
          🌍 国际出海市场 (International Markets)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {internationalMarkets.map((m) => (
            <div
              key={m.id}
              className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs flex flex-col justify-between gap-4 hover:border-neutral-200 transition-colors"
            >
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <span className="text-2xl mt-0.5 leading-none">{m.icon}</span>
                  <div>
                    <h4 className="font-semibold text-xs text-neutral-850">{m.name}</h4>
                    <span className="text-[10px] text-neutral-400 block mt-0.5 font-mono capitalize">
                      包含: {m.countries.join(', ').replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] text-neutral-500 block mt-1.5 font-mono">
                      本地货币: {m.currency} ({m.currencySymbol}) · 语言: 各地区语言
                    </span>
                  </div>
                </div>
                
                <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${
                  m.status === 'active' ? 'text-emerald-600 bg-emerald-50 border-emerald-100' : 'text-neutral-500 bg-neutral-100 border-neutral-150'
                }`}>
                  {m.status === 'active' ? 'Active' : 'Paused'}
                </span>
              </div>

              <div className="border-t border-neutral-50 pt-3 flex justify-between items-center text-xs">
                <div className="font-mono">
                  <span className="text-[10px] text-neutral-400 block uppercase font-sans">本月销售 GMV</span>
                  <span className="font-bold text-neutral-950 text-sm">
                    {m.currencySymbol}{m.salesThisMonth.toLocaleString('it-IT')}
                  </span>
                  <span className="text-[10px] text-neutral-400 block font-normal">订单: {m.ordersThisMonth}单</span>
                </div>

                <button
                  onClick={() => onManageMarket(m.id)}
                  className="bg-white border border-neutral-150 p-1.5 px-3 rounded text-neutral-750 font-medium hover:bg-neutral-50 transition-colors text-xs cursor-pointer select-none"
                >
                  管理配置
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Wholesale Markets */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
          🏢 B2B 批发业务专属市场 (Enterprise Wholesale Markets)
        </h3>

        {b2bMarkets.map((m) => (
          <div
            key={m.id}
            className="border border-neutral-100 bg-linear-to-r from-neutral-50/50 to-white p-5 rounded-lg shadow-xs flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-neutral-200 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="text-3xl mt-0.5 leading-none">{m.icon}</span>
              <div>
                <h4 className="font-semibold text-sm text-neutral-800">{m.name}</h4>
                <div className="text-xs text-neutral-450 font-mono mt-1 space-y-1">
                  <span>专属批发账册: B2B 顶级品牌分销价 | 底货核销比率</span>
                  <span className="block text-[11px] text-neutral-400 underline">专属子目录: {m.domains.value}</span>
                </div>
              </div>
            </div>

            <div className="flex sm:flex-col items-start sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 gap-2 border-neutral-50">
              <div className="text-left sm:text-right">
                <span className="text-[10px] text-neutral-400 uppercase font-mono block">本月大宗账面货款</span>
                <span className="text-md font-bold text-neutral-900 font-mono">
                  €{m.salesThisMonth.toLocaleString('it-IT')}
                </span>
                <span className="text-[10px] text-neutral-500 block">成交: {m.ordersThisMonth}批</span>
              </div>
              <button
                onClick={() => onManageMarket(m.id)}
                className="bg-white border border-neutral-150 p-1.5 px-3 rounded text-neutral-700 text-xs hover:bg-neutral-50 transition-colors select-none font-medium cursor-pointer"
              >
                配置大宗政策
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Market Dialog modal popup */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 h-full w-full z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-neutral-200 w-full max-w-md rounded-xl p-6 shadow-xl space-y-5 animate-scale-up">
            <div>
              <h4 className="text-sm font-bold text-neutral-900">🌐 添加新国际出海市场 Add Market</h4>
              <p className="text-xs text-neutral-500 mt-1">创建单独的独立地区来设置特定的零售加价、结算币种和承运发货规则。</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs text-neutral-600 mb-1.5 font-medium">出海市场名称 (Market Label)</label>
                <input
                  type="text"
                  placeholder="e.g. 日本零售专区"
                  value={newMarketName}
                  onChange={(e) => setNewMarketName(e.target.value)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-600 mb-1.5 font-medium">目标国别 (Primary Destination)</label>
                  <select
                    value={newCountry}
                    onChange={(e) => {
                      setNewCountry(e.target.value);
                      if (e.target.value === 'japan') setNewCurrency('JPY');
                      else if (e.target.value === 'united_kingdom') setNewCurrency('GBP');
                      else if (e.target.value === 'australia') setNewCurrency('AUD');
                    }}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  >
                    <option value="united_kingdom">🇬🇧 英国 (United Kingdom)</option>
                    <option value="japan">🇯🇵 日本 (Japan)</option>
                    <option value="australia">🇦🇺 澳大利亚 (Australia)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-neutral-600 mb-1.5 font-medium">结算交易币质 (Currency)</label>
                  <select
                    value={newCurrency}
                    onChange={(e) => setNewCurrency(e.target.value)}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  >
                    <option value="GBP">GBP 英镑 £</option>
                    <option value="JPY">JPY 日元 ¥</option>
                    <option value="AUD">AUD 澳元 A$</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-neutral-50 rounded text-neutral-500 text-[10px] leading-relaxed flex items-start gap-1.5 border border-neutral-100">
                <AlertCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                <span>新出海市场创建后，我们将自动分配一个子目录 (Subdirectory) 作为其专属 SEO 落地页，同时附带初始化物流承运商模板，您可以后续自由修改定价税率规则。</span>
              </div>
            </div>

            <div className="flex gap-2 justify-end border-t border-neutral-50 pt-4">
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-white border border-neutral-200 text-neutral-700 text-xs px-4 py-2 font-medium rounded hover:bg-neutral-50 transition-all select-none cursor-pointer"
              >
                取消
              </button>
              <button
                disabled={!newMarketName}
                onClick={handleCreate}
                className="bg-neutral-900 disabled:opacity-50 text-white text-xs px-4 py-2 font-medium rounded border border-neutral-950 hover:bg-neutral-800 transition-all cursor-pointer"
              >
                创建市场
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
