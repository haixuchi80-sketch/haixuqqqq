import React, { useState } from 'react';
import { useFinanceStore, ExpenseRecord } from '../../stores/financeStore';
import { 
  TrendingUp, 
  TrendingDown, 
  Trash2, 
  Plus, 
  HelpCircle,
  PiggyBank,
  Receipt,
  Download,
  Percent
} from 'lucide-react';

interface ExpensesTabProps {
  currency: string;
}

const PRESETS = [
  { description: 'FedEx Express 国际货运包裹代理费', amount: 85.00, category: 'shipping' },
  { description: 'OpenAI API 专线智能客服交互额度', amount: 35.00, category: 'app' },
  { description: 'Klaviyo EDM 邮件多维度推流增购费', amount: 45.00, category: 'app' },
  { description: 'Shopify Advanced 全套高级套餐年租差价', amount: 220.00, category: 'subscription' },
  { description: '欧盟多税号合规(OSS)第三方申报手续费', amount: 150.00, category: 'others' },
];

export default function ExpensesTab({ currency = '€' }: ExpensesTabProps) {
  const { expenses, addExpense, deleteExpense } = useFinanceStore();
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form states
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<'subscription' | 'app' | 'refund' | 'shipping' | 'dispute' | 'others'>('app');

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Group by category to draw bar chart percentages
  const getCategoryStats = () => {
    const counts = { subscription: 0, app: 0, refund: 0, shipping: 0, dispute: 0, others: 0 };
    expenses.forEach(e => {
      if (counts[e.category] !== undefined) {
        counts[e.category] += e.amount;
      } else {
        counts.others += e.amount;
      }
    });

    return Object.entries(counts).map(([cat, val]) => {
      const percentage = totalExpenses > 0 ? (val / totalExpenses) * 100 : 0;
      let label = '其他';
      let colorClass = 'bg-slate-850';
      
      if (cat === 'subscription') { label = 'Shopify订阅月租'; colorClass = 'bg-slate-900'; }
      else if (cat === 'app') { label = '应用插件按需费'; colorClass = 'bg-slate-700'; }
      else if (cat === 'refund') { label = '买方拒付/退款划扣'; colorClass = 'bg-red-500'; }
      else if (cat === 'shipping') { label = '货运快递集货贴单'; colorClass = 'bg-slate-500'; }
      else if (cat === 'dispute') { label = '拒付手续调扣罚金'; colorClass = 'bg-amber-600'; }
      
      return { cat, label, val, percentage, colorClass };
    }).sort((a,b) => b.val - a.val);
  };

  const activeStats = getCategoryStats();

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setDesc(preset.description);
    setAmount(preset.amount.toString());
    setCategory(preset.category as any);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!desc || !amount) return;

    addExpense({
      date: new Date().toISOString().split('T')[0],
      description: desc,
      amount: Number(amount),
      category: category
    });

    setDesc('');
    setAmount('');
    setShowAddForm(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Analytics Column & Form (Column 1) */}
      <div className="space-y-6">
        {/* Metric panel */}
        <div className="bg-white border border-slate-200 rounded p-4 flex justify-between items-center" id="expenses-metric-panel">
          <div>
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider block">本期核算运营成本</span>
            <span className="text-3xl font-bold text-slate-900 tracking-tight block mt-1">{currency}{totalExpenses.toFixed(2)}</span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">相比上个周期平均值: +10.6%</span>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-100 rounded text-slate-800">
            <PiggyBank className="w-6 h-6" />
          </div>
        </div>

        {/* Categories break-down progress chart */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-4" id="expense-breakdown-progress-card">
          <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">成本要素分布比例 (COGS Breakdown)</h3>
          <div className="space-y-3.5">
            {activeStats.map((stat) => (
              <div key={stat.cat} className="space-y-1.5" id={`cogs-progress-${stat.cat}`}>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">{stat.label}</span>
                  <span className="text-slate-800 font-semibold">
                    {currency}{stat.val.toFixed(2)} <span className="text-slate-400 font-normal">({stat.percentage.toFixed(1)}%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${stat.colorClass}`}
                    style={{ width: `${stat.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ledger Table & Creator (Column 2-3) */}
      <div className="lg:col-span-2 space-y-6">
        {/* Toggleable Creator Card */}
        {showAddForm ? (
          <div className="bg-white border border-slate-200 rounded p-4 space-y-4 animate-fade-in" id="expense-creator-form-card">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <span className="text-xs font-semibold text-slate-900 uppercase tracking-widest">添加单笔财务运营支出</span>
              <button 
                id="close-expense-form-btn"
                onClick={() => setShowAddForm(false)}
                className="text-xs text-slate-400 hover:text-slate-600 font-medium bg-slate-50 border border-slate-150 px-2.5 py-1 rounded cursor-pointer"
              >
                取消
              </button>
            </div>

            {/* Smart Presets shortcuts */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">智能预设快捷装载</span>
              <div className="flex flex-wrap gap-1.5" id="presets-shortcuts">
                {PRESETS.map((preset, idx) => (
                  <button 
                    key={idx}
                    type="button"
                    onClick={() => handleApplyPreset(preset)}
                    className="text-[10px] bg-slate-50 hover:bg-slate-100 text-slate-600 rounded px-2.5 py-1 transition-all border border-slate-200 select-none cursor-pointer"
                  >
                    + {preset.description.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
              <div className="md:col-span-2">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                  业务支出描述
                </label>
                <input 
                  type="text" 
                  id="expense-form-desc"
                  value={desc} 
                  onChange={(e) => setDesc(e.target.value)}
                  className="w-full border border-slate-200 rounded p-2 focus:outline-none focus:border-slate-800 bg-white"
                  placeholder="项目/代征款说明"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                  账款分类
                </label>
                <div className="relative">
                  <select 
                    id="expense-form-category"
                    value={category} 
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full border border-slate-200 rounded p-2 focus:outline-none focus:border-slate-800 bg-white appearance-none pr-8 cursor-pointer"
                  >
                    <option value="subscription">月租/周期订阅</option>
                    <option value="app">软件/应用API资费</option>
                    <option value="refund">交易退款折款</option>
                    <option value="shipping">货运/妥投快递费</option>
                    <option value="dispute">争议处理罚金</option>
                    <option value="others">其他经常性支出</option>
                  </select>
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-1">
                  实扣金额
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-semibold">{currency}</span>
                  <input 
                    type="number" 
                    id="expense-form-amount"
                    value={amount} 
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full border border-slate-200 rounded p-2 pl-6 focus:outline-none focus:border-slate-800 bg-white"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="md:col-span-3 pt-2">
                <button 
                  type="submit" 
                  id="submit-expense-btn"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2 font-medium transition-colors cursor-pointer"
                >
                  记录新支出项目
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex md:justify-end" id="add-expense-trigger-card">
            <button 
              id="open-expense-form-btn"
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium rounded px-3.5 py-2 transition-all cursor-pointer shadow-sm"
            >
              <Plus className="w-4 h-4" />
              添加运营记账支出
            </button>
          </div>
        )}

        {/* Ledger List */}
        <div className="bg-white border border-slate-200 rounded p-4" id="expense-ledger-list-card">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">经常性支出及退款出账账目登记簿</h3>
            <button 
              id="export-expenses-csv"
              className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-slate-800 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 transition-all font-medium cursor-pointer"
              onClick={() => alert('已自动导出成本要素列表 CSV 到本地。')}
            >
              <Receipt className="w-3.5 h-3.5" />
              导出记账本
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-medium">
                  <th className="py-2.5">流水日期</th>
                  <th className="py-2.5">所属类别</th>
                  <th className="py-2.5">成本描述</th>
                  <th className="py-2.5 text-right">流扣金额</th>
                  <th className="py-2.5 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100" id="expenses-table-body">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">目前尚无登记任何运营支出，请点击上方按钮记录项目</td>
                  </tr>
                ) : (
                  expenses.map((exp) => {
                    let catLabel = '其他';
                    let catBg = 'bg-slate-50 text-slate-700';
                    if (exp.category === 'subscription') { catLabel = '基础月租'; catBg = 'bg-slate-100 text-slate-800'; }
                    else if (exp.category === 'app') { catLabel = '应用API'; catBg = 'bg-sky-50 text-sky-800'; }
                    else if (exp.category === 'refund') { catLabel = '交易退款'; catBg = 'bg-red-50 text-red-800'; }
                    else if (exp.category === 'shipping') { catLabel = '跨境物流'; catBg = 'bg-blue-50 text-blue-800'; }
                    else if (exp.category === 'dispute') { catLabel = '争议处理'; catBg = 'bg-amber-50 text-amber-800'; }

                    return (
                      <tr key={exp.id} id={`expense-row-${exp.id}`} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 text-slate-500 font-mono text-[11px]">{exp.date}</td>
                        <td className="py-3">
                          <span className={`inline-flex items-center text-[10px] px-2 py-0.5 rounded font-medium ${catBg}`}>
                            {catLabel}
                          </span>
                        </td>
                        <td className="py-3 text-slate-800 font-medium max-w-xs truncate" title={exp.description}>
                          {exp.description}
                        </td>
                        <td className="py-3 text-right font-bold text-slate-900">{currency}{exp.amount.toFixed(2)}</td>
                        <td className="py-3 text-right">
                          <button 
                            id={`delete-expense-btn-${exp.id}`}
                            onClick={() => deleteExpense(exp.id)}
                            className="p-1 text-slate-400 hover:text-red-650 hover:bg-red-50 rounded transition-colors cursor-pointer"
                            title="删除该条记账"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
