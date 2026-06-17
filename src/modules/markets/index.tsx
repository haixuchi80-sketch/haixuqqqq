import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useMarketStore } from '../../stores/marketStore';
import Overview from './Overview';
import MarketDetail from './MarketDetail';
import TranslationManager from './TranslationManager';
import B2BConfigPanel from './B2BConfigPanel';
import CheckoutSimulator from './CheckoutSimulator';
import AnalyticsDashboard from './AnalyticsDashboard';
import FaqSection from './FaqSection';
import { Globe, BarChart2, Briefcase, Languages, Smartphone, HelpCircle, RefreshCw } from 'lucide-react';

export default function MarketsView() {
  const [activeTab, setActiveTab] = useState<'overview' | 'analytics' | 'b2b' | 'translations' | 'simulator' | 'faq'>('overview');
  const [selectedMarketId, setSelectedMarketId] = useState<string | null>(null);
  const { resetToDefault } = useMarketStore();

  const handleReset = () => {
    if (window.confirm('是否重置国际市场的所有自定义加价、结算币种和多语种翻译设置？')) {
      resetToDefault();
      setSelectedMarketId(null);
      setActiveTab('overview');
    }
  };

  const tabs = [
    { id: 'overview', label: '市场概览', icon: Globe },
    { id: 'analytics', label: '多端指标', icon: BarChart2 },
    { id: 'b2b', label: 'B2B 批发政策', icon: Briefcase },
    { id: 'translations', label: '各语翻译', icon: Languages },
    { id: 'simulator', label: '全币结账模拟', icon: Smartphone },
    { id: 'faq', label: '贸易问答', icon: HelpCircle },
  ] as const;

  return (
    <div className="flex flex-col h-full min-h-screen bg-neutral-50/40 p-4 shrink-0" id="markets-root-container">
      
      {/* Outer Banner header section and tabs row selector */}
      <div className="bg-white border border-neutral-100 rounded-xl p-6 shadow-xs mb-6 space-y-4">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-neutral-900" />
              <h1 className="text-lg font-bold text-neutral-900 leading-tight">Markets (国际市场 & B2B 批发中心)</h1>
            </div>
            <p className="text-xs text-neutral-450 mt-1 max-w-xl">
              构建世界级跨境多域经营系统。管控离岸定价微调乘数、主语言自适应、海关 DDP 完税、独立二级子目录部署及大宗分销商批发账户的安全授权。
            </p>
          </div>

          <button
            onClick={handleReset}
            className="text-[10px] uppercase font-mono font-bold text-neutral-450 border border-neutral-150 p-1.5 px-3 rounded hover:bg-neutral-50 hover:text-neutral-800 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            重置默认市场
          </button>
        </div>

        {/* Tab row */}
        {!selectedMarketId && (
          <div className="flex border-b border-neutral-100 overflow-x-auto gap-1" id="markets-master-navigation-tabs">
            {tabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`text-xs p-2.5 px-4 font-medium transition-all border-b-2 flex items-center gap-1.5 select-none cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-neutral-900 text-neutral-900 font-bold'
                      : 'border-transparent text-neutral-450 hover:text-neutral-700'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Tab Render Body */}
      <div className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedMarketId ? `detail-${selectedMarketId}` : `tab-${activeTab}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="h-full"
          >
            {/* If a market is currently being managed/edited, we render that sub view */}
            {selectedMarketId ? (
              <MarketDetail
                marketId={selectedMarketId}
                onBack={() => setSelectedMarketId(null)}
              />
            ) : (
              <>
                {activeTab === 'overview' && (
                  <Overview onManageMarket={(id) => setSelectedMarketId(id)} />
                )}
                {activeTab === 'analytics' && (
                  <AnalyticsDashboard />
                )}
                {activeTab === 'b2b' && (
                  <B2BConfigPanel />
                )}
                {activeTab === 'translations' && (
                  <TranslationManager />
                )}
                {activeTab === 'simulator' && (
                  <CheckoutSimulator />
                )}
                {activeTab === 'faq' && (
                  <FaqSection />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

    </div>
  );
}
