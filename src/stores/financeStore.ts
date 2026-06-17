import { create } from 'zustand';

export interface PayoutSettings {
  period: '2days' | 'weekly' | 'monthly';
  bankName: string;
  iban: string;
  minAmount: number;
  emailNotification: boolean;
  email: string;
}

export interface PayoutRecord {
  id: string;
  date: string;
  amount: number;
  status: 'pending' | 'cleared';
  bankAccount: string;
  ordersCount: number;
  details: {
    orderRevenue: number;
    shippingRevenue: number;
    refundDeduction: number;
    feeDeduction: number;
    chargebackDeduction: number;
    actualSettled: number;
    orderIds: string[];
  };
}

export interface ExpenseRecord {
  id: string;
  date: string;
  description: string;
  amount: number;
  category: 'subscription' | 'app' | 'refund' | 'shipping' | 'dispute' | 'others';
}

export interface CapitalLoan {
  id: string;
  borrowed: number;
  payback: number;
  collected: number;
  repaymentRate: number; // 10 means 10%
  date: string;
  history: Array<{ date: string; amount: number; description: string }>;
}

export interface CapitalOffer {
  id: string;
  amount: number;
  payback: number;
  rate: number;
}

export interface BillingInvoice {
  id: string;
  date: string;
  description: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
}

export interface BillingState {
  currentPlan: 'trial' | 'Basic' | 'Shopify' | 'Advanced' | 'Plus';
  trialDaysLeft: number;
  billingPeriod: 'monthly' | 'yearly';
  paymentCard: {
    brand: string;
    last4: string;
    expiry: string;
  };
  invoiceHistory: BillingInvoice[];
}

interface FinanceState {
  payoutSettings: PayoutSettings;
  payoutHistory: PayoutRecord[];
  expenses: ExpenseRecord[];
  capital: {
    activeLoan: CapitalLoan | null;
    offers: CapitalOffer[];
  };
  billing: BillingState;
  
  // Actions
  updatePayoutSettings: (settings: Partial<PayoutSettings>) => void;
  addExpense: (expense: Omit<ExpenseRecord, 'id'>) => void;
  deleteExpense: (id: string) => void;
  applyForCapital: (offerId: string) => void;
  makeCapitalRepayment: (amount: number, description: string) => void;
  selectPlan: (plan: 'Basic' | 'Shopify' | 'Advanced' | 'Plus', period: 'monthly' | 'yearly') => void;
  updateCard: (card: { brand: string; last4: string; expiry: string }) => void;
  addInvoice: (invoice: BillingInvoice) => void;
}

const getStoredFinanceData = (key: string, defaultValue: any) => {
  const saved = localStorage.getItem(`shopify_mock_finance_${key}`);
  return saved ? JSON.parse(saved) : defaultValue;
};

const saveStoredFinanceData = (key: string, value: any) => {
  localStorage.setItem(`shopify_mock_finance_${key}`, JSON.stringify(value));
};

const INITIAL_PAYOUT_SETTINGS: PayoutSettings = {
  period: '2days',
  bankName: '意大利联合信贷银行',
  iban: 'IT60 X054 2811 1010 0000 0123 456',
  minAmount: 25.00,
  emailNotification: true,
  email: 'owner@mystore.com',
};

