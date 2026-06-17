/**
 * Ultimate Modular Discounts Module - Level 10 Schema & Event Driven Marketing
 * Implements highly polished sub-tabs, a custom multi-step creation wizard,
 * preset playbook triggers, and visual analytics dashboards.
 */

import React, { useState } from 'react';
import { useDiscountStore } from '../../stores/discountStore';
import { usePanelStore } from '../../stores/panelStore';
import { useShopStore } from '../../stores/shopStore';
import { Discount } from '../../types';
import { DiscountEvents, NotificationEvents, eventBus } from '../../events';
import { Tag, BarChart2, Lightbulb } from 'lucide-react';
import { DiscountService } from '../../services/discount.service';

// Modularized cell components
import DiscountsListTab from './components/DiscountsListTab';
import DiscountsAnalyticsTab from './components/DiscountsAnalyticsTab';
import DiscountsStrategyTab from './components/DiscountsStrategyTab';
import DiscountForm from './components/DiscountForm';

export default function DiscountsView() {
  const { discounts, addDiscount } = useDiscountStore();
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'analytics' | 'playbooks'>('list');
  const [isCreating, setIsCreating] = useState(false);
  const [presetData, setPresetData] = useState<any>(null);

  const handleCreateSubmit = async (freshDiscount: Discount) => {
    // 1. Commit and sync with Service Proxy
    addDiscount(freshDiscount);
    try {
      await DiscountService.saveDiscounts([freshDiscount, ...discounts]);
    } catch (e) {
      console.warn('Could not sync discounts to remote proxy:', e);
    }

    // 2. Transmit decoupled events to EventBus
    eventBus.emit(DiscountEvents.CREATED, freshDiscount);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `🏷️ 新增券码 [${freshDiscount.code}] - 规格: ${freshDiscount.valueText}`
    });

    setIsCreating(false);
    setPresetData(null);
  };

  const handleApplyPreset = (preset: any) => {
    setPresetData(preset);
    setIsCreating(true);
  };

  // If in interactive multi-step configuration wizard
  if (isCreating) {
    return (
      <DiscountForm 
        onBack={() => { setIsCreating(false); setPresetData(null); }}
        onSubmit={handleCreateSubmit}
        initialData={presetData || undefined}
      />
    );
  }

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Upper sub-tabs navigator */}
      <div className="flex bg-neutral-100 border border-neutral-200 p-1 rounded-xl self-start w-fit select-none">
        <button
          onClick={() => setActiveSubTab('list')}
          className={`px-3.5 py-1.5 rounded-lg text-[10px] uppercase font-mono tracking-wider font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer ${
            activeSubTab === 'list' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>优惠券列表</span>
        </button>

        <button
          onClick={() => setActiveSubTab('analytics')}
          className={`px-3.5 py-1.5 rounded-lg text-[10px] uppercase font-mono tracking-wider font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer ${
            activeSubTab === 'analytics' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <BarChart2 className="w-3.5 h-3.5" />
          <span>数据效益报告</span>
        </button>

        <button
          onClick={() => setActiveSubTab('playbooks')}
          className={`px-3.5 py-1.5 rounded-lg text-[10px] uppercase font-mono tracking-wider font-extrabold flex items-center space-x-1.5 transition-all cursor-pointer ${
            activeSubTab === 'playbooks' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-black'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>智能营销推荐</span>
        </button>
      </div>

      {/* Render selected cell tab logically */}
      {activeSubTab === 'list' && (
        <DiscountsListTab onAddClick={() => setIsCreating(true)} />
      )}

      {activeSubTab === 'analytics' && (
        <DiscountsAnalyticsTab />
      )}

      {activeSubTab === 'playbooks' && (
        <DiscountsStrategyTab onApplyPreset={handleApplyPreset} />
      )}
    </div>
  );
}
