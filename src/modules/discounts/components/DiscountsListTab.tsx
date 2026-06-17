import React, { useState, useMemo } from 'react';
import { useDiscountStore } from '../../../stores/discountStore';
import { usePanelStore } from '../../../stores/panelStore';
import { useShopStore } from '../../../stores/shopStore';
import { Search, ChevronDown, CheckCircle, Flame, Filter, Trash2, Power, AlertTriangle, PlayCircle } from 'lucide-react';
import { Discount } from '../../../types';
import { Badge } from '../../../components/ui/Badge';

export default function DiscountsListTab({ onAddClick }: { onAddClick: () => void }) {
  const { discounts, updateDiscount, deleteDiscount } = useDiscountStore();
  const { togglePreview } = usePanelStore();
  const { settings } = useShopStore();

  const currencySymbol = settings.currencySymbol || '€';

  // Filters & Tabs state
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'scheduled' | 'expired'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [methodFilter, setMethodFilter] = useState<string>('all');

  // Checkboxes for bulk actions
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Filter calculations
  const filteredDiscounts = useMemo(() => {
    return discounts.filter((d) => {
      // 1. Tab match
      if (activeTab !== 'all' && d.status !== activeTab) {
        return false;
      }

      // 2. Type match
      if (typeFilter !== 'all' && d.type !== typeFilter) {
        return false;
      }

      // 3. Method match
      if (methodFilter !== 'all' && d.method !== methodFilter) {
        return false;
      }

      // 4. Search query match
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        return (
          d.code.toLowerCase().includes(query) ||
          d.valueText.toLowerCase().includes(query) ||
          (d.minRequirement || '').toLowerCase().includes(query)
        );
      }

      return true;
    });
  }, [discounts, activeTab, typeFilter, methodFilter, searchQuery]);

  // Checkbox interactions
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(filteredDiscounts.map((d) => d.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id]);
    } else {
      setSelectedIds((prev) => prev.filter((item) => item !== id));
    }
  };

  // Bulk actions
  const handleBulkDeactivate = () => {
    selectedIds.forEach((id) => {
      updateDiscount(id, { status: 'expired' });
    });
    setSelectedIds([]);
  };

  const handleBulkActivate = () => {
    selectedIds.forEach((id) => {
      updateDiscount(id, { status: 'active' });
    });
    setSelectedIds([]);
  };

  const handleBulkDelete = () => {
    selectedIds.forEach((id) => {
      deleteDiscount(id);
    });
    setSelectedIds([]);
  };

  return (
    <div className="space-y-4 text-xs animate-fadeIn">
      
      {/* KPI Info strip & Action header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-neutral-100 pb-3">
        <div>
          <h3 className="font-extrabold text-[12.5px] text-neutral-800 tracking-tight flex items-center">
            🏷️ 折扣码 & 自动折扣矩阵
          </h3>
          <p className="text-[10px] text-neutral-400 mt-0.5">
            配置全店通核销卡首单直降或者买X送Y赠品活动。
          </p>
        </div>
        <button
          onClick={onAddClick}
          className="bg-neutral-900 hover:bg-black text-white hover:shadow-xs px-3.5 py-2 rounded-lg font-bold flex items-center space-x-1 sm:self-center transition-all cursor-pointer shadow-xs text-[10.5px] uppercase tracking-wide font-mono"
        >
          <span>+ 创建新折扣</span>
        </button>
      </div>

      {/* Tabs navigation */}
      <div className="flex border-b border-neutral-200">
        {[
          { id: 'all', label: '全部折扣' },
          { id: 'active', label: '✅ 有效状态' },
          { id: 'scheduled', label: '⚡ 已计划发版' },
          { id: 'expired', label: '❌ 已过期/停用' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id as any); setSelectedIds([]); }}
            className={`px-4 py-2 border-b-2 font-bold font-sans text-[11px] transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'border-neutral-900 text-neutral-900 font-extrabold'
                : 'border-transparent text-neutral-400 hover:text-neutral-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Inputs & Combos Bar */}
      <div className="bg-white border border-neutral-200 rounded-xl p-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="absolute left-3 top-2 text-neutral-400">&🔍</span>
          <input
            type="text"
            placeholder="搜索折扣口令（例 SUMMER20 7折）..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-neutral-50 border border-neutral-200 rounded-lg py-1.5 px-3 pl-8 text-xs focus:outline-none focus:ring-1 focus:ring-black placeholder-neutral-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Type dropdown */}
          <div className="flex items-center space-x-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 cursor-pointer">
            <span className="text-neutral-400 font-semibold text-[10px]">类型:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-transparent text-[10px] font-bold focus:outline-none cursor-pointer"
            >
              <option value="all">任意类型</option>
              <option value="percentage">百分比折扣</option>
              <option value="fixed_amount">固定金额折扣</option>
              <option value="free_shipping">免运费折扣</option>
              <option value="buy_x_get_y">买X送Y (BOGO)</option>
            </select>
          </div>

          {/* Mode way dropdown */}
          <div className="flex items-center space-x-1 bg-neutral-50 border border-neutral-200 rounded-lg px-2.5 py-1.5 cursor-pointer">
            <span className="text-neutral-400 font-semibold text-[10px]">方式:</span>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="bg-transparent text-[10px] font-bold focus:outline-none cursor-pointer"
            >
              <option value="all">任意折扣方式</option>
              <option value="code">🏷️ 手动折扣码</option>
              <option value="automatic">⚡ 自动无感立减</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bulk Select sticky Floating panel */}
      {selectedIds.length > 0 && (
        <div className="bg-neutral-900 text-white rounded-xl p-3 flex items-center justify-between shadow-lg animate-slideUp border border-black">
          <div className="flex items-center space-x-2 font-mono">
            <span className="bg-neutral-800 text-neutral-300 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold">
              {selectedIds.length}
            </span>
            <span>项策略已在批量选择缓冲区</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <button
              onClick={handleBulkActivate}
              className="bg-neutral-800 hover:bg-neutral-700 font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 text-[10px]"
            >
              <CheckCircle className="w-3 h-3 text-emerald-400" />
              <span>启用</span>
            </button>
            <button
              onClick={handleBulkDeactivate}
              className="bg-neutral-800 hover:bg-neutral-700 font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 text-[10px]"
            >
              <Power className="w-3 h-3 text-amber-400" />
              <span>挂起停用</span>
            </button>
            <button
              onClick={handleBulkDelete}
              className="bg-[#3a1315] hover:bg-[#5c1c20] text-red-200 font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 text-[10px]"
            >
              <Trash2 className="w-3 h-3" />
              <span>删除记录</span>
            </button>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
        {filteredDiscounts.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <span className="text-3xl">🗳️</span>
            <p className="text-xs font-mono text-neutral-400 uppercase">没有检索到匹配折扣方案 (GRID_EMPTY_STATE)</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[11px] layout-fixed">
              <thead>
                <tr className="bg-neutral-50/60 border-b border-neutral-250 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredDiscounts.length && filteredDiscounts.length > 0}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="w-3.5 h-3.5 text-black border-neutral-300 rounded cursor-pointer"
                    />
                  </th>
                  <th className="p-3">折扣口令名称</th>
                  <th className="p-3">折扣计算方式</th>
                  <th className="p-3">应用途径</th>
                  <th className="p-3">核销总使用计数</th>
                  <th className="p-3 text-right">起效状态</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 font-sans">
                {filteredDiscounts.map((record) => {
                  const isChecked = selectedIds.includes(record.id);
                  let badgeVar: 'success' | 'neutral' | 'warning' = 'neutral';
                  if (record.status === 'active') badgeVar = 'success';
                  else if (record.status === 'scheduled') badgeVar = 'warning';

                  return (
                    <tr
                      key={record.id}
                      className={`hover:bg-neutral-50/70 transition-colors ${isChecked ? 'bg-neutral-50/40' : ''}`}
                    >
                      <td className="p-3 text-center align-middle" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => handleSelectOne(record.id, e.target.checked)}
                          className="w-3.5 h-3.5 text-black border-neutral-300 rounded cursor-pointer"
                        />
                      </td>
                      <td
                        className="p-3 font-semibold text-neutral-900 cursor-pointer align-middle"
                        onClick={() => togglePreview('discount', record.id)}
                      >
                        <div className="flex items-center space-x-2">
                          <span className="font-mono bg-neutral-100 text-neutral-900 px-1.5 py-0.5 border border-neutral-250 rounded font-bold uppercase text-[10px]">
                            {record.code}
                          </span>
                          <span className="text-neutral-400 font-normal truncate max-w-[120px]">{record.minRequirement}</span>
                        </div>
                      </td>
                      <td className="p-3 text-neutral-700 align-middle">
                        {record.valueText}
                      </td>
                      <td className="p-3 align-middle font-medium">
                        {record.method === 'automatic' ? (
                          <span className="text-amber-700 font-bold bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded text-[10px]">⚡ 自动应用</span>
                        ) : (
                          <span className="text-neutral-600 bg-neutral-100 border border-neutral-250 px-1.5 py-0.5 rounded text-[10px]">🏷️ 折扣码</span>
                        )}
                      </td>
                      <td className="p-3 font-mono font-bold text-neutral-800 align-middle">
                        {record.method === 'automatic' ? (
                          <span className="text-neutral-400 text-[10px]">&mdash; / &infin; (自动)</span>
                        ) : (
                          `${record.usageCount} / ${record.usageLimit || '∞'} 次`
                        )}
                      </td>
                      <td className="p-3 text-right align-middle">
                        <Badge variant={badgeVar}>{record.status.toUpperCase()}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Row column description block bottom */}
      <div className="bg-neutral-50/50 border border-neutral-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 leading-normal">
        <div>
          <h4 className="font-extrabold text-[#555] mb-1">📐 折扣抵扣类型计算说明:</h4>
          <p className="text-[10px] text-neutral-450">百分比/现金直减扣/免配送杂运费，可自由精准定义品类适用半径，控制投产比高价值核减。</p>
        </div>
        <div>
          <h4 className="font-extrabold text-[#555] mb-1">📦 应用发放途径 (Method):</h4>
          <p className="text-[10px] text-neutral-450 font-sans"><strong>手动折扣码</strong>需消费者在结账页面输入，有利于社媒定点引流转化。<strong>自动应用</strong>无感卡券，结按门槛自动核消。</p>
        </div>
        <div>
          <h4 className="font-extrabold text-[#555] mb-1">⏳ 生命周期及叠加 (Stacking):</h4>
          <p className="text-[10px] text-neutral-450">每个卡券在 Step 6 可精准按欧洲/罗马时区倒计时失效，支持配置叠加选项，有效拦截重复套利薅羊毛。</p>
        </div>
      </div>

    </div>
  );
}