const INITIAL_PAYOUTS: PayoutRecord[] = [
  {
    id: 'PAY-005',
    date: '2026-06-17',
    amount: 3200.00,
    status: 'pending',
    bankAccount: '**** 3456',
    ordersCount: 28,
    details: {
      orderRevenue: 3410.00,
      shippingRevenue: 98.00,
      refundDeduction: 120.00,
      feeDeduction: 32.00,
      chargebackDeduction: 156.00,
      actualSettled: 3200.00,
      orderIds: ['#1001', '#1002', '#1003', '#1004', '#1005'],
    }
  },
  {
    id: 'PAY-004',
    date: '2026-06-15',
    amount: 2800.00,
    status: 'cleared',
    bankAccount: '**** 3456',
    ordersCount: 32,
    details: {
      orderRevenue: 3120.00,
      shippingRevenue: 85.00,
      refundDeduction: 280.00,
      feeDeduction: 31.20,
      chargebackDeduction: 93.80,
      actualSettled: 2800.00,
      orderIds: ['#0988', '#0989', '#0990', '#0991'],
    }
  },
  {
    id: 'PAY-003',
    date: '2026-06-12',
    amount: 1950.00,
    status: 'cleared',
    bankAccount: '**** 3456',
    ordersCount: 19,
    details: {
      orderRevenue: 2010.00,
      shippingRevenue: 60.00,
      refundDeduction: 50.00,
      feeDeduction: 20.10,
      chargebackDeduction: 49.90,
      actualSettled: 1950.00,
      orderIds: ['#0970', '#0971', '#0972'],
    }
  },
  {
    id: 'PAY-002',
    date: '2026-06-09',
    amount: 3100.00,
    status: 'cleared',
    bankAccount: '**** 3456',
    ordersCount: 35,
    details: {
      orderRevenue: 3250.00,
      shippingRevenue: 110.00,
      refundDeduction: 150.00,
      feeDeduction: 32.50,
      chargebackDeduction: 77.50,
      actualSettled: 3100.00,
      orderIds: ['#0950', '#0951', '#0952'],
    }
  },
  {
    id: 'PAY-001',
    date: '2026-06-06',
    amount: 2400.00,
    status: 'cleared',
    bankAccount: '**** 3456',
    ordersCount: 22,
    details: {
      orderRevenue: 2540.00,
      shippingRevenue: 70.00,
      refundDeduction: 110.00,
      feeDeduction: 25.40,
      chargebackDeduction: 74.65,
      actualSettled: 2400.00,
      orderIds: ['#0930', '#0931', '#0932'],
    }
  }
];

const INITIAL_EXPENSES: ExpenseRecord[] = [
  { id: 'EXP-101', date: '2026-06-17', description: 'Shopify Basic 月付常规方案费', amount: 29.00, category: 'subscription' },
  { id: 'EXP-102', date: '2026-06-17', description: 'Shopify Email 扩充配额应用费', amount: 20.00, category: 'app' },
  { id: 'EXP-103', date: '2026-06-17', description: 'Klaviyo 高级营销追单系统授权费', amount: 45.00, category: 'app' },
  { id: 'EXP-104', date: '2026-06-16', description: '订单退款 #1006 顾客拒退款受理', amount: 65.00, category: 'refund' },
  { id: 'EXP-105', date: '2026-06-15', description: '订单退款 #0994 质量瑕疵退回款', amount: 48.80, category: 'refund' },
  { id: 'EXP-106', date: '2026-06-14', description: 'DHL Express 跨国妥投打印标签费', amount: 12.50, category: 'shipping' },
  { id: 'EXP-107', date: '2026-06-13', description: '异常欺诈争议单 #0801 发卡行扣争议金', amount: 48.00, category: 'dispute' },
  { id: 'EXP-108', date: '2026-06-12', description: '售后退款 #0832 溢价换新返还补差', amount: 120.00, category: 'refund' },
  { id: 'EXP-109', date: '2026-06-08', description: 'FedEx 跨境包裹集单理货标签', amount: 73.00, category: 'shipping' },
  { id: 'EXP-110', date: '2026-06-02', description: '网店客服机器人 OpenAI GPT API额度代理', amount: 35.00, category: 'app' },
];

const CAPITAL_OFFERS: CapitalOffer[] = [
  { id: 'CO-01', amount: 5000, payback: 5750, rate: 15 },
  { id: 'CO-02', amount: 10000, payback: 11500, rate: 15 },
  { id: 'CO-03', amount: 20000, payback: 23000, rate: 15 },
];

const INITIAL_INVOICES: BillingInvoice[] = [
  { id: 'INV-103', date: '2026-06-17', description: 'Shopify Basic 订阅月费 + 额外应用使用费', amount: 94.00, status: 'paid' },
  { id: 'INV-102', date: '2026-05-17', description: 'Shopify Basic 订阅月费 + Klaviyo 基础包', amount: 74.00, status: 'paid' },
  { id: 'INV-101', date: '2026-04-17', description: 'Shopify 首次基础注册方案月费', amount: 29.00, status: 'paid' },
];

const INITIAL_BILLING_STATE: BillingState = {
  currentPlan: 'trial',
  trialDaysLeft: 3,
  billingPeriod: 'monthly',
  paymentCard: {
    brand: 'Visa',
    last4: '4242',
    expiry: '12/28',
  },
  invoiceHistory: INITIAL_INVOICES,
};

