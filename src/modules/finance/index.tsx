import React, { useState } from 'react';
import { useShopStore } from '../../stores/shopStore';
import OverviewTab from './OverviewTab';
import PaymentsTab from './PaymentsTab';
import ExpensesTab from './ExpensesTab';
import CapitalTab from './CapitalTab';
import BillingTab from './BillingTab';
import { 
  TrendingUp, 
  DollarSign, 
  Layers, 
  ArrowUpRight, 
  ArrowDownLeft, 
  PiggyBank 
} from 'lucide-react';

type SubTab = 'overview' | 'payments' | 'expenses' | 'capital' | 'billing';

export default function FinanceView() {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('overview');
  const { settings } = useShopStore();
  const currencySymbol = settings?.currencySymbol || '€';

  const tabItems = [
    { id: 'overview' as SubTab, label: '财务概览', icon: TrendingUp },
    { id: 'payments' as SubTab, label: '付款明细', icon: DollarSign },
    { id: 'expenses' as SubTab, label: '后勤支出', icon: Layers },
    { id: 'capital' as SubTab, label: '商铺资金', icon: ArrowUpRight },
    { id: 'billing' as SubTab, label: '资费账单', icon: ArrowDownLeft },
  ];

  const handleNavigate = (tabId: string) => {
    setActiveSubTab(tabId as SubTab);
  };

  const renderActiveTabContent = () => {
    switch (activeSubTab) {
      case 'overview':
        return <OverviewTab onNavigateTab={handleNavigate} currency={currencySymbol} />;
      case 'payments':
        return <PaymentsTab currency={currencySymbol} />;
      case 'expenses':
        return <ExpensesTab currency={currencySymbol} />;
      case 'capital':
        return <CapitalTab currency={currencySymbol} />;
      case 'billing':
        return <BillingTab currency={currencySymbol} />;
      default:
        return <OverviewTab onNavigateTab={handleNavigate} currency={currencySymbol} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/40 relative">
      {/* Header section with inline sub menus representing premium Swiss Shopify styles */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 sm:px-6 py-4 flex flex-col gap-3 min-h-[70px]">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-1 px-2.5 bg-slate-100 rounded text-slate-800 text-xs font-bold leading-normal font-mono select-none">
              € 财务清算
            </div>
            <span className="text-sm font-semibold text-slate-800">对账决策控制中枢</span>
          </div>
          <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            <span>财务对账加密系统已激活</span>
          </div>
        </div>

        {/* Modular Shopify Submenus tabs row */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100/10 pb-0.5 -mb-4 scrollbar-none" id="finance-subtabs-row">
          {tabItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                id={`finance-subtab-${item.id}`}
                onClick={() => setActiveSubTab(item.id)}
                className={`flex items-center gap-1.5 text-xs px-3.5 py-2.5 font-medium transition-all border-b-2 shrink-0 select-none cursor-pointer ${
                  isActive 
                    ? 'border-slate-900 text-slate-900 bg-slate-50/50' 
                    : 'border-transparent text-slate-505 hover:text-slate-800 hover:border-slate-200'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary content area styled as clean white card layouts conforming to the UI rules */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto" id="finance-tab-content-container">
        {renderActiveTabContent()}
      </div>
    </div>
  );
}
