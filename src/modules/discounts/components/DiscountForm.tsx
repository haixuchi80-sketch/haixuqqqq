import React, { useState, useEffect } from 'react';
import { ArrowLeft, Sparkles, AlertCircle, Calendar, Plus, X, Search, Check, Tag, Percent, CreditCard, Truck, Users } from 'lucide-react';
import { useProductStore } from '../../../stores/productStore';
import { useCustomerStore } from '../../../stores/customerStore';
import { Discount } from '../../../types';

interface DiscountFormProps {
  onBack: () => void;
  onSubmit: (formData: any) => void;
  initialData?: Discount;
}

export default function DiscountForm({ onBack, onSubmit, initialData }: DiscountFormProps) {
  const { products } = useProductStore();
  const { customers } = useCustomerStore();

  // Primary Method Selection: 'code' (Manual code) or 'automatic' (Applied automatically)
  const [method, setMethod] = useState<'code' | 'automatic'>(initialData?.method || 'code');
  
  // Step-by-step form state
  const [activeStep, setActiveStep] = useState<number>(1);
  const [type, setType] = useState<'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y'>(
    initialData?.type || 'percentage'
  );

  // General States
  const [code, setCode] = useState<string>(initialData?.code || '');
  const [value, setValue] = useState<number>(initialData?.value || 10);
  const [status, setStatus] = useState<'active' | 'expired' | 'scheduled'>(initialData?.status || 'active');
  const [minRequirements, setMinRequirements] = useState<'none' | 'price' | 'quantity'>('none');
  const [minPrice, setMinPrice] = useState<number>(50);
  const [minQuantity, setMinQuantity] = useState<number>(2);

  // Applicability & Scope
  const [appliesTo, setAppliesTo] = useState<'all' | 'collections' | 'products'>('all');
  const [searchTarget, setSearchTarget] = useState<string>('');
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  // Customer eligibility & segments
  const [eligibility, setEligibility] = useState<'all' | 'segment' | 'specific'>('all');
  const [eligibleSegment, setEligibleSegment] = useState<string>('VIP');
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);
  const [customerSearch, setCustomerSearch] = useState<string>('');

  // Usage limits
  const [limitTotalUses, setLimitTotalUses] = useState<boolean>(false);
  const [totalUsesVal, setTotalUsesVal] = useState<number>(100);
  const [limitPerCustomer, setLimitPerCustomer] = useState<boolean>(true);
  const [combinable, setCombinable] = useState<boolean>(false);

  // Time-frame states
  const [startDate, setStartDate] = useState<string>('2026-06-17');
  const [startTime, setStartTime] = useState<string>('00:00');
  const [hasEndDate, setHasEndDate] = useState<boolean>(true);
  const [endDate, setEndDate] = useState<string>('2026-06-30');
  const [endTime, setEndTime] = useState<string>('23:59');

  // Buy X Get Y details
  const [buyQty, setBuyQty] = useState<number>(2);
  const [buyType, setBuyType] = useState<'products' | 'collections' | 'all'>('products');
  const [buyIds, setBuyIds] = useState<string[]>(['prod-01']);
  const [getQty, setGetQty] = useState<number>(1);
  const [getType, setGetType] = useState<'same' | 'products' | 'collections'>('same');
  const [getIds, setGetIds] = useState<string[]>([]);
  const [getGiftTypeDiscount, setGetGiftTypeDiscount] = useState<'free' | 'percentage' | 'fixed_amount'>('free');
  const [getGiftDiscountVal, setGetGiftDiscountVal] = useState<number>(50);
  const [limitPerOrder, setLimitPerOrder] = useState<boolean>(true);
  const [limitPerOrderMax, setLimitPerOrderMax] = useState<number>(1);

  // Max free shipping limit
  const [shippingLimit, setShippingLimit] = useState<'unlimited' | 'limit'>('unlimited');
  const [shippingLimitAmt, setShippingLimitAmt] = useState<number>(20);

  // Form Validation Message
  const [errorText, setErrorText] = useState<string>('');

  // Pre-calculate countdown for Step 6
  const [countdownText, setCountdownText] = useState<string>('还有 13天 23小时 59分钟');

  useEffect(() => {
    // Generate simple countdown estimation based on current local time & selected endDate
    try {
      const now = new Date('2026-06-16T21:16:33-07:00').getTime();
      const targetTimeString = `${endDate}T${endTime}:00`;
      const target = new Date(targetTimeString).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setCountdownText('所设置的到期时间已经过去');
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setCountdownText(`还有 ${days}天 ${hours}小时 ${mins}分钟`);
      }
    } catch (e) {
      setCountdownText('计算倒计时中...');
    }
  }, [endDate, endTime]);

  // Autofill mock code automatically if empty
  useEffect(() => {
    if (!code && method === 'code') {
      generateRandomCode();
    } else if (method === 'automatic' && !code) {
      setCode('全店限时折上折满减');
    }
  }, [method]);

  // Generate random chic uppercase code name
  const generateRandomCode = () => {
    const prefixes = ['SUMMER', 'VIP', 'WELCOME', 'DEAL', 'ATELIER', 'BLACK'];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const values = [10, 15, 20, 30, 50];
    const randomVal = values[Math.floor(Math.random() * values.length)];
    setCode(`${randomPrefix}${randomVal}`);
  };

  const handleSave = () => {
    if (!code.trim()) {
      setErrorText(method === 'code' ? '请输入有效的折扣暗号 / 优惠券码' : '请输入自动折扣的内部显示名称');
      return;
    }

    // Build values display text
    let valText = '';
    if (type === 'percentage') {
      valText = `${value}%折扣 (打${(10 - value / 10).toFixed(1)}折)`;
    } else if (type === 'fixed_amount') {
      valText = `固定减免 €${value.toFixed(2)}`;
    } else if (type === 'free_shipping') {
      valText = shippingLimit === 'unlimited' ? '全额免除运费' : `最高免 €${shippingLimitAmt} 运费`;
    } else if (type === 'buy_x_get_y') {
      valText = `买 ${buyQty} 送 ${getQty} (${getGiftTypeDiscount === 'free' ? '赠品全免' : `${getGiftDiscountVal}% OFF`})`;
    }

    // Build min requirement display
    let minText = '无起用条件';
    if (minRequirements === 'price') {
      minText = `最低消费金额: €${minPrice.toFixed(2)}`;
    } else if (minRequirements === 'quantity') {
      minText = `最低购买数量: ${minQuantity} 件`;
    }

    const compiledData: Discount = {
      id: initialData?.id || `disc-${Date.now()}`,
      code: code.trim().toUpperCase(),
      type,
      value: type === 'percentage' || type === 'fixed_amount' ? value : 0,
      valueText: valText,
      status: status,
      usageCount: initialData?.usageCount || 0,
      minRequirement: minText,
      method,
      usageLimit: limitTotalUses ? totalUsesVal : undefined,
      oncePerCustomer: limitPerCustomer,
      combinable: combinable,
      startDate,
      startTime,
      endDate: hasEndDate ? endDate : undefined,
      endTime: hasEndDate ? endTime : undefined,
      hasEndDate,
      buyQuantity: type === 'buy_x_get_y' ? buyQty : undefined,
      getYQuantity: type === 'buy_x_get_y' ? getQty : undefined
    };

    onSubmit(compiledData);
  };

  // Helper selectors
  const collectionsList = ['夏季新品', '办公美学', '皮革工艺', '北欧器皿', '热卖系列'];

  return (
    <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 p-1 text-xs text-neutral-800 animate-fadeIn font-sans select-none">
      
      {/* LEFT COMPILER PANEL: WIZARD CONFIGURATION (8 columns) */}
      <div className="lg:col-span-8 flex flex-col space-y-4 bg-white border border-neutral-250 rounded-xl p-5 shadow-xs">
        
        {/* Header Block */}
        <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
          <div className="flex items-center space-x-2">
            <button
              onClick={onBack}
              className="p-1 hover:bg-neutral-150 rounded border border-neutral-200 text-neutral-500 hover:text-black transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="text-sm font-bold text-neutral-900 tracking-tight">
                {initialData ? '编辑折扣明细' : '配置新折扣战略'}
              </h2>
              <p className="text-[10px] text-neutral-400 mt-0.5">
                打造极致转化率，通过 Schema 引擎定义限时核销方案
              </p>
            </div>
          </div>

          <div className="flex bg-neutral-100 border border-neutral-200 p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => { setMethod('code'); setCode(''); }}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                method === 'code' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-black'
              }`}
            >
              🏷️ 手动折扣码
            </button>
            <button
              type="button"
              onClick={() => { setMethod('automatic'); setCode('全场满减大促'); }}
              className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                method === 'automatic' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-black'
              }`}
            >
              ⚡ 自动应用折扣
            </button>
          </div>
        </div>

        {/* Wizard Step Nav */}
        <div className="grid grid-cols-6 gap-1.5 border-b border-neutral-100 pb-3">
          {[
            { step: 1, label: '折扣类型' },
            { step: 2, label: method === 'code' ? '折扣码设置' : '折扣名称' },
            { step: 3, label: '折扣面额' },
            { step: 4, label: '起用条件' },
            { step: 5, label: '限制次数' },
            { step: 6, label: '时效日期' },
          ].map((item) => (
            <button
              key={item.step}
              onClick={() => setActiveStep(item.step)}
              className={`py-1.5 border-b-2 text-center transition-all font-mono font-bold text-[9px] uppercase tracking-wider ${
                activeStep === item.step
                  ? 'border-neutral-900 text-neutral-900 font-extrabold'
                  : 'border-transparent text-neutral-400 hover:text-neutral-700'
              }`}
            >
              Step {item.step}
              <span className="block mt-0.5 font-sans leading-none text-[8.5px] font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {errorText && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-center space-x-2 font-medium">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        {/* STEP 1: DISCOUNT TYPE SELECTOR */}
        {activeStep === 1 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">【第1步：选择折扣类型】</h3>
              <span className="text-[10px] text-neutral-400">决定了该策略的账面扣减方式</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'percentage', title: '百分比折扣 (Percentage)', desc: '按固定折扣比率给予一定比例打折促销', tips: '例: SUMMER20 = 打八折 (20% Off)', icon: Percent },
                { id: 'fixed_amount', title: '固定金额折扣 (Flat Amount)', desc: '在结账总扣减单件 / 满单立减金额', tips: '例: €10 off = 现金扣抵10欧元', icon: CreditCard },
                { id: 'free_shipping', title: '免运费折扣 (Free Shipping)', desc: '免收配送运杂费 (可定额扣减上限)', tips: '例: FREESHIP = €0运费省力转化', icon: Truck },
                { id: 'buy_x_get_y', title: '买X送Y (Buy X Get Y BOGO)', desc: '买多件立赠，或买A送B配件，阶梯搭售', tips: '例: 买2件正价大衣送1件配件帽', icon: Tag }
              ].map((item) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={item.id}
                    onClick={() => setType(item.id as any)}
                    className={`p-4 border rounded-xl cursor-pointer hover:border-black transition-all flex flex-col justify-between ${
                      type === item.id ? 'border-neutral-900 bg-neutral-50/60 ring-1 ring-neutral-900' : 'border-neutral-200 bg-white'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-lg border ${type === item.id ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-neutral-50 text-neutral-600 border-neutral-100'}`}>
                        <IconComp className="w-4 h-4" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-neutral-90/90 text-xs">{item.title}</h4>
                        <p className="text-[10px] leading-relaxed text-neutral-450">{item.desc}</p>
                      </div>
                    </div>
                    <div className="mt-4 pt-2 border-t border-neutral-100 flex items-center justify-between">
                      <span className="text-[9px] font-mono text-neutral-400 italic">命名模型: {item.tips}</span>
                      <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center p-0.5 ${type === item.id ? 'border-neutral-900 text-neutral-900' : 'border-neutral-300'}`}>
                        {type === item.id && <div className="w-1.5 h-1.5 rounded-full bg-neutral-900" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-3">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer hover:bg-black transition-colors"
              >
                下一步: 配置内容 &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: CODE INPUTS AND ADVICES */}
        {activeStep === 2 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">
              【第2步：{method === 'code' ? '折扣口令配置' : '自动大促名称'}】
            </h3>

            {method === 'code' ? (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider uppercase">消费者输入口令 (Discount Code)</label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      placeholder="e.g. SUMMER20"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase().trim())}
                      className="flex-1 bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs font-mono font-bold uppercase focus:ring-1 focus:ring-black focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={generateRandomCode}
                      className="border border-neutral-250 hover:bg-neutral-50 px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1 transition-colors hover:shadow-xs cursor-pointer text-xs"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-orange-500" />
                      <span>随机生成</span>
                    </button>
                  </div>
                </div>

                {/* Advice tips cards */}
                <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 space-y-2 leading-relaxed">
                  <h4 className="font-bold text-neutral-800 text-[10.5px] items-center flex">
                    <AlertCircle className="w-3.5 h-3.5 text-neutral-500 mr-1.5" />
                    💡 卡券优惠码规则与命名建议:
                  </h4>
                  <ul className="list-disc pl-5 text-[10px] text-neutral-500 space-y-1">
                    <li><strong>字母不区分大小写</strong>：例如结账输入 <code className="font-mono bg-neutral-200 px-1 py-0.5 rounded text-[9px] font-bold">summer20</code> 同样会自动识别核减。</li>
                    <li><strong>避免异形字符</strong>：谨慎使用容易让客群肉眼混淆的字汇（如数字 <code className="font-mono bg-neutral-200 px-1 py-0.5 rounded text-[9px]">0</code> 和大写字母 <code className="font-mono bg-white px-1 py-0.5 rounded text-[9px]">O</code>）。</li>
                    <li><strong>黄金长度 8-12字符</strong>：方便记忆，契合海报及社媒营销海报排版。</li>
                    <li><strong>命名契机方案</strong>：极力建议以【活动专案名】+【直减面额值】组合。例: <code className="font-mono text-neutral-900 font-semibold bg-white border border-neutral-200 px-1 rounded">VIP50</code>, <code className="font-mono text-neutral-900 font-semibold bg-white border border-neutral-200 px-1 rounded">WELCOME10</code>。</li>
                  </ul>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider uppercase">自动折扣提示名称 (Internal Title / Display Name)</label>
                  <input
                    type="text"
                    placeholder="例如: 满€100立减€10大促"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-250 rounded-lg px-3 py-2 text-xs font-bold focus:ring-1 focus:ring-black focus:outline-none placeholder-neutral-400"
                  />
                  <p className="text-[10px] text-neutral-450 leading-relaxed font-sans mt-1 bg-amber-50/50 border border-amber-200/50 p-2.5 rounded-lg text-amber-900">
                    ℹ️ 此名称将直接在消费端结账栏、支付卡券扣抵项目详情明细展示。例如 <strong>“满€100立减€10”</strong>，请确保通俗明确！
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="text-neutral-500 font-semibold hover:text-black hover:bg-neutral-50 px-3 py-1.5 rounded transition-colors"
              >
                &larr; 返回
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer hover:bg-black transition-colors"
              >
                下一步: 配置面额档 &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: DYNAMIC CONFIGURATIONS BASED ON TYPES */}
        {activeStep === 3 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">【第3步：折扣面额及适用范围】</h3>

            <div className="bg-neutral-50/50 border border-neutral-200/80 rounded-xl p-4.5 space-y-4">
              {/* Value Input */}
              {type === 'percentage' && (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">折扣比例配置 (%)</label>
                  <div className="flex items-center space-x-2">
                    <div className="relative w-36">
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={value}
                        onChange={(e) => setValue(Math.max(1, Math.min(99, Number(e.target.value))))}
                        className="w-full bg-white border border-neutral-250 rounded-lg py-1.5 px-3 pr-8 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-black"
                      />
                      <span className="absolute right-3 top-2.5 font-bold font-mono text-neutral-400">%</span>
                    </div>
                    <span className="text-[10.5px] text-neutral-500 leading-normal font-medium bg-white border border-neutral-200 px-3 py-1.5 rounded-lg flex items-center">
                      🎯 例如输入 20 代表打 8折 (20% Off)，直降 1/5 售价。
                    </span>
                  </div>
                </div>
              )}

              {type === 'fixed_amount' && (
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">立直直降金额 (€)</label>
                  <div className="flex items-center space-x-3">
                    <div className="relative w-36">
                      <span className="absolute left-3 top-2.5 font-bold font-mono text-neutral-400">€</span>
                      <input
                        type="number"
                        min="0.1"
                        step="0.01"
                        value={value}
                        onChange={(e) => setValue(Math.max(0.1, Number(e.target.value)))}
                        className="w-full bg-white border border-neutral-250 rounded-lg py-1.5 pl-6 pr-3 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-black"
                      />
                    </div>
                    <span className="text-[10px] text-neutral-400 leading-relaxed font-sans">
                      ℹ️ 扣抵金额，若结账时商品单价低于此值，最多可按 0.00 结抵 (不予返现)。
                    </span>
                  </div>
                </div>
              )}

              {type === 'free_shipping' && (
                <div className="space-y-3">
                  <label className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">超省免运费设置</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div
                      onClick={() => setShippingLimit('unlimited')}
                      className={`p-3 border rounded-lg cursor-pointer flex justify-between items-center ${
                        shippingLimit === 'unlimited' ? 'border-neutral-900 bg-white ring-1 ring-neutral-900' : 'border-neutral-200 bg-white'
                      }`}
                    >
                      <div>
                        <span className="font-extrabold block">无封顶额</span>
                        <span className="text-[9.5px] text-neutral-400">不论运费多高全免</span>
                      </div>
                      <div className={`w-3 h-3 rounded-full border ${shippingLimit === 'unlimited' ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300'}`} />
                    </div>

                    <div
                      onClick={() => setShippingLimit('limit')}
                      className={`p-3 border rounded-lg cursor-pointer flex justify-between items-center ${
                        shippingLimit === 'limit' ? 'border-neutral-900 bg-white ring-1 ring-neutral-900' : 'border-neutral-200 bg-white'
                      }`}
                    >
                      <div>
                        <span className="font-extrabold block">运费减免上限</span>
                        <span className="text-[9.5px] text-neutral-400">例如最高封底免 €20.00</span>
                      </div>
                      <div className={`w-3 h-3 rounded-full border ${shippingLimit === 'limit' ? 'bg-neutral-900 border-neutral-900' : 'border-neutral-300'}`} />
                    </div>
                  </div>

                  {shippingLimit === 'limit' && (
                    <div className="flex items-center space-x-2 pt-2 animate-fadeIn">
                      <span className="text-neutral-500 font-bold">最高免减</span>
                      <div className="relative w-28">
                        <span className="absolute left-2.5 top-2 font-mono font-bold text-neutral-400">€</span>
                        <input
                          type="number"
                          value={shippingLimitAmt}
                          onChange={(e) => setShippingLimitAmt(Math.max(1, Number(e.target.value)))}
                          className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1 pl-5 text-xs font-mono font-bold"
                        />
                      </div>
                      <span className="text-[#666]">超出额度由买家结转</span>
                    </div>
                  )}
                </div>
              )}

              {/* BUY X GET Y DETAILED SETUP */}
              {type === 'buy_x_get_y' && (
                <div className="space-y-4 border-t border-dashed border-neutral-200 pt-4 animate-fadeIn">
                  
                  {/* Buy X block */}
                  <div className="p-3 bg-neutral-100 rounded-lg space-y-3.5 border border-neutral-150">
                    <h4 className="font-extrabold text-neutral-900 tracking-wider flex items-center">
                      <span className="bg-neutral-900 text-white rounded-full w-4.5 h-4.5 text-[8.5px] flex items-center justify-center mr-1.5 font-mono">1</span>
                      客户须购买【X】件条件:
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] text-[#555] font-extrabold uppercase font-mono mb-1">要求购买数量 (Items Qty)</label>
                        <input
                          type="number"
                          min="1"
                          value={buyQty}
                          onChange={(e) => setBuyQty(Math.max(1, Number(e.target.value)))}
                          className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1.5 font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-[#555] font-extrabold uppercase font-mono mb-1">品类范围来源 (Applies To)</label>
                        <select
                          value={buyType}
                          onChange={(e: any) => setBuyType(e.target.value)}
                          className="w-full bg-white border border-neutral-250 rounded px-2 pl-1 py-1.5 font-bold cursor-pointer"
                        >
                          <option value="all">任意全店产品</option>
                          <option value="collections">指定重点合集</option>
                          <option value="products">指定专属核心产品</option>
                        </select>
                      </div>
                    </div>

                    {buyType === 'products' && (
                      <div className="space-y-1.5 animate-fadeIn">
                        <span className="text-[9.5px] font-extrabold text-neutral-500">已挑选合格商品:</span>
                        <div className="flex flex-wrap gap-1.5 text-[10px]">
                          {products.slice(0, 3).map((prod) => {
                            const isChosen = buyIds.includes(prod.id);
                            return (
                              <button
                                type="button"
                                key={prod.id}
                                onClick={() => setBuyIds(prev => isChosen ? prev.filter(p => p !== prod.id) : [...prev, prod.id])}
                                className={`px-2.5 py-1 border rounded-lg transition-all ${
                                  isChosen ? 'bg-neutral-900 border-neutral-900 text-white' : 'bg-white border-neutral-200 text-[#555] hover:border-[#888]'
                                }`}
                              >
                                {isChosen ? '✓ ' : ''}{prod.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {buyType === 'collections' && (
                      <div className="space-y-1 animate-fadeIn">
                        <span className="text-[9.5px] font-extrabold text-neutral-500">挑选适用合集 (支持多选):</span>
                        <div className="flex flex-wrap gap-1">
                          {collectionsList.map((col) => {
                            const isChosen = buyIds.includes(col);
                            return (
                              <button
                                type="button"
                                key={col}
                                onClick={() => setBuyIds(prev => isChosen ? prev.filter(c => c !== col) : [...prev, col])}
                                className={`px-2.5 py-1 border rounded ${
                                  isChosen ? 'bg-neutral-900 border-neutral-900 text-white font-semibold' : 'bg-white border-neutral-200 text-neutral-500'
                                }`}
                              >
                                {col}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Get Y block */}
                  <div className="p-3 bg-neutral-100 rounded-lg space-y-3.5 border border-neutral-150">
                    <h4 className="font-extrabold text-neutral-900 tracking-wider flex items-center">
                      <span className="bg-neutral-900 text-white rounded-full w-4.5 h-4.5 text-[8.5px] flex items-center justify-center mr-1.5 font-mono font-bold">2</span>
                      客户可赠获【Y】件详情:
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] text-[#555] font-extrabold uppercase font-mono mb-1">立赠数量 (Get Quantity)</label>
                        <input
                          type="number"
                          min="1"
                          value={getQty}
                          onChange={(e) => setGetQty(Math.max(1, Number(e.target.value)))}
                          className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1.5 font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-[#555] font-extrabold uppercase font-mono mb-1">赠送商品范畴 (Gift Source)</label>
                        <select
                          value={getType}
                          onChange={(e: any) => setGetType(e.target.value)}
                          className="w-full bg-white border border-neutral-250 rounded px-2 pl-1 py-1.5 font-bold cursor-pointer"
                        >
                          <option value="same">同款产品 (买2件A送1件A)</option>
                          <option value="products">指定特定新品</option>
                          <option value="collections">指定赠品合集</option>
                        </select>
                      </div>
                    </div>

                    {getType === 'products' && (
                      <div className="space-y-1.5 animate-fadeIn">
                        <span className="text-[9.5px] font-extrabold text-[#666]">指定特定新品:</span>
                        <div className="grid grid-cols-2 gap-1.5">
                          {products.slice(4, 8).map((prod) => {
                            const isChosen = getIds.includes(prod.id);
                            return (
                              <button
                                type="button"
                                key={prod.id}
                                onClick={() => setGetIds(prev => isChosen ? prev.filter(p => p !== prod.id) : [...prev, prod.id])}
                                className={`px-2 py-1 text-left border rounded transition-all text-[10px] ${
                                  isChosen ? 'bg-neutral-950 text-white border-neutral-950' : 'bg-white text-neutral-600 border-neutral-200 hover:border-black'
                                }`}
                              >
                                {isChosen ? '✓ ' : ''}{prod.title}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Gift Discount rate */}
                    <div className="border-t border-neutral-200 pt-3 space-y-2">
                      <span className="block text-[9.5px] font-extrabold text-neutral-600 font-mono tracking-wider">赠品折扣政策 (Gift Discount Rate)</span>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'free', label: '免费 (100%折扣)' },
                          { id: 'percentage', label: '百分比折扣' },
                          { id: 'fixed_amount', label: '固定直冲减免' }
                        ].map((g) => (
                          <div
                            key={g.id}
                            onClick={() => setGetGiftTypeDiscount(g.id as any)}
                            className={`p-2 border text-center rounded-lg cursor-pointer transition-all ${
                              getGiftTypeDiscount === g.id ? 'bg-white border-black font-extrabold text-neutral-900 ring-1 ring-black' : 'border-neutral-200 text-neutral-500 bg-white'
                            }`}
                          >
                            {g.label}
                          </div>
                        ))}
                      </div>

                      {getGiftTypeDiscount !== 'free' && (
                        <div className="flex items-center space-x-2 pt-2 animate-fadeIn">
                          <span>赠件打折额:</span>
                          <div className="relative w-28">
                            <input
                              type="number"
                              value={getGiftDiscountVal}
                              onChange={(e) => setGetGiftDiscountVal(Math.max(1, Number(e.target.value)))}
                              className="w-full bg-white border border-neutral-250 rounded px-2 py-1 font-mono font-bold"
                            />
                            <span className="absolute right-2 top-1 text-neutral-400 font-extrabold">%</span>
                          </div>
                          <span className="text-neutral-400 text-[10px]">例: 50% = 赠品打半折</span>
                        </div>
                      )}
                    </div>

                    {/* Limit per order checkbox code block */}
                    <div className="border-t border-neutral-250 pt-2.5 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-extrabold block text-neutral-700">限制单笔结账限领套数</span>
                        <span className="text-[9.5px] text-neutral-400">勾选防止多倍采购无限套利零折</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={limitPerOrder}
                        onChange={(e) => setLimitPerOrder(e.target.checked)}
                        className="w-4 h-4 text-black border-neutral-300 rounded focus:ring-0 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Applicability section for general Percentage and Fixed discounts */}
              {type !== 'buy_x_get_y' && (
                <div className="border-t border-neutral-200 pt-3.5 space-y-3">
                  <span className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">适用范围 (Applicability Scope)</span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'all', label: '全店所有商品' },
                      { id: 'collections', label: '指定分类合集' },
                      { id: 'products', label: '指定专属商品' }
                    ].map((scope) => (
                      <div
                        key={scope.id}
                        onClick={() => { setAppliesTo(scope.id as any); setSelectedCollections([]); setSelectedProducts([]); }}
                        className={`p-2.5 text-center border rounded-lg cursor-pointer transition-all ${
                          appliesTo === scope.id ? 'bg-white border-black font-extrabold text-neutral-900 ring-1 ring-black' : 'border-neutral-200 text-neutral-500 bg-white'
                        }`}
                      >
                        {scope.label}
                      </div>
                    ))}
                  </div>

                  {appliesTo === 'collections' && (
                    <div className="p-3 bg-white border border-neutral-200 rounded-lg space-y-2 animate-fadeIn">
                      <span className="block text-[10px] font-bold text-neutral-600">挑选重点适用品类合集:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {collectionsList.map((col) => {
                          const isSel = selectedCollections.includes(col);
                          return (
                            <button
                              type="button"
                              key={col}
                              onClick={() => {
                                if (isSel) {
                                  setSelectedCollections(prev => prev.filter(c => c !== col));
                                } else {
                                  setSelectedCollections(prev => [...prev, col]);
                                }
                              }}
                              className={`px-3 py-1 border rounded-lg transition-all ${
                                isSel ? 'bg-neutral-900 border-neutral-900 text-white font-semibold' : 'bg-white border-neutral-200 hover:border-black text-neutral-600'
                              }`}
                            >
                              {col} {isSel ? '✕' : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {appliesTo === 'products' && (
                    <div className="p-3 bg-white border border-neutral-200 rounded-lg space-y-2.5 animate-fadeIn">
                      <span className="block text-[10px] font-bold text-[#444]">选择适用的专属单品:</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {products.map((item) => {
                          const isSel = selectedProducts.includes(item.id);
                          return (
                            <div
                              key={item.id}
                              onClick={() => {
                                if (isSel) {
                                  setSelectedProducts(prev => prev.filter(p => p !== item.id));
                                } else {
                                  setSelectedProducts(prev => [...prev, item.id]);
                                }
                              }}
                              className={`p-2 border rounded-lg cursor-pointer flex justify-between items-center transition-all ${
                                isSel ? 'border-neutral-900 bg-neutral-50/50 text-neutral-900' : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 bg-white'
                              }`}
                            >
                              <span className="truncate">{item.title}</span>
                              <span className="font-mono text-[10px] border px-1 rounded ml-2 shrink-0">€{item.price.toFixed(2)}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-between pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setActiveStep(2)}
                className="text-neutral-500 font-semibold hover:text-black hover:bg-neutral-50 px-3 py-1.5 rounded transition-colors"
              >
                &larr; 返回
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer hover:bg-black transition-colors"
              >
                下一步: 配置起用条件 &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: USE REQUIREMENTS AND ELIGIBLE CUSTOMERS */}
        {activeStep === 4 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">【第4步：使用门槛与适用人群】</h3>

            <div className="bg-neutral-50/50 border border-neutral-200 rounded-xl p-4.5 space-y-4">
              
              {/* Threshold section */}
              <div className="space-y-3">
                <span className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">最低购买要求 (Minimum Eligibility Threshold)</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'none', label: '无最低起用要求' },
                    { id: 'price', label: '按最低消费金额' },
                    { id: 'quantity', label: '按最低购买数量' }
                  ].map((req) => (
                    <div
                      key={req.id}
                      onClick={() => setMinRequirements(req.id as any)}
                      className={`p-2.5 text-center border rounded-lg cursor-pointer transition-all ${
                        minRequirements === req.id ? 'bg-white border-black font-extrabold text-neutral-900 ring-1 ring-black' : 'border-neutral-200 text-neutral-500 bg-white'
                      }`}
                    >
                      {req.label}
                    </div>
                  ))}
                </div>

                {minRequirements === 'price' && (
                  <div className="flex items-center space-x-2 pt-2 animate-fadeIn">
                    <span className="font-bold">满减金额要求:</span>
                    <div className="relative w-28">
                      <span className="absolute left-2.5 top-1.5 font-mono text-neutral-400">€</span>
                      <input
                        type="number"
                        value={minPrice}
                        onChange={(e) => setMinPrice(Math.max(1, Number(e.target.value)))}
                        className="w-full bg-white border border-neutral-250 rounded px-2 py-1 pl-4.5 font-mono font-bold text-xs"
                      />
                    </div>
                    <span className="text-neutral-400">起生效起用，结账不满足将报错提示。</span>
                  </div>
                )}

                {minRequirements === 'quantity' && (
                  <div className="flex items-center space-x-2 pt-2 animate-fadeIn">
                    <span className="font-bold">最低购买件数:</span>
                    <input
                      type="number"
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(Math.max(1, Number(e.target.value)))}
                      className="bg-white border border-neutral-250 rounded px-2.5 py-1 w-20 font-mono font-bold text-xs"
                    />
                    <span className="text-neutral-400">件，适用于买多件专享降级打折。</span>
                  </div>
                )}
              </div>

              {/* Customer eligibility */}
              <div className="border-t border-neutral-200 pt-3.5 space-y-3">
                <span className="block text-[10px] font-extrabold text-neutral-600 font-mono tracking-wider">客户资格限制 (Customer Target segment)</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'all', label: '所有店面客户' },
                    { id: 'segment', label: '指定客户细分群' },
                    { id: 'specific', label: '指定特定个别客户' }
                  ].map((cel) => (
                    <div
                      key={cel.id}
                      onClick={() => setEligibility(cel.id as any)}
                      className={`p-2.5 text-center border rounded-lg cursor-pointer transition-all ${
                        eligibility === cel.id ? 'bg-white border-black font-extrabold text-neutral-900 ring-1 ring-black' : 'border-neutral-200 text-neutral-500 bg-white'
                      }`}
                    >
                      {cel.label}
                    </div>
                  ))}
                </div>

                {eligibility === 'segment' && (
                  <div className="p-3 bg-white border border-neutral-200 rounded-lg animate-fadeIn space-y-2">
                    <span className="block text-[10px] font-bold text-neutral-500">挑选关联的客群细分 segment:</span>
                    <select
                      value={eligibleSegment}
                      onChange={(e) => setEligibleSegment(e.target.value)}
                      className="w-full bg-neutral-50 border border-neutral-250 rounded px-3 py-1.5 focus:ring-1 focus:ring-black focus:outline-none cursor-pointer font-bold text-[11px]"
                    >
                      <option value="VIP">VIP大客高价值群 (45人)</option>
                      <option value="Returning">回头客高频采购群 (120人)</option>
                      <option value="Abandoned Checkout">挽回弃购群 (38人)</option>
                      <option value="B2B">B2B签约企业群 (12家)</option>
                    </select>
                    <p className="text-[9px] text-neutral-400 font-mono">ℹ️ 该优惠只有该细分圈子内的注册客户登录后核销才可减扣，防止权益流失。</p>
                  </div>
                )}

                {eligibility === 'specific' && (
                  <div className="p-3 bg-white border border-neutral-200 rounded-lg animate-fadeIn space-y-2">
                    <span className="block text-[10px] font-bold text-neutral-500">寻找及圈定特约专享客 (适合一对一发送):</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {customers.slice(0, 4).map((cust) => {
                        const custName = `${cust.firstName} ${cust.lastName}`;
                        const isChosen = selectedCustomers.includes(cust.email);
                        return (
                          <div
                            key={cust.id}
                            onClick={() => {
                              if (isChosen) {
                                setSelectedCustomers(prev => prev.filter(e => e !== cust.email));
                              } else {
                                setSelectedCustomers(prev => [...prev, cust.email]);
                              }
                            }}
                            className={`p-2 border rounded-lg cursor-pointer flex justify-between items-center transition-all ${
                              isChosen ? 'border-neutral-900 bg-neutral-50/50 text-neutral-900' : 'border-neutral-200 text-neutral-500 hover:border-neutral-400 bg-white'
                            }`}
                          >
                            <div>
                              <p className="font-extrabold text-[10.5px] leading-tight">{custName}</p>
                              <p className="text-[9.5px] text-neutral-450">{cust.email}</p>
                            </div>
                            <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${isChosen ? 'bg-neutral-900 border-neutral-900 text-white' : 'border-neutral-300'}`}>
                              {isChosen && <Check className="w-2.5 h-2.5" />}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="text-neutral-500 font-semibold hover:text-black hover:bg-neutral-50 px-3 py-1.5 rounded transition-colors"
              >
                &larr; 返回
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(5)}
                className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer hover:bg-black transition-colors"
              >
                下一步: 使用次数限制 &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 5: USAGE LIMITS */}
        {activeStep === 5 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">【第5步：核销频次及堆叠授权】</h3>

            <div className="bg-neutral-50/50 border border-neutral-200 rounded-xl p-4.5 space-y-4">
              
              <div className="space-y-3.5">
                {/* Total use limits checkbox */}
                <div className="flex items-start justify-between">
                  <div className="space-y-0.5">
                    <span className="font-extrabold block text-neutral-900">限制该折扣码总计最大使用次数</span>
                    <span className="text-[9.5px] text-neutral-400 leading-normal">适合“前100人先到先得”饥饿营销闪购闪，达标后自动挂起失效。</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={limitTotalUses}
                    onChange={(e) => setLimitTotalUses(e.target.checked)}
                    className="w-4 h-4 text-black border-neutral-300 rounded focus:ring-0 cursor-pointer"
                  />
                </div>

                {limitTotalUses && (
                  <div className="flex items-center space-x-2 pl-3 pb-2 animate-fadeIn">
                    <span className="font-semibold text-neutral-500">最大核销上限:</span>
                    <input
                      type="number"
                      value={totalUsesVal}
                      onChange={(e) => setTotalUsesVal(Math.max(1, Number(e.target.value)))}
                      className="bg-white border border-neutral-250 rounded px-2 py-1 w-24 font-mono font-bold text-xs"
                    />
                    <span className="text-neutral-400">次，核销完成自动变成挂起已过期状态。</span>
                  </div>
                )}

                {/* Once per customer */}
                <div className="flex items-start justify-between border-t border-neutral-200 pt-3">
                  <div className="space-y-0.5">
                    <span className="font-extrabold block text-neutral-900">限制每位消费者仅准核销一次</span>
                    <span className="text-[9.5px] text-neutral-400 leading-normal">识别系统注册邮箱 / 用户ID，强制一人一次，严密防止同一客群重复薅。</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={limitPerCustomer}
                    onChange={(e) => setLimitPerCustomer(e.target.checked)}
                    className="w-4 h-4 text-black border-neutral-300 rounded focus:ring-0 cursor-pointer"
                  />
                </div>

                {/* Combinability with other discounts */}
                <div className="flex items-start justify-between border-t border-neutral-200 pt-3">
                  <div className="space-y-0.5">
                    <span className="font-extrabold block text-neutral-900">支持与其他自动折扣/折扣码叠加使用</span>
                    <span className="text-[9.5px] text-neutral-400 leading-normal">勾选后代表该口令卡券可以多维套利，配合全场打折活动（非排他性折扣）。</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={combinable}
                    onChange={(e) => setCombinable(e.target.checked)}
                    className="w-4 h-4 text-black border-neutral-300 rounded focus:ring-0 cursor-pointer"
                  />
                </div>
              </div>

            </div>

            <div className="flex justify-between pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setActiveStep(4)}
                className="text-neutral-500 font-semibold hover:text-black hover:bg-neutral-50 px-3 py-1.5 rounded transition-colors"
              >
                &larr; 返回
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(6)}
                className="bg-neutral-900 text-white font-bold px-4 py-2 rounded-lg text-[10px] uppercase font-mono tracking-wider cursor-pointer hover:bg-black transition-colors"
              >
                下一步: 生效周期 &rarr;
              </button>
            </div>
          </div>
        )}

        {/* STEP 6: DATES AND COUNTDOWNS */}
        {activeStep === 6 && (
          <div className="space-y-4 py-1 animate-fadeIn">
            <h3 className="font-bold text-neutral-900 text-[11px] uppercase tracking-wider font-mono text-neutral-400">【第6步：生效有效期与截止时钟】</h3>

            <div className="bg-neutral-50/50 border border-neutral-200 rounded-xl p-4.5 space-y-4">
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#555] font-mono uppercase">开始生效日期</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white border border-neutral-250 roundedpx-2.5 py-1.5 px-3 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold text-[#555] font-mono uppercase">开始精准时钟</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1.5 px-3 font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-neutral-200 pt-3 space-y-3">
                <div className="flex justify-between items-center">
                  <div className="space-y-0.5">
                    <span className="font-extrabold block text-neutral-900">设置结束失效日期 (Set End Expiration)</span>
                    <span className="text-[9.5px] text-neutral-400">不勾选则优惠卡长期有效，不设时限。</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasEndDate}
                    onChange={(e) => setHasEndDate(e.target.checked)}
                    className="w-4 h-4 text-black border-neutral-300 rounded focus:ring-0 cursor-pointer"
                  />
                </div>

                {hasEndDate && (
                  <div className="grid grid-cols-2 gap-3 pt-1.5 animate-fadeIn">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-[#555] font-mono uppercase">结束失效日期</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1.5 px-3 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-extrabold text-[#555] font-mono uppercase">截止精准时钟</label>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-full bg-white border border-neutral-250 rounded px-2.5 py-1.5 px-3 font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {hasEndDate && (
                <div className="p-3 bg-neutral-900 text-white rounded-xl flex items-center justify-between border border-black shadow-inner">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm">⏰</span>
                    <div>
                      <span className="text-[10px] text-neutral-400 font-medium">截止优惠倒计时:</span>
                      <strong className="block text-xs font-mono font-bold text-white tracking-wide mt-0.5">{countdownText}</strong>
                    </div>
                  </div>
                  <span className="text-[9px] bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded font-mono border border-neutral-700 font-bold">SHOP_TIMEZONE_ROME</span>
                </div>
              )}
            </div>

            <div className="flex justify-between pt-3 border-t border-neutral-100">
              <button
                type="button"
                onClick={() => setActiveStep(5)}
                className="text-neutral-500 font-semibold hover:text-black hover:bg-neutral-50 px-3 py-1.5 rounded transition-colors"
              >
                &larr; 返回
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="bg-neutral-900 text-white font-extrabold px-6 py-2 rounded-lg text-[10.5px] uppercase font-mono tracking-widest shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer hover:bg-black"
              >
                💾 保存折扣政策 (Save Discount)
              </button>
            </div>
          </div>
        )}

      </div>

      {/* RIGHT COMPILER PANEL: LIVE TACTICAL CARD (4 columns sticky) */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Visual Live Coupon Card */}
        <div className="bg-white border border-neutral-250 rounded-xl p-4.5 shadow-xs space-y-3 pb-6 sticky top-4 select-none">
          <div className="flex justify-between items-center border-b border-neutral-100 pb-2.5">
            <h4 className="font-bold text-[10.5px] font-mono uppercase tracking-widest text-neutral-400">实时折扣券预览</h4>
            <span className="text-[9px] font-mono text-neutral-400">LIVE_MOCKUP_PREVIEW</span>
          </div>

          {/* Core Ticket */}
          <div className="relative border border-neutral-200 rounded-xl overflow-hidden shadow-xs hover:shadow-sm transition-all bg-neutral-50">
            {/* Soft inner dash lines */}
            <div className="p-4 border-b border-dashed border-neutral-300 space-y-3 bg-white relative">
              {/* Fake Ticket punch holes */}
              <div className="absolute -left-2 -bottom-2 w-4 h-4 rounded-full bg-neutral-50 border-r border-neutral-200 z-10" />
              <div className="absolute -right-2 -bottom-2 w-4 h-4 rounded-full bg-neutral-50 border-l border-neutral-200 z-10" />

              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[8px] uppercase tracking-wider font-mono px-1.5 py-0.5 border border-black/10 rounded font-bold text-neutral-500">
                    {method === 'code' ? 'COUPON_CODE' : 'AUTOMATIC_PROMO'}
                  </span>
                  <p className="font-mono font-extrabold text-[15px] text-neutral-950 mt-1 uppercase tracking-wider">
                    {code.trim() || 'SUMMER20'}
                  </p>
                </div>
                <span className="px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-white font-mono text-[9px] font-bold uppercase rounded-md">
                  {type === 'percentage' && `${value}% OFF`}
                  {type === 'fixed_amount' && `€${value}`}
                  {type === 'free_shipping' && '€0 SHIP'}
                  {type === 'buy_x_get_y' && `Buy ${buyQty} G ${getQty}`}
                </span>
              </div>

              <div>
                <strong className="block text-[11px] font-bold text-neutral-900">
                  {type === 'percentage' && `全场商品优惠扣抵 ${value}% off`}
                  {type === 'fixed_amount' && `订单全量直减减免 €${value.toFixed(2)} 现金`}
                  {type === 'free_shipping' && (shippingLimit === 'unlimited' ? '全店全品种全免配送运杂费' : `最高免去 €${shippingLimitAmt.toFixed(2)} 基础配送费`)}
                  {type === 'buy_x_get_y' && `搭售大仓大促：买 ${buyQty} 件送 ${getQty} 件商品`}
                </strong>
                <p className="text-[9px] text-neutral-400 mt-0.5 leading-relaxed">
                  适用范围: {type === 'buy_x_get_y' ? (buyType === 'all' ? '全店任意商品' : buyType === 'collections' ? '指定分类合集商品' : '指定核心单品') : (appliesTo === 'all' ? '全店所有商品 (All Products)' : appliesTo === 'collections' ? `指定合集 (${selectedCollections.join(', ') || '尚未圈定配置'})` : `指定专属数款单品`)}
                </p>
              </div>
            </div>

            <div className="p-4 bg-neutral-50/70 text-[9.5px] space-y-1.5 relative">
              <div className="flex justify-between">
                <span className="text-neutral-400 font-medium">🛒 最低消费起用门槛:</span>
                <span className="font-mono text-neutral-700 font-bold">
                  {minRequirements === 'none' && '无任何限制限制'}
                  {minRequirements === 'price' && `€${minPrice.toFixed(2)}`}
                  {minRequirements === 'quantity' && `${minQuantity} 件`}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-neutral-400 font-medium">👥 适用客群靶向范围:</span>
                <span className="text-neutral-700 font-bold">
                  {eligibility === 'all' && '全店消费者通用'}
                  {eligibility === 'segment' && `${eligibleSegment} 客群细分`}
                  {eligibility === 'specific' && `特约一对一个人专享 (${selectedCustomers.length}人)`}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-neutral-400 font-medium">📌 核销频次限制:</span>
                <span className="text-neutral-700 font-bold">
                  {limitTotalUses ? `发放总额限领 ${totalUsesVal} 次` : '无限发放量'}
                  {limitPerCustomer ? ' / 每人限1次' : ' / 无限次'}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-neutral-400 font-medium">📅 有效期范围:</span>
                <span className="font-mono text-neutral-700">
                  {startDate} &mdash; {hasEndDate ? endDate : '不设时限一直存续'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-150 rounded-xl p-3.5 space-y-1.5 leading-relaxed text-[10px]">
            <h5 className="font-bold text-neutral-900 border-b border-neutral-200 pb-1 flex items-center">
              <span className="text-neutral-400 mr-1.5">&bull;</span>
              实时验证引擎提示 (Status Audit):
            </h5>
            <p className="text-neutral-500">
              当前折算规则完全复合 Zod 架构与 EventBus 消息总线同步要求。在您点击【保存】后，系统将即时广播事件通知至库存系统对齐、并在后台同步将扣值写入您的 Service 代理。
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
