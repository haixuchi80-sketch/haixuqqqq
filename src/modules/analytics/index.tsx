import React, { useState, useEffect } from 'react';
import { useShopStore } from '../../stores/shopStore';
import { useShopifyQlStore } from '../../stores/shopifyqlStore';
import OverviewTab from './OverviewTab';
import ReportsTab from './ReportsTab';
import LiveViewTab from './LiveViewTab';
import { 
  TrendingUp, 
  BarChart, 
  Activity, 
  RefreshCw, 
  HelpCircle,
  Database
} from 'lucide-react';

type SubTab = 'overview' | 'reports' | 'live';

export default function AnalyticsView() {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('overview');
  const { settings } = useShopStore();
  const { hydrateReports, runActiveQuery } = useShopifyQlStore();
  
  const currencySymbol = settings?.currencySymbol || '€';

  // Hydrate custom mock reports and run initial query once on load
  useEffect(() => {
    hydrateReports();
    runActiveQuery();
  }, [hydrateReports, runActiveQuery]);

  const tabItems = [
    { id: 'overview' as SubTab, label: '数据概览', icon: TrendingUp },
    { id: 'reports' as SubTab, label: '系统报表', icon: BarChart },
    { id: 'live' as SubTab, label: '实时访客', icon: Activity },
  ];

  const handleRefresh = () => {
    runActiveQuery();
    alert('📊 核心分析数据库指标已于本地存储同步重新精算映射完成！');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/40 relative">
      
      {/* Header section representing premium Swiss Shopify styles */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10 px-4 sm:px-6 py-4 flex flex-col gap-3 min-h-[70px]">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="p-1 px-2.5 bg-slate-900 rounded text-amber-300 text-xs font-bold leading-normal font-mono select-none">
              📊 数据分析
            </div>
            <span className="text-sm font-semibold text-slate-800">商业智能决策看板</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleRefresh}
              className="p-1.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded flex items-center gap-1.5 cursor-pointer font-semibold text-[11px]"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>同步最新账期</span>
            </button>
            <div className="text-[10px] text-slate-400 font-mono hidden sm:flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span>数据安全通道已连接</span>
            </div>
          </div>
        </div>

        {/* Submenus tabs row */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-100/10 pb-0.5 -mb-4 scrollbar-none" id="analytics-subtabs-row">
          {tabItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeSubTab === item.id;
            return (
              <button
                key={item.id}
                id={`analytics-subtab-${item.id}`}
                onClick={() => setActiveSubTab(item.id)}
                className={`flex items-center gap-1.5 text-xs px-3.5 py-2.5 font-medium transition-all border-b-2 shrink-0 select-none cursor-pointer ${
                  isActive 
                    ? 'border-slate-900 text-slate-900 bg-slate-50/50' 
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200'
                }`}
              >
                <IconComponent className={`w-3.5 h-3.5 ${isActive ? 'text-slate-900' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary content area */}
      <div className="flex-1 p-4 sm:p-6 overflow-y-auto" id="analytics-tab-content-container">
        {activeSubTab === 'overview' && <OverviewTab currency={currencySymbol} />}
        {activeSubTab === 'reports' && <ReportsTab currency={currencySymbol} />}
        {activeSubTab === 'live' && <LiveViewTab currency={currencySymbol} />}
      </div>
    </div>
  );
}
