import { create } from 'zustand';
import { Market, B2BWholesaleConfig, ProductTranslation } from '../types';

interface MarketState {
  markets: Market[];
  b2bConfig: B2BWholesaleConfig;
  translations: ProductTranslation[];
  addMarket: (market: Omit<Market, 'id'>) => void;
  updateMarket: (id: string, updated: Partial<Market>) => void;
  deleteMarket: (id: string) => void;
  updateB2BConfig: (updated: Partial<B2BWholesaleConfig>) => void;
  updateTranslation: (translation: ProductTranslation) => void;
  resetToDefault: () => void;
}

const INITIAL_MARKETS: Market[] = [
  {
    id: 'm-it',
    name: '意大利（主要市场）',
    type: 'primary',
    icon: '🇮🇹',
    countries: ['italy'],
    currency: 'EUR',
    currencySymbol: '€',
    languages: ['it'],
    primaryLanguage: 'it',
    domains: { type: 'subdirectory', value: 'mystore.com' },
    pricingStrategy: {
      mode: 'exchange_rate',
      exchangeRate: 1.0,
      adjustmentType: 'increase',
      adjustmentValue: 0,
      adjustmentMode: 'percentage',
      roundRule: 'none',
      taxIncluded: true
    },
    catalog: { type: 'all' },
    taxAndDuty: { rates: { 'IT': 22.0 }, collectDutyAtCheckout: false, dutyMode: 'DAP' },
    shipping: {
      ruleId: 'standard',
      rules: [{ name: 'Nazionale standard', cost: 0, duration: '2-3 giorni', freeOver: 0 }]
    },
    salesThisMonth: 9800,
    ordersThisMonth: 98,
    status: 'active'
  },
  {
    id: 'm-eu',
    name: '欧盟其他国家',
    type: 'international',
    icon: '🌍',
    countries: ['france', 'germany', 'spain', 'netherlands', 'belgium'],
    currency: 'EUR',
    currencySymbol: '€',
    languages: ['fr', 'de', 'es', 'nl'],
    primaryLanguage: 'fr',
    domains: { type: 'subdirectory', value: 'mystore.com' },
    pricingStrategy: {
      mode: 'exchange_rate',
      exchangeRate: 1.0,
      adjustmentType: 'increase',
      adjustmentValue: 0,
      adjustmentMode: 'percentage',
      roundRule: 'none',
      taxIncluded: true
    },
    catalog: { type: 'all' },
    taxAndDuty: { rates: { 'EU': 20.0 }, collectDutyAtCheckout: false, dutyMode: 'DAP' },
    shipping: {
      ruleId: 'eu_shipping',
      rules: [{ name: 'Spedition Standard', cost: 12, duration: '4-7 business days', freeOver: 150 }]
    },
    salesThisMonth: 2100,
    ordersThisMonth: 24,
    status: 'active'
  },
  {
    id: 'm-us',
    name: '美国市场',
    type: 'international',
    icon: '🇺🇸',
    countries: ['united_states'],
    currency: 'USD',
    currencySymbol: '$',
    languages: ['en'],
    primaryLanguage: 'en',
    domains: { type: 'subdirectory', value: 'mystore.com/en-us' },
    pricingStrategy: {
      mode: 'exchange_rate',
      exchangeRate: 1.08,
      adjustmentType: 'increase',
      adjustmentValue: 5,
      adjustmentMode: 'percentage',
      roundRule: '.99',
      taxIncluded: false
    },
    catalog: { type: 'all' },
    taxAndDuty: { rates: { 'CA': 7.25, 'NY': 8.875, 'TX': 6.25 }, collectDutyAtCheckout: true, dutyMode: 'DDP' },
    shipping: {
      ruleId: 'us_shipping',
      rules: [
        { name: 'Standard Delivery', cost: 15, duration: '7-14 business days' },
        { name: 'Express Courier', cost: 35, duration: '3-5 business days', freeOver: 100 }
      ]
    },
    salesThisMonth: 450,
    ordersThisMonth: 6,
    status: 'active'
  },
  {
    id: 'm-cn',
    name: '中国市场',
    type: 'international',
    icon: '🇨🇳',
    countries: ['china'],
    currency: 'CNY',
    currencySymbol: '¥',
    languages: ['zh'],
    primaryLanguage: 'zh',
    domains: { type: 'subdirectory', value: 'mystore.com/zh' },
    pricingStrategy: {
      mode: 'exchange_rate',
      exchangeRate: 7.82,
      adjustmentType: 'increase',
      adjustmentValue: 10,
      adjustmentMode: 'percentage',
      roundRule: '.00',
      taxIncluded: true
    },
    catalog: { type: 'all' },
    taxAndDuty: { rates: { 'CN': 13.0 }, collectDutyAtCheckout: true, dutyMode: 'DDP' },
    shipping: {
      ruleId: 'cn_shipping',
      rules: [{ name: '顺丰特快', cost: 50, duration: '2-4 business days', freeOver: 800 }]
    },
    salesThisMonth: 0,
    ordersThisMonth: 0,
    status: 'paused'
  },
  {
    id: 'm-b2b',
    name: '批发 B2B 市场',
    type: 'b2b',
    icon: '🏢',
    countries: ['italy', 'france', 'germany', 'united_states'],
    currency: 'EUR',
    currencySymbol: '€',
    languages: ['it', 'en'],
    primaryLanguage: 'en',
    domains: { type: 'subdirectory', value: 'mystore.com/b2b' },
    pricingStrategy: {
      mode: 'manual_adjustment',
      exchangeRate: 1.0,
      adjustmentType: 'decrease',
      adjustmentValue: 30,
      adjustmentMode: 'percentage',
      roundRule: 'none',
      taxIncluded: false
    },
    catalog: { type: 'specific' },
    taxAndDuty: { rates: {}, collectDutyAtCheckout: false, dutyMode: 'DAP' },
    shipping: {
      ruleId: 'b2b_shipping',
      rules: [{ name: 'Wholesale Cargo Delivery', cost: 50, duration: '3-7 days', freeOver: 1000 }]
    },
    salesThisMonth: 550,
    ordersThisMonth: 5,
    status: 'active'
  }
];