export const useFinanceStore = create<FinanceState>((set, get) => ({
  payoutSettings: getStoredFinanceData('payoutSettings', INITIAL_PAYOUT_SETTINGS),
  payoutHistory: getStoredFinanceData('payoutHistory', INITIAL_PAYOUTS),
  expenses: getStoredFinanceData('expenses', INITIAL_EXPENSES),
  capital: {
    activeLoan: getStoredFinanceData('activeLoan', null),
    offers: CAPITAL_OFFERS,
  },
  billing: getStoredFinanceData('billing', INITIAL_BILLING_STATE),

  updatePayoutSettings: (newSettings) => {
    const updated = { ...get().payoutSettings, ...newSettings };
    set({ payoutSettings: updated });
    saveStoredFinanceData('payoutSettings', updated);
  },

  addExpense: (expense) => {
    const newRecord: ExpenseRecord = {
      ...expense,
      id: `EXP-${Date.now().toString().slice(-4)}`
    };
    const updated = [newRecord, ...get().expenses];
    set({ expenses: updated });
    saveStoredFinanceData('expenses', updated);
  },

  deleteExpense: (id) => {
    const updated = get().expenses.filter(e => e.id !== id);
    set({ expenses: updated });
    saveStoredFinanceData('expenses', updated);
  },

  applyForCapital: (offerId) => {
    const offer = get().capital.offers.find(o => o.id === offerId);
    if (!offer) return;
    
    const newLoan: CapitalLoan = {
      id: `LOAN-${Date.now().toString().slice(-4)}`,
      borrowed: offer.amount,
      payback: offer.payback,
      collected: 0,
      repaymentRate: 10,
      date: new Date().toISOString().split('T')[0],
      history: []
    };
    
    const updatedCapital = {
      activeLoan: newLoan,
      offers: get().capital.offers,
    };
    
    set({ capital: updatedCapital });
    saveStoredFinanceData('activeLoan', newLoan);
  },

  makeCapitalRepayment: (amount, description) => {
    const loan = get().capital.activeLoan;
    if (!loan) return;

    const collected = Math.min(loan.payback, loan.collected + amount);
    const historyItem = {
      date: new Date().toISOString().split('T')[0],
      amount,
      description
    };

    const updatedLoan: CapitalLoan | null = collected >= loan.payback ? null : {
      ...loan,
      collected,
      history: [historyItem, ...loan.history]
    };

    const updatedCapital = {
      activeLoan: updatedLoan,
      offers: get().capital.offers,
    };

    set({ capital: updatedCapital });
    saveStoredFinanceData('activeLoan', updatedLoan);
  },

  selectPlan: (plan, period) => {
    const planPrice = plan === 'Basic' ? 29 : plan === 'Shopify' ? 79 : plan === 'Advanced' ? 299 : 2300;
    const finalPrice = period === 'yearly' ? Math.round(planPrice * 0.75) : planPrice;
    
    const newInvoice: BillingInvoice = {
      id: `INV-${Date.now().toString().slice(-3)}`,
      date: new Date().toISOString().split('T')[0],
      description: `Shopify ${plan} ${period === 'yearly' ? '续付年费计划' : '例行标准月费'}`,
      amount: period === 'yearly' ? finalPrice * 12 : finalPrice,
      status: 'paid',
    };

    const updatedBilling: BillingState = {
      ...get().billing,
      currentPlan: plan,
      billingPeriod: period,
      trialDaysLeft: 0,
      invoiceHistory: [newInvoice, ...get().billing.invoiceHistory]
    };

    set({ billing: updatedBilling });
    saveStoredFinanceData('billing', updatedBilling);
  },

  updateCard: (newCard) => {
    const updatedBilling = {
      ...get().billing,
      paymentCard: newCard,
    };
    set({ billing: updatedBilling });
    saveStoredFinanceData('billing', updatedBilling);
  },

  addInvoice: (invoice) => {
    const updatedBilling = {
      ...get().billing,
      invoiceHistory: [invoice, ...get().billing.invoiceHistory]
    };
    set({ billing: updatedBilling });
    saveStoredFinanceData('billing', updatedBilling);
  }
}));
