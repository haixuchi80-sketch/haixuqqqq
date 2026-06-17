import React, { useState } from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { useProductStore } from '../../stores/productStore';
import { ShieldCheck, HelpCircle, Save, Smartphone, ChevronRight, MapPin, Sparkles, RefreshCw, ShoppingBag, Eye, DollarSign } from 'lucide-react';

export default function CheckoutSimulator() {
  const { markets } = useMarketStore();
  const { products } = useProductStore();

  const activeMarkets = markets.filter(m => m.status === 'active');
  const [selectedMarketId, setSelectedMarketId] = useState<string>('m-us');
  const selectedMarket = markets.find(m => m.id === selectedMarketId) || markets[0];

  // Pick a mock product to showcase
  const displayProduct = products && products.length > 0
    ? products[0]
    : { id: 'fallback', title: 'Standard Luxury Article', price: 100, images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=300'] };

  // Calculate pricing based on exchange strategy
  const calculateTargetPrice = (basePrice: number) => {
    const { pricingStrategy } = selectedMarket;
    let converted = basePrice * pricingStrategy.exchangeRate;

    if (pricingStrategy.adjustmentValue > 0) {
      if (pricingStrategy.adjustmentMode === 'percentage') {
        const pct = pricingStrategy.adjustmentValue / 100;
        converted = pricingStrategy.adjustmentType === 'increase'
          ? converted * (1 + pct)
          : converted * (1 - pct);
      } else {
        converted = pricingStrategy.adjustmentType === 'increase'
          ? converted + pricingStrategy.adjustmentValue
          : converted - pricingStrategy.adjustmentValue;
      }
    }

    // Apply rounding
    if (pricingStrategy.roundRule === '.99') {
      converted = Math.floor(converted) + 0.99;
    } else if (pricingStrategy.roundRule === '.00') {
      converted = Math.round(converted);
    } else {
      converted = Math.round(converted * 100) / 100;
    }

    return converted;
  };

  const productBasePrice = displayProduct.price;
  const productFinalPrice = calculateTargetPrice(productBasePrice);

  // Taxes calculation based on selected market CA state as standard or first tax rate
  const taxRates = selectedMarket.taxAndDuty.rates;
  const stateCode = Object.keys(taxRates)[0] || '';
  const taxRate = taxRates[stateCode] || 0;
  
  // Tax included vs excluded
  const taxAmount = selectedMarket.pricingStrategy.taxIncluded
    ? Math.round((productFinalPrice - (productFinalPrice / (1 + taxRate / 100))) * 100) / 100
    : Math.round(productFinalPrice * (taxRate / 100) * 100) / 100;

  // Shipping
  const shippingRule = selectedMarket.shipping.rules[0] || { name: 'None', cost: 0, duration: 'N/A' };
  const appliesFreeShipping = shippingRule.freeOver && productFinalPrice >= shippingRule.freeOver;
  const shippingCost = appliesFreeShipping ? 0 : shippingRule.cost;

  // Total
  const subtotal = productFinalPrice;
  const checkoutTotal = selectedMarket.pricingStrategy.taxIncluded
    ? subtotal + shippingCost
    : subtotal + taxAmount + shippingCost;

  return (
    <div className="space-y-6" id="checkout-simulator-viewport">
      {/* Intro info */}
      <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs space-y-2">
        <h3 className="text-sm font-semibold text-neutral-800 flex items-center gap-1.5">
          <Smartphone className="w-4 h-4 text-neutral-900" />
          全币种多税域前台结账模拟器 (Global Cart Simulator)
        </h3>
        <p className="text-xs text-neutral-500 leading-relaxed">
          测试 IP 探测、自适应子目录语言跳转及购物车税率联动。在此切换您模拟的 IP 原籍国，系统会忠实还原海外消费者在结账链路中看到的价格、语言和发货方案。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Controller Switcher */}
        <div className="lg:col-span-5 space-y-5">
          <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs space-y-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5 pb-2 border-b border-neutral-50">
              <MapPin className="w-3.5 h-3.5 text-neutral-600" />
              1. 选择您模拟的客户所在地 IP
            </h4>
            
            <div className="space-y-2">
              {markets.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelectedMarketId(m.id)}
                  className={`p-3 rounded-lg border text-xs cursor-pointer flex items-center justify-between transition-all ${
                    selectedMarketId === m.id
                      ? 'border-neutral-900 bg-neutral-50 font-medium'
                      : 'border-neutral-100 bg-white hover:border-neutral-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">{m.icon}</span>
                    <div>
                      <span className="text-neutral-800 block text-[11px]">{m.name}</span>
                      <span className="text-neutral-400 block text-[10px] font-mono mt-0.5">
                        原币种: {m.currency} ({m.currencySymbol}) · 状态: {m.status === 'active' ? '✅ 活跃' : '⏸️ 暂停'}
                      </span>
                    </div>
                  </div>
                  {selectedMarketId === m.id && (
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-900" />
                  )}
                </div>
              ))}
            </div>
            
            <p className="text-[10px] text-neutral-400 leading-normal">
              * 暂停状态的市场在生产环境中将自动退避并兜底投放到“其他地区”统一定价，或禁止下单。
            </p>
          </div>

          {/* Currency formula debug */}
          <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
              🧮 本地化换算公式追踪 (Pricing Formula)
            </h4>
            <div className="text-[11px] font-mono space-y-2 bg-neutral-50 p-3 rounded text-neutral-600">
              <div className="flex justify-between">
                <span>Itlay Base Price:</span>
                <span>€{productBasePrice.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Exchange rate:</span>
                <span>1 EUR = {selectedMarket.pricingStrategy.exchangeRate} {selectedMarket.currency}</span>
              </div>
              <div className="flex justify-between">
                <span>Subtotal conversion:</span>
                <span>{(productBasePrice * selectedMarket.pricingStrategy.exchangeRate).toFixed(2)} {selectedMarket.currency}</span>
              </div>
              <div className="flex justify-between">
                <span>Pricing adjustment:</span>
                <span>
                  {selectedMarket.pricingStrategy.adjustmentValue > 0
                    ? `${selectedMarket.pricingStrategy.adjustmentType === 'increase' ? '+' : '-'}${selectedMarket.pricingStrategy.adjustmentValue}${selectedMarket.pricingStrategy.adjustmentMode === 'percentage' ? '%' : ''}`
                    : 'Unchanged'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Rounding filter:</span>
                <span className="font-bold underline">{selectedMarket.pricingStrategy.roundRule} rule</span>
              </div>
              <div className="flex justify-between border-t border-neutral-150 pt-2 text-neutral-900 font-bold">
                <span>Final localized:</span>
                <span>{selectedMarket.currencySymbol}{productFinalPrice.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Visual Storefront App Simulator Frame */}
        <div className="lg:col-span-7">
          <div className="border border-neutral-150 bg-neutral-100 rounded-xl overflow-hidden shadow-md flex flex-col h-full min-h-[480px]">
            {/* Phone header url bar */}
            <div className="bg-white px-4 py-2 border-b border-neutral-150 flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-1.5 bg-neutral-50 px-3 py-1 rounded-full border border-neutral-100 w-full max-w-sm">
                <span className="text-emerald-500 text-[8px]">●</span>
                <span className="text-neutral-450 tracking-tight text-[10px] truncate">
                  https://mystore.com{selectedMarket.domains.value.includes('/') ? `/${selectedMarket.domains.value.split('/')[1]}` : ''}/products/{displayProduct.id}
                </span>
              </div>
              <div className="flex gap-2 text-[10px] text-neutral-400 shrink-0 select-none pl-3">
                <span>{selectedMarket.primaryLanguage.toUpperCase()}</span>
                <span>5G</span>
              </div>
            </div>

            {/* Simulated website body */}
            <div className="p-5 flex-1 bg-neutral-50 flex flex-col justify-between">
              
              {/* Product page content card */}
              <div className="p-4 bg-white border border-neutral-100 rounded-lg flex gap-4 max-w-md mx-auto w-full">
                <div className="w-20 h-20 bg-neutral-200 rounded object-cover overflow-hidden shrink-0">
                  {displayProduct.images && displayProduct.images[0] ? (
                    <img
                      src={displayProduct.images[0].startsWith('http') ? displayProduct.images[0] : `https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=300`}
                      referrerPolicy="no-referrer"
                      alt={displayProduct.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-neutral-100 flex items-center justify-center text-[10px]">No Image</div>
                  )}
                </div>
                <div className="flex-1 flex flex-col justify-between text-xs py-0.5">
                  <div>
                    <h5 className="font-semibold text-neutral-800 leading-normal line-clamp-1">{displayProduct.title}</h5>
                    <p className="text-[10px] text-neutral-450 mt-1 line-clamp-2 leading-relaxed">
                      {selectedMarket.primaryLanguage === 'zh'
                        ? '工艺考究的大披肩双排扣外套，配有那不勒斯高级双肩隔断。'
                        : selectedMarket.primaryLanguage === 'en'
                        ? 'Masterfully hand-tailored suit crafted in organic wool flannel. Milanese luxury.'
                        : 'Tradizionale capo di lussuoso design Atelier italiano sartoriale.'}
                    </p>
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <span className="text-neutral-400 text-[10px]">单价: <span className="font-mono text-neutral-500">€{productBasePrice.toFixed(2)}</span></span>
                    <span className="font-semibold text-neutral-900 font-mono text-[13px]">
                      {selectedMarket.currencySymbol}{productFinalPrice.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Checkout Invoice Box */}
              <div className="bg-white border border-neutral-150 p-5 rounded-lg max-w-md mx-auto w-full space-y-4">
                <div className="flex items-center gap-2 border-b border-neutral-50 pb-2">
                  <ShoppingBag className="w-4 h-4 text-neutral-800" />
                  <span className="text-xs font-semibold text-neutral-800">Shopify Checkout Global Secure</span>
                  <span className="ml-auto text-[9px] font-mono text-emerald-600 bg-emerald-50 px-1 rounded uppercase font-bold">DDP Active</span>
                </div>

                <div className="space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-neutral-550">
                    <span>商品小计 (Subtotal):</span>
                    <span>{selectedMarket.currencySymbol}{productFinalPrice.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-neutral-550">
                    <span>
                      境外进口关税 & 本地消费税:
                      <span className="text-[9px] text-neutral-400 block font-sans">
                        {selectedMarket.pricingStrategy.taxIncluded
                          ? `(内含税比率 ${taxRate}% — 税额已包含在定价中)`
                          : `(免征或单独立征 ${taxRate}% / ${stateCode || '标准税域'})`
                        }
                      </span>
                    </span>
                    <span>
                      {selectedMarket.pricingStrategy.taxIncluded
                        ? '含税'
                        : `${selectedMarket.currencySymbol}${taxAmount.toFixed(2)}`
                      }
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-550">
                    <span>
                      国际货运与陆地转运费:
                      <span className="text-[9px] text-neutral-400 block font-sans">
                        递送时效: {shippingRule.duration} ({shippingRule.name})
                      </span>
                    </span>
                    <span>
                      {shippingCost === 0 ? (
                        <span className="text-emerald-600 font-semibold">FREE 免邮</span>
                      ) : (
                        `${selectedMarket.currencySymbol}${shippingCost.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  {appliesFreeShipping && (
                    <div className="text-[9px] text-emerald-600 bg-emerald-50 p-2 rounded leading-relaxed font-sans">
                      🎉 恭喜！当前订单金额已满足该市场 <strong>{selectedMarket.currencySymbol}{shippingRule.freeOver}</strong> 起征免邮门槛，已自动为您减免了跨国物流运费。
                    </div>
                  )}

                  <div className="flex justify-between border-t border-neutral-150 pt-2 text-[13px] font-bold text-neutral-900">
                    <span>应付总计 (Grand Total):</span>
                    <span>{selectedMarket.currencySymbol}{checkoutTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Secure submit button */}
                <button
                  type="button"
                  className="w-full bg-neutral-900 text-white p-2.5 rounded text-xs font-medium font-sans flex items-center justify-center gap-2 hover:bg-neutral-800 transition-all select-none cursor-pointer shadow-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  以模拟客户身份模拟前台结账
                </button>
              </div>

              {/* simulated payment methods */}
              <div className="text-center text-[10px] text-neutral-400 font-mono">
                支持前台本地支付: Visa · Mastercard · Apple Pay · 🧬 Shopify Pay
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