const DEFAULT_B2B_CONFIG: B2BWholesaleConfig = {
  accessControl: 'invited',
  catalogName: 'B2B 专供顶级名店批发价目表',
  discountPercentage: 30,
  paymentTerm: 'Net 30',
  minOrderValue: 500,
  minOrderQty: 10,
  taxExempt: true
};

const DEFAULT_TRANSLATIONS: ProductTranslation[] = [
  {
    productId: 'prod-suit',
    locale: 'en',
    title: 'Milano Bespoke Cashmere Wool Suit',
    description: 'Masterfully draped double-breasted jacket with premium Neapolitan shoulders and fluid silhouette.',
    seoTitle: 'Milano Double-Breasted Cashmere Suit | Atelier Store',
    seoDescription: 'Hand-tailored Italian suit crafted in wool cashmere flannel. True Milanese luxury.',
    urlAlias: 'milano-bespoke-cashmere-suit'
  },
  {
    productId: 'prod-dress',
    locale: 'en',
    title: 'Sardinia Linen Sun Dress',
    description: 'Ethereal organic mid-length sun dress made of premium breathable Sardinian linen.',
    seoTitle: 'Sardinia Linen Sun Dress | Italian Vacation Chic',
    seoDescription: 'Breathable and pure relaxed linen sun dress designed in Italy. Fits true to size.',
    urlAlias: 'sardinia-linen-sun-dress'
  },
  {
    productId: 'prod-loafers',
    locale: 'en',
    title: 'Firenze Calfskin Suede Loafers',
    description: 'Slipper-soft unlined hand-stitched loafers made with ultra-premium Tuscan suede.',
    seoTitle: 'Firenze Calfskin Suede Loafers - Atelier Shoes',
    seoDescription: 'Shop our luxury Italian suede loafers, featuring flexible construction and glove-like fit.',
    urlAlias: 'firenze-calfskin-suede-loafers'
  },
  {
    productId: 'prod-loafers',
    locale: 'zh',
    title: '佛罗伦萨小牛皮翻毛皮皮鞋 Loft',
    description: '未加内衬的触手般柔软手工缝制翻毛皮皮鞋，配有托斯卡纳精选绒面隔层。',
    seoTitle: '佛罗伦萨翻毛皮乐福鞋 | Atelier 顶级手工鞋履',
    seoDescription: '佛罗伦萨工坊打造顶级小牛皮翻毛皮乐福鞋，极其贴脚。',
    urlAlias: 'firenze-calfskin-suede-loafers-zh'
  }
];

