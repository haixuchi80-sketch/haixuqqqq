import React, { useState, useEffect } from 'react';
import { Market, MarketShippingRule } from '../../types';
import { useMarketStore } from '../../stores/marketStore';
import { ArrowLeft, Save, Globe, Trash2, ShieldCheck, Tag, Info, AlertTriangle } from 'lucide-react';

interface MarketDetailProps {
  marketId: string;
  onBack: () => void;
}

export default function MarketDetail({ marketId, onBack }: MarketDetailProps) {
  const { markets, updateMarket, deleteMarket } = useMarketStore();
  const market = markets.find(m => m.id === marketId);

  if (!market) {
    return (
      <div className="p-6 text-center text-xs text-neutral-500">
        未找到特定市场。
        <button onClick={onBack} className="text-blue-500 underline ml-2">返回列表</button>
      </div>
    );
  }

  // Local state for all fields
  const [name, setName] = useState(market.name);
  const [status, setStatus] = useState<any>(market.status);
  const [currency, setCurrency] = useState(market.currency);
  const [currencySymbol, setCurrencySymbol] = useState(market.currencySymbol);
  const [primaryLang, setPrimaryLang] = useState(market.primaryLanguage);
  
  // pricingStrategy
  const [pricingMode, setPricingMode] = useState<any>(market.pricingStrategy.mode);
  const [exchangeRate, setExchangeRate] = useState(market.pricingStrategy.exchangeRate);
  const [adjustmentType, setAdjustmentType] = useState<any>(market.pricingStrategy.adjustmentType);
  const [adjustmentValue, setAdjustmentValue] = useState(market.pricingStrategy.adjustmentValue);
  const [adjustmentMode, setAdjustmentMode] = useState<any>(market.pricingStrategy.adjustmentMode);
  const [roundRule, setRoundRule] = useState<any>(market.pricingStrategy.roundRule);
  const [taxIncluded, setTaxIncluded] = useState(market.pricingStrategy.taxIncluded);

  // domains
  const [domainType, setDomainType] = useState<any>(market.domains.type);
  const [domainValue, setDomainValue] = useState(market.domains.value);

  // catalog
  const [catalogType, setCatalogType] = useState<any>(market.catalog.type);

  // duty
  const [collectDuty, setCollectDuty] = useState(market.taxAndDuty.collectDutyAtCheckout);
  const [dutyMode, setDutyMode] = useState<any>(market.taxAndDuty.dutyMode);

  // shipping rules: editing first rule as standard
  const primaryRule = market.shipping.rules[0] || { name: 'Standard Shipping', cost: 15, duration: '7-14 days', freeOver: 150 };
  const [shipName, setShipName] = useState(primaryRule.name);
  const [shipCost, setShipCost] = useState(primaryRule.cost);
  const [shipDuration, setShipDuration] = useState(primaryRule.duration);
  const [shipFreeOver, setShipFreeOver] = useState(primaryRule.freeOver || '');

  const [savingMsg, setSavingMsg] = useState(false);

  // sync state when market changes
  useEffect(() => {
    setName(market.name);
    setStatus(market.status);
    setCurrency(market.currency);
    setCurrencySymbol(market.currencySymbol);
    setPrimaryLang(market.primaryLanguage);
    setPricingMode(market.pricingStrategy.mode);
    setExchangeRate(market.pricingStrategy.exchangeRate);
    setAdjustmentType(market.pricingStrategy.adjustmentType);
    setAdjustmentValue(market.pricingStrategy.adjustmentValue);
    setAdjustmentMode(market.pricingStrategy.adjustmentMode);
    setRoundRule(market.pricingStrategy.roundRule);
    setTaxIncluded(market.pricingStrategy.taxIncluded);
    setDomainType(market.domains.type);
    setDomainValue(market.domains.value);
    setCatalogType(market.catalog.type);
    setCollectDuty(market.taxAndDuty.collectDutyAtCheckout);
    setDutyMode(market.taxAndDuty.dutyMode);

    const ship = market.shipping.rules[0] || { name: 'Shipping', cost: 15, duration: '7-14 days' };
    setShipName(ship.name);
    setShipCost(ship.cost);
    setShipDuration(ship.duration);
    setShipFreeOver(ship.freeOver || '');
  }, [marketId]);

  // Handle symbol sync automatically simple helper
  const handleCurrencyChange = (curr: string) => {
    setCurrency(curr);
    if (curr === 'USD') setCurrencySymbol('$');
    else if (curr === 'EUR') setCurrencySymbol('€');
    else if (curr === 'CNY') setCurrencySymbol('¥');
    else if (curr === 'GBP') setCurrencySymbol('£');
  };

  const handleSave = () => {
    const updatedShippingRules: MarketShippingRule[] = [
      {
        name: shipName,
        cost: Number(shipCost),
        duration: shipDuration,
        freeOver: shipFreeOver ? Number(shipFreeOver) : undefined
      }
    ];

    updateMarket(marketId, {
      name,
      status,
      currency,
      currencySymbol,
      primaryLanguage: primaryLang,
      pricingStrategy: {
        mode: pricingMode,
        exchangeRate: Number(exchangeRate),
        adjustmentType,
        adjustmentValue: Number(adjustmentValue),
        adjustmentMode,
        roundRule,
        taxIncluded
      },
      domains: {
        type: domainType,
        value: domainValue
      },
      catalog: {
        type: catalogType
      },
      taxAndDuty: {
        ...market.taxAndDuty,
        collectDutyAtCheckout: collectDuty,
        dutyMode
      },
      shipping: {
        ...market.shipping,
        rules: updatedShippingRules
      }
    });

    setSavingMsg(true);
    setTimeout(() => {
      setSavingMsg(false);
      onBack();
    }, 1500);
  };

  const handleDelete = () => {
    if (window.confirm('您确定要彻底删除该国际市场及其定制化规则吗？此操作无法撤销。')) {
      deleteMarket(marketId);
      onBack();
    }
  };

  const colors = {
    active: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    paused: 'text-neutral-550 bg-neutral-100 border-neutral-150'
  };

  return (
    <div className="space-y-6" id="market-detail-editor">
      {/* Detail Header breadcrumb */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-2 border-b border-neutral-100">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1 px-1.5 border border-neutral-150 rounded bg-white hover:bg-neutral-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-neutral-600" />
          </button>
          <div>
            <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-neutral-400">
              Markets Settings Panel
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xl">{market.icon}</span>
              <h2 className="text-md font-semibold text-neutral-800">{market.name}</h2>
              <span className={`text-[9px] font-bold font-mono px-2 py-0.5 border rounded uppercase ${colors[market.status]}`}>
                {market.status === 'active' ? 'Active' : 'Paused'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {market.type !== 'primary' && (
            <button
              onClick={handleDelete}
              className="bg-red-50 text-red-700 hover:bg-red-100 font-medium text-xs py-2 px-3.5 rounded border border-red-150 flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans"
            >
              <Trash2 className="w-3.5 h-3.5" />
              删除
            </button>
          )}
          <button
            onClick={handleSave}
            className="bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs py-2 px-4 rounded border border-neutral-950 flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            保存设置
          </button>
        </div>
      </div>

      {savingMsg && (
        <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-100 animate-pulse">
          ⚡ 市场新调优规则策略已录入，正在同步多端 CDN 缓存并重置前台换算汇率...
        </div>
      )}

      {/* Grid panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left main area: Forms */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Section 1: Countries & Basic info */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 pb-2 border-b border-neutral-50 flex items-center gap-2">
              <Globe className="w-3.5 h-3.5" />
              【1️⃣ 区域和基本资料】Countries & Regions
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">市场命名 (Market Identity Name)</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">包含的国家/地区 (Assigned Countries)</label>
                <div className="p-2 border border-neutral-150 bg-neutral-50 text-xs text-neutral-600 rounded flex flex-wrap gap-1.5 font-mono select-none">
                  {market.countries.map(c => (
                    <span key={c} className="bg-white border border-neutral-150 px-1.5 py-0.5 rounded capitalize">
                      {c.replace('_', ' ')}
                    </span>
                  ))}
                </div>
                <p className="text-[10px] text-neutral-400 mt-1 leading-normal">
                  * 独占比。每个国家只能绑定到一个市场，未分配国家将自动分配至兜底的“国际兜底市场”。
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Currency & Pricing strategy */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 pb-2 border-b border-neutral-50 flex items-center gap-2">
              <Tag className="w-3.5 h-3.5" />
              【2️⃣ 本地货币与定价机制】Currency & Pricing
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">本地交易货币 (ISO Currency)</label>
                <select
                  value={currency}
                  onChange={(e) => handleCurrencyChange(e.target.value)}
                  disabled={market.type === 'primary'}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 disabled:opacity-50"
                >
                  <option value="EUR">EUR 欧元 €</option>
                  <option value="USD">USD 美元 $</option>
                  <option value="GBP">GBP 英镑 £</option>
                  <option value="CNY">CNY 人民币 ¥</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">定价模式 (Pricing Strategy Mode)</label>
                <select
                  value={pricingMode}
                  onChange={(e) => setPricingMode(e.target.value as any)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                >
                  <option value="exchange_rate">基于国际实时汇率定价</option>
                  <option value="manual_adjustment">基于固定汇率定价机制</option>
                </select>
              </div>

              {pricingMode === 'exchange_rate' && (
                <div>
                  <label className="block text-xs text-neutral-500 mb-1.5">当前参考换算汇率 (Rate conversion)</label>
                  <input
                    type="number"
                    step="0.001"
                    value={exchangeRate}
                    onChange={(e) => setExchangeRate(Number(e.target.value))}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                  />
                </div>
              )}
            </div>

            {/* Price modifications options info */}
            <div className="pt-2 border-t border-neutral-50 space-y-3">
              <span className="block text-xs font-semibold text-neutral-700">境外加价折算机制 (Price Markup Adjuster)</span>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">价格微调类型</label>
                  <select
                    value={adjustmentType}
                    onChange={(e) => setAdjustmentType(e.target.value as any)}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  >
                    <option value="increase">加价 (%)</option>
                    <option value="decrease">减价 (%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">调整模式</label>
                  <select
                    value={adjustmentMode}
                    onChange={(e) => setAdjustmentMode(e.target.value as any)}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  >
                    <option value="percentage">按百分比比率 (%)</option>
                    <option value="fixed">按固定平价数值</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">调整金额或百分比</label>
                  <input
                    type="number"
                    value={adjustmentValue}
                    onChange={(e) => setAdjustmentValue(Number(e.target.value))}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">小数点四舍五入规则</label>
                  <select
                    value={roundRule}
                    onChange={(e) => setRoundRule(e.target.value as any)}
                    className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                  >
                    <option value="none">保留实际分位值 (None)</option>
                    <option value=".99">强制四舍五入对齐 .99 结尾</option>
                    <option value=".00">强制取整对齐 .00 结尾</option>
                  </select>
                </div>
              </div>

              {/* Taxes inclusions toggle switch */}
              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={taxIncluded}
                    onChange={(e) => setTaxIncluded(e.target.checked)}
                    className="rounded border-neutral-300 text-neutral-900 focus:ring-opacity-0 focus:ring-neutral-900 h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                  />
                  <span className="text-xs font-medium text-neutral-800">商品报价包含本地税费 (Tax Inclusion Mode)</span>
                </label>
                <p className="text-[10px] text-neutral-400 mt-1 max-w-xl">
                  * 欧洲市场（如意大利）展示的价格通常为“硬含税价”，而北美/美国市场展示的价格通常为“不含税底价”，结账时再算地方税。
                </p>
              </div>

            </div>
          </div>

          {/* Section 3: Domain structures */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 pb-2 border-b border-neutral-50 flex items-center gap-2">
              <Info className="w-3.5 h-3.5 text-neutral-600" />
              【3️⃣ 域名注册与 URL 二级结构】Domain & Subdirectories
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">SEO 链接路由规则</label>
                <select
                  value={domainType}
                  onChange={(e) => setDomainType(e.target.value as any)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                >
                  <option value="subdirectory">二级子目录形式 (如 mystore.com/en-us/)</option>
                  <option value="subdomain">二级子域名形式 (如 us.mystore.com/)</option>
                  <option value="domain">独立顶级国别域名 (如 mystore.us/)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1.5">路由路径值或域名地址 (Domain Suffix)</label>
                <input
                  type="text"
                  value={domainValue}
                  onChange={(e) => setDomainValue(e.target.value)}
                  className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Target Catalogs, customs duty, tariffs, and shipping */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 pb-2 border-b border-neutral-50 flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              【4️⃣ 首位配送货运与税关完税】Logistics, Customs & Taxes
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Shipping settings */}
              <div className="space-y-4">
                <span className="block text-xs font-semibold text-neutral-700">海外承运物流配置 (Logistics Rules)</span>
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-neutral-450 mb-1">寄递方案名称 (Courier Name)</label>
                    <input
                      type="text"
                      value={shipName}
                      onChange={(e) => setShipName(e.target.value)}
                      className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden "
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] text-neutral-450 mb-1">货运资费 ({currencySymbol})</label>
                      <input
                        type="number"
                        value={shipCost}
                        onChange={(e) => setShipCost(Number(e.target.value))}
                        className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-neutral-450 mb-1">过海投邮时效</label>
                      <input
                        type="text"
                        value={shipDuration}
                        onChange={(e) => setShipDuration(e.target.value)}
                        className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-neutral-450 mb-1">跨国免邮起征货值 ({currencySymbol}) — 留空即不免邮</label>
                    <input
                      type="number"
                      value={shipFreeOver}
                      onChange={(e) => setShipFreeOver(e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Customs Duty & Taxes */}
              <div className="space-y-4 border-l border-neutral-50 pl-0 md:pl-6">
                <span className="block text-xs font-semibold text-neutral-700">进口海关估税收缴 (Customs Duties)</span>
                
                <div className="space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={collectDuty}
                      onChange={(e) => setCollectDuty(e.target.checked)}
                      className="rounded border-neutral-300 text-neutral-900 focus:ring-opacity-0 focus:ring-neutral-900 h-3.5 w-3.5 accent-neutral-900 cursor-pointer"
                    />
                    <span className="text-xs font-medium text-neutral-800">在前台结账层级计算并预收进口税费</span>
                  </label>
                  
                  {collectDuty && (
                    <div className="space-y-3 animate-slide-in">
                      <div>
                        <label className="block text-[10px] text-neutral-450 mb-1">过关完税模式 Choice</label>
                        <select
                          value={dutyMode}
                          onChange={(e) => setDutyMode(e.target.value as any)}
                          className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
                        >
                          <option value="DDP">DDP (完税交货，卖家预收并在出海时付税 - 体验极佳)</option>
                          <option value="DAP">DAP (离岸代办，到岸由海外海关联系消费者缴税)</option>
                        </select>
                      </div>
                      <p className="text-[10px] text-neutral-400 leading-relaxed bg-neutral-55 p-2 rounded">
                        * DDP 模式下，结账网关会通过产品 HS-Code 以及运输国分类准确计算扣除对应税比，消费者收货全程完全实现零打扰提箱。
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Right column: Status and summaries */}
        <div className="space-y-6">
          {/* Status settings Card */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
              ⚡ 市场运行状态
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-neutral-50/50">
                <input
                  type="radio"
                  name="m-status-state"
                  value="active"
                  checked={status === 'active'}
                  onChange={() => setStatus('active')}
                  className="accent-neutral-900 h-3.5 w-3.5 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-semibold text-neutral-800 block">活跃中 (Active)</span>
                  <span className="text-neutral-400 text-[10px]">前台买手可以直接选定并结算。</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-neutral-50/50">
                <input
                  type="radio"
                  name="m-status-state"
                  value="paused"
                  checked={status === 'paused'}
                  onChange={() => setStatus('paused')}
                  className="accent-neutral-900 h-3.5 w-3.5 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-semibold text-neutral-850 block">置为暂停 (Paused)</span>
                  <span className="text-neutral-400 text-[10px]">禁用该特定换算方案，隐藏二级目录。</span>
                </div>
              </label>
            </div>
          </div>

          {/* Collections and inventory bounds */}
          <div className="border border-neutral-100 bg-white p-6 rounded-lg shadow-xs space-y-4">
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              海外选品陈列过滤 (Product Catalogs)
            </h3>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="catalog-rule-cfg"
                  value="all"
                  checked={catalogType === 'all'}
                  onChange={() => setCatalogType('all')}
                  className="accent-neutral-900 h-3.5 w-3.5 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-medium text-neutral-700">同步上架店铺全部产品 (Default-All)</span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="catalog-rule-cfg"
                  value="specific"
                  checked={catalogType === 'specific'}
                  onChange={() => setCatalogType('specific')}
                  className="accent-neutral-900 h-3.5 w-3.5 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-medium text-neutral-700">限制仅在该市场可见指定品类 (Excluded/Wholesale)</span>
                </div>
              </label>

              <p className="text-[10px] text-neutral-400 leading-normal pt-1.5 border-t border-neutral-50">
                * 用于规避由于材料濒危、知识产权限制或自贸协议中明确限制向特定国家出口的产品。
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
