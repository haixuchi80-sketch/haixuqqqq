import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Layers, 
  ChevronRight, 
  Download, 
  Calendar,
  AlertCircle
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface OverviewTabProps {
  onNavigateTab: (tab: string) => void;
  currency: string;
}

const REVENUE_DATA = [
  { date: '06-01', revenue: 420, orders: 4 },
  { date: '06-03', revenue: 580, orders: 5 },
  { date: '06-05', revenue: 490, orders: 3 },
  { date: '06-07', revenue: 720, orders: 6 },
  { date: '06-09', revenue: 950, orders: 8 },
  { date: '06-11', revenue: 640, orders: 5 },
  { date: '06-13', revenue: 1120, orders: 10 },
  { date: '06-15', revenue: 890, orders: 7 },
  { date: '06-17', revenue: 1250, orders: 9 },
];

export default function OverviewTab({ onNavigateTab, currency = '€' }: OverviewTabProps) {
  const [selectedRange, setSelectedRange] = useState<string>('month');
  const [copiedReport, setCopiedReport] = useState(false);

  const handleExport = () => {
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top action bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-xl font-medium text-slate-900 tracking-tight">财务概览</h2>
          <p className="text-sm text-slate-500">监控店铺本期对账流、税费自动提取与欧盟综合财务状况</p>
        </div>
        
        <div className="flex items-center gap-2 self-stretch sm:self-auto">
          <div className="relative">
            <select 
              value={selectedRange} 
              onChange={(e) => setSelectedRange(e.target.value)}
              className="text-xs bg-white border border-slate-200 rounded px-2.5 py-1.5 focus:outline-none focus:border-slate-450 text-slate-700 cursor-pointer appearance-none pr-8"
              id="time-range-select"
            >
              <option value="month">本月迄今 (June 2026)</option>
              <option value="quarter">今季度 (Q2 2026)</option>
              <option value="year">今年度</option>
            </select>
            <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>

          <button 
            id="export-report-btn"
            onClick={handleExport}
            className="flex items-center gap-1.5 text-xs bg-slate-900 hover:bg-slate-800 text-white rounded px-3 py-1.5 transition-colors font-medium cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {copiedReport ? '已发出导出请求' : '导出财务报告'}
          </button>
        </div>
      </div>

      {copiedReport && (
        <div className="bg-emerald-50 border border-emerald-100 rounded p-3 text-xs text-emerald-800 flex items-center gap-2 animate-fade-in" id="export-success-message">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
          <span>系统正在后台打包生成本月 (June 2026) 财务 CSV 报表与标准 PDF 报告，下载链接将在一分钟内发送至您的关联邮箱。</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="kpi-cards-grid">
        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="overview-card-gross">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-500 font-medium">已清算净收入 (Liquated Net)</span>
            <div className="flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-[10px] px-1.5 py-0.5 rounded font-medium">
              <TrendingUp className="w-3 h-3" />
              <span>18%</span>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight">{currency}12,450.00</span>
            <p className="text-[10px] text-slate-400 mt-1">对比上月同期: 增加 {currency}1,890.00</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="overview-card-pending">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-500 font-medium">待结算金额 (Pending Payout)</span>
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse mt-1" />
          </div>
          <div className="mt-4">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight">{currency}3,200.00</span>
            <p className="text-[10px] text-slate-400 mt-1">预计2个工作日内滚存汇至关联结算直达账户</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="overview-card-settled">
          <div className="flex justify-between items-start">
            <span className="text-xs text-slate-500 font-medium">已到账金额 (Settled Payouts)</span>
            <div className="flex items-center gap-0.5 bg-slate-50 text-slate-500 text-[10px] px-1.5 py-0.5 rounded font-medium">
              <span>共 5 笔大额</span>
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl font-semibold text-slate-900 tracking-tight">{currency}9,250.00</span>
            <p className="text-[10px] text-slate-400 mt-1">由首选 Shopify Payments 结算完毕</p>
          </div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="bg-white border border-slate-200 rounded p-4" id="revenue-trend-chart-card">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">趋势图 — 收入与日成交走势</h3>
            <p className="text-[11px] text-slate-500">2026-06-01 至 2026-06-17 的实时销售滚回对账曲线</p>
          </div>
          <div className="flex items-center gap-3 text-[10px]">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-slate-900 rounded-full" />
              <span className="text-slate-500 font-medium">销售额 ({currency})</span>
            </div>
          </div>
        </div>

        <div className="h-64 filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={REVENUE_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1e293b" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#1e293b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10 }}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '4px', borderColor: '#e2e8f0', fontSize: '11px' }}
                formatter={(value) => [`${currency}${value}`, '对账销售额']}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#0f172a" 
                strokeWidth={1.5}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Double Column Breakdown and Quick Entries */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settlement Income Reconciliation Details (Column 1-2) */}
        <div className="bg-white border border-slate-200 rounded p-4 lg:col-span-2 flex flex-col justify-between" id="reconciliation-breakdown-card">
          <div>
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest mb-4">收入流及款项调账构成明细</h3>
            <div className="divide-y divide-slate-100 text-xs">
              <div className="flex justify-between py-3">
                <span className="text-slate-500">产品销售总额 (Gross Product Sales)</span>
                <span className="font-medium text-slate-800">{currency}13,200.00</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">附加运费收入 (Shipping Collected)</span>
                <span className="font-medium text-slate-800">+{currency}480.00</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">欧盟代收税费/增值税额 (VAT/Tax Collected)</span>
                <span className="font-medium text-slate-800">+{currency}2,904.00</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">营销折扣支出折合 (Discounts Distributed)</span>
                <span className="font-medium text-red-600">-{currency}1,980.00</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-slate-500">买方拒付/客服直退损失 (Refunds & Outflows)</span>
                <span className="font-medium text-red-600">-{currency}2,154.00</span>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-3 mt-4 flex justify-between items-center bg-slate-50 -mx-4 -mb-4 p-4 rounded-b">
            <span className="text-xs font-semibold text-slate-800">核算后店铺本期净收入 (Reconciled Net Sales)</span>
            <span className="text-sm font-bold text-slate-900">{currency}12,450.00</span>
          </div>
        </div>

        {/* Shortcuts Portal (Column 3) */}
        <div className="bg-white border border-slate-200 rounded p-4 flex flex-col justify-between" id="finance-shortcuts-card">
          <div className="space-y-4">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest">快捷直达管理入口</h3>
            <div className="space-y-2">
              <button 
                id="portal-btn-payments"
                onClick={() => onNavigateTab('payments')}
                className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded text-xs transition-colors group text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="p-1 text-slate-800"><DollarSign className="w-3.5 h-3.5" /></div>
                  <span>查看结算单历史 & 设置</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button 
                id="portal-btn-expenses"
                onClick={() => onNavigateTab('expenses')}
                className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded text-xs transition-colors group text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="p-1 text-slate-800"><Layers className="w-3.5 h-3.5" /></div>
                  <span>核查应用及退款支出账目</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button 
                id="portal-btn-capital"
                onClick={() => onNavigateTab('capital')}
                className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded text-xs transition-colors group text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="p-1 text-slate-800"><ArrowUpRight className="w-3.5 h-3.5" /></div>
                  <span>查看 Shopify Capital 申请额度</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>

              <button 
                id="portal-btn-billing"
                onClick={() => onNavigateTab('billing')}
                className="w-full flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded text-xs transition-colors group text-left cursor-pointer"
              >
                <div className="flex items-center gap-2 text-slate-700 font-medium">
                  <div className="p-1 text-slate-800"><ArrowDownLeft className="w-3.5 h-3.5" /></div>
                  <span>变更月租计划 / 打印纸质发票</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          </div>

          <div className="bg-amber-50/50 border border-amber-100/75 rounded p-3 text-[10px] text-amber-800 flex gap-2 mt-4" id="sidebar-alert-billing">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-medium text-amber-900 block">临时安全提示:</span>
              您的店铺将于3天后退出新开店铺免费试用期，为了避免网店销售断流与前台页面自动下架风险，我们极其建议您尽早核验账单选项并绑定有效信用卡。
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