const getStoredMarkets = (): Market[] => {
  const saved = localStorage.getItem('shopify_markets');
  return saved ? JSON.parse(saved) : INITIAL_MARKETS;
};

const getStoredB2BConfig = (): B2BWholesaleConfig => {
  const saved = localStorage.getItem('shopify_b2b_config');
  return saved ? JSON.parse(saved) : DEFAULT_B2B_CONFIG;
};

const getStoredTranslations = (): ProductTranslation[] => {
  const saved = localStorage.getItem('shopify_market_translations');
  return saved ? JSON.parse(saved) : DEFAULT_TRANSLATIONS;
};

export const useMarketStore = create<MarketState>((set, get) => ({
  markets: getStoredMarkets(),
  b2bConfig: getStoredB2BConfig(),
  translations: getStoredTranslations(),

  addMarket: (marketData) => {
    const newMarket: Market = {
      ...marketData,
      id: `m-${Date.now()}`
    };
    const freshMarkets = [...get().markets, newMarket];
    set({ markets: freshMarkets });
    localStorage.setItem('shopify_markets', JSON.stringify(freshMarkets));
  },

  updateMarket: (id, updated) => {
    const freshMarkets = get().markets.map((m) =>
      m.id === id ? { ...m, ...updated } : m
    );
    set({ markets: freshMarkets });
    localStorage.setItem('shopify_markets', JSON.stringify(freshMarkets));
  },

  deleteMarket: (id) => {
    const freshMarkets = get().markets.filter((m) => m.id !== id);
    set({ markets: freshMarkets });
    localStorage.setItem('shopify_markets', JSON.stringify(freshMarkets));
  },

  updateB2BConfig: (updated) => {
    const freshConfig = { ...get().b2bConfig, ...updated };
    set({ b2bConfig: freshConfig });
    localStorage.setItem('shopify_b2b_config', JSON.stringify(freshConfig));
  },

  updateTranslation: (translation) => {
    const existing = get().translations;
    const isPresent = existing.some(
      (t) => t.productId === translation.productId && t.locale === translation.locale
    );

    let fresh: ProductTranslation[];
    if (isPresent) {
      fresh = existing.map((t) =>
        t.productId === translation.productId && t.locale === translation.locale
          ? translation
          : t
      );
    } else {
      fresh = [...existing, translation];
    }
    set({ translations: fresh });
    localStorage.setItem('shopify_market_translations', JSON.stringify(fresh));
  },

  resetToDefault: () => {
    set({
      markets: INITIAL_MARKETS,
      b2bConfig: DEFAULT_B2B_CONFIG,
      translations: DEFAULT_TRANSLATIONS
    });
    localStorage.setItem('shopify_markets', JSON.stringify(INITIAL_MARKETS));
    localStorage.setItem('shopify_b2b_config', JSON.stringify(DEFAULT_B2B_CONFIG));
    localStorage.setItem('shopify_market_translations', JSON.stringify(DEFAULT_TRANSLATIONS));
  }
}));
