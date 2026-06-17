import React, { useState } from 'react';
import { useShopifyQlStore } from '../../stores/shopifyqlStore';
import { 
  FileSpreadsheet, 
  Plus, 
  Search, 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Layers, 
  DollarSign, 
  Code,
  ArrowRight,
  Database,
  ArrowUpRight,
  RefreshCw,
  Mail,
  HelpCircle,
  Sparkles
} from 'lucide-react';

interface ReportsTabProps {
  currency: string;
}

// Full listed pre-configured reports with sample result representations
const REPORT_CATEGORIES = [
  {
    id: 'sales',
    title: '📈 销售报告',
    items: [
      { id: 'sales_over_time', name: '按时间段销售趋势', query: 'SHOW sum(gross_sales) FROM sales SINCE -30d GROUP BY month' },
      { id: 'sales_by_product', name: '按商品款式销售表现', query: 'SHOW product_title, sum(gross_sales) FROM sales GROUP BY product_title' },
      { id: 'sales_by_variant', name: '按具体属性变体销售业绩', query: 'SHOW product_title, variant_title, sum(gross_sales) FROM sales' },
      { id: 'sales_by_collection', name: '按商品系列分类汇总', query: 'SHOW collection_title, sum(net_sales) FROM sales' },
      { id: 'sales_by_channel', name: '按不同流量渠道结算', query: 'SHOW channel, sum(gross_sales) FROM sales GROUP BY channel' },
      { id: 'sales_by_region', name: '按买家国家及地区归属', query: 'SHOW billing_country, sum(gross_sales) FROM sales GROUP BY billing_country' },
      { id: 'sales_by_discount', name: '按折扣促销码分析', query: 'SHOW discount_code, sum(gross_sales) FROM sales GROUP BY discount_code' }
    ]
  },
  {
    id: 'orders',
    title: '📦 订单与出退货统计',
    items: [
      { id: 'orders_overview', name: '订单总体关键指标', query: 'SHOW count(order_id) FROM sales SINCE -30d' },
      { id: 'orders_aov_trend', name: '平均客单价增长趋势', query: 'SHOW avg(order_value) FROM customers' },
      { id: 'orders_refunds', name: '退款退换货情况跟进', query: 'SHOW sum(refund_amount) FROM sales' }
    ]
  },
  {
    id: 'customers',
    title: '👥 买家与客户构成',
    items: [
      { id: 'customers_cohort', name: '新成交客户 vs 熟客留存', query: 'SHOW customer_type, count(customer_id) FROM customers GROUP BY customer_type' },
      { id: 'customers_ltv', name: '客户终身价值 (LTV) 段位精细化分析', query: 'SHOW avg(avg_order_value) FROM customers' }
    ]
  },
  {
    id: 'finance',
    title: '💰 财务对账核算报表',
    items: [
      { id: 'fin_taxes_recap', name: '代收付关税及税费预提汇总', query: 'SHOW sum(tax_fees) FROM sales' },
      { id: 'fin_profits', name: '企业财务净销售额与毛利率计算', query: 'SHOW avg(net_sales) FROM sales' }
    ]
  }
];

// Interactive mock recipes for ShopifyQL
const SAMPLE_QUERIES = [
  { id: 'q1', name: '本周热卖 Top Product', query: 'FROM sales SHOW product_title, sum(quantity) WHERE month = \'2026-06\' GROUP BY product_title ORDER BY sum(quantity) DESC LIMIT 1' },
  { id: 'q2', name: '比利时买家消费均值', query: 'FROM customers SHOW avg(avg_order_value) WHERE billing_country = \'Belgium\'' },
  { id: 'q3', name: '按国家分组会话大赏', query: 'FROM customers SHOW billing_country, sum(customer_count) GROUP BY billing_country' }
];

export default function ReportsTab({ currency = '€' }: ReportsTabProps) {
  const { runActiveQuery, setActiveQuery, queryResult, activeQuery, loading, error } = useShopifyQlStore();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [activeReportId, setActiveReportId] = useState('sales_by_product');

  // Custom report builder creator options
  const [showCreator, setShowCreator] = useState(false);
  const [customRepName, setCustomRepName] = useState('夏季VIP客户销售分析');
  const [customSource, setCustomSource] = useState<'sales' | 'customers'>('sales');
  const [customMetric, setCustomMetric] = useState('sum(gross_sales)');
  const [selectedGroup, setSelectedGroup] = useState('product_title');

  // Schedule email modal state
  const [showScheduler, setShowScheduler] = useState(false);
  const [scheduleSuccess, setScheduleSuccess] = useState('');

  // Filtering reports list
  const filteredCategories = REPORT_CATEGORIES.map(cat => ({
    ...cat,
    items: cat.items.filter(item => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
  })).filter(cat => cat.items.length > 0);

  const handleRunReportQuery = (item: { id: string, query: string }) => {
    setActiveReportId(item.id);
    setActiveQuery(item.query);
    setTimeout(() => {
      runActiveQuery();
    }, 100);
  };

  const handleBuildCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const query = `SHOW ${customMetric} FROM ${customSource} GROUP BY ${selectedGroup} ORDER BY ${customMetric} DESC`;
    setActiveQuery(query);
    setShowCreator(false);
    setTimeout(() => {
      runActiveQuery();
    }, 100);
    alert(`🎉 自定义报告 "${customRepName}" 已自动编译成功！\n生成的 ShopifyQL 编译语句为:\n${query}`);
  };

  const initCustomCreator = () => {
    setShowCreator(true);
    setScheduleSuccess('');
  };

  const handleScheduleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleSuccess('✅ 设定成功！该发票及销售报告将在设定各端自动在每周一早上八点投递至您的邮箱。');
    setTimeout(() => setScheduleSuccess(''), 4000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Column 1: Preconfigured report categories index selector */}
      <div className="space-y-4">
        {/* Search bar & Create custom toggle buttons */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder="搜索或定位内置分析报告..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full text-xs pl-8 pr-3 py-2 border border-slate-200 rounded focus:outline-none focus:border-slate-800 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              onClick={initCustomCreator}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded p-2 text-xs font-semibold cursor-pointer text-center flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>动态创建自定义 ShopifyQL 报告</span>
            </button>
            <button
              onClick={() => setShowScheduler(true)}
              className="w-full bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-850 rounded p-2 text-xs font-medium cursor-pointer text-center flex items-center justify-center gap-1"
            >
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <span>设置邮件订阅与定时发送计划</span>
            </button>
          </div>
        </div>

        {/* Categories checklist list */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-4">
          <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-widest border-b border-slate-100 pb-2">开箱即用行业标准报告</h3>
          <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
            {filteredCategories.map((cat) => (
              <div key={cat.id} className="space-y-1.5">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{cat.title}</span>
                <div className="space-y-1">
                  {cat.items.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleRunReportQuery(item)}
                      className={`w-full text-left p-2 rounded text-xs transition-colors flex justify-between items-center ${
                        activeReportId === item.id 
                          ? 'bg-slate-950 text-white font-semibold' 
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                      }`}
                    >
                      <span className="truncate max-w-[190px]">{item.name}</span>
                      <ArrowRight className="w-3 h-3 opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Column 2-3: Main Query compilation rendering result & playground */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Custom Report Creator Modal inside container */}
        {showCreator && (
          <div className="bg-slate-950 text-white border border-slate-800 rounded p-4 space-y-4 animate-fade-in" id="custom-creator-box">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>编译自定义 Schema-Driven 报告</span>
              </span>
              <button onClick={() => setShowCreator(false)} className="text-slate-400 hover:text-white text-xs font-bold cursor-pointer">关闭</button>
            </div>

            <form onSubmit={handleBuildCustom} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">自定义名称</label>
                  <input 
                    type="text" 
                    value={customRepName}
                    onChange={(e) => setCustomRepName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white"
                    placeholder="如: VIP 客户月度销量"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">数据源核心数据集</label>
                  <select 
                    value={customSource}
                    onChange={(e) => setCustomSource(e.target.value as any)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white cursor-pointer"
                  >
                    <option value="sales">商品及成交流水库 (sales)</option>
                    <option value="customers">客户客群画像档案库 (customers)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">度量指标列</label>
                  <select 
                    value={customMetric}
                    onChange={(e) => setCustomMetric(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white cursor-pointer"
                  >
                    {customSource === 'sales' ? (
                      <>
                        <option value="sum(gross_sales)">销售总成交额统计 (sum_gross_sales)</option>
                        <option value="sum(net_sales)">纯结算法定销售额 (sum_net_sales)</option>
                        <option value="sum(quantity)">折算销售商品件数 (sum_quantity)</option>
                      </>
                    ) : (
                      <>
                        <option value="sum(customer_count)">累计买家人头计数 (sum_customer_count)</option>
                        <option value="avg(avg_order_value)">平均支付客单票价 (avg_order_value)</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 font-medium block mb-1">分流聚合维度列</label>
                  <select 
                    value={selectedGroup}
                    onChange={(e) => setSelectedGroup(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 p-2 rounded text-white cursor-pointer"
                  >
                    {customSource === 'sales' ? (
                      <>
                        <option value="product_title">商品款式信息 (product_title)</option>
                        <option value="month">财务会计账期月份 (month)</option>
                        <option value="billing_country">billing_country | 会议国家地区</option>
                      </>
                    ) : (
                      <>
                        <option value="billing_country">billing_country | 会议国家地区</option>
                        <option value="customer_type">customer_type | 客人群落细分</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold p-2.5 rounded transition-colors text-xs"
              >
                开始 Zod 元数据动态计算编译并生成
              </button>
            </form>
          </div>
        )}

        {/* Email Scheduler modal inline config */}
        {showScheduler && (
          <div className="bg-emerald-50 border border-emerald-100/70 text-emerald-900 rounded p-4 space-y-4 animate-fade-in" id="scheduler-panel-box">
            <div className="flex justify-between items-center border-b border-emerald-200 pb-2">
              <span className="text-xs font-semibold text-emerald-800 uppercase tracking-widest flex items-center gap-1.5">
                <span>📧 设置报告定时邮件自动投递</span>
              </span>
              <button onClick={() => setShowScheduler(false)} className="text-emerald-500 hover:text-emerald-800 text-xs font-bold cursor-pointer">关闭</button>
            </div>

            {scheduleSuccess ? (
              <p className="text-xs text-emerald-800 font-medium">{scheduleSuccess}</p>
            ) : (
              <form onSubmit={handleScheduleSave} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-emerald-700 font-bold block mb-1">计划投递频率</label>
                    <select className="w-full border border-emerald-150 p-2 rounded bg-white text-emerald-900 cursor-pointer">
                      <option>每周一早 8:00 (自动周中大盘速报)</option>
                      <option>每日清晨 8:00 (前一日经营概览)</option>
                      <option>每旬/每月一号 (综合结算业绩表)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] text-emerald-700 font-bold block mb-1">管理员联络邮箱</label>
                    <input 
                      type="email" 
                      placeholder="manager@mystore.com" 
                      required 
                      className="w-full border border-emerald-150 p-2 rounded bg-white text-emerald-900"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] text-emerald-700 font-bold block mb-1">附件格式</label>
                    <div className="flex gap-4 pt-1">
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="fmt" defaultChecked className="text-emerald-600 focus:ring-emerald-500" />
                        <span>CSV 数据表格</span>
                      </label>
                      <label className="flex items-center gap-1 cursor-pointer">
                        <input type="radio" name="fmt" className="text-emerald-600 focus:ring-emerald-500" />
                        <span>PDF 图文精装报告</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] text-emerald-700 font-bold block mb-1">附加安全选项</label>
                    <label className="flex items-center gap-1 cursor-pointer mt-1">
                      <input type="checkbox" defaultChecked className="text-emerald-600 focus:ring-emerald-500" />
                      <span>自动附带当期账务汇总及成交原始流水明细账</span>
                    </label>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-emerald-900 hover:bg-emerald-800 text-white font-bold p-2 rounded transition-all text-xs"
                >
                  确立此报告自动派发策略
                </button>
              </form>
            )}
          </div>
        )}

        {/* Live ShopifyQL console input display */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-4" id="con-shopifyql-board">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-widest flex items-center gap-1">
              <Code className="w-4 h-4 text-slate-500" />
              <span>ShopifyQL 实时编译决策控制台</span>
            </span>
            <button 
              onClick={runActiveQuery}
              disabled={loading}
              className="bg-slate-950 hover:bg-slate-800 text-white rounded px-3 py-1 text-[11px] font-semibold cursor-pointer transition-colors"
            >
              运行当前查询
            </button>
          </div>

          <div className="bg-slate-950 text-emerald-400 p-3 rounded font-mono text-[11px] leading-relaxed border border-slate-800" id="live-shopifyql-box">
            <textarea 
              rows={3} 
              value={activeQuery}
              onChange={(e) => setActiveQuery(e.target.value)}
              className="w-full bg-transparent border-none focus:outline-none focus:ring-0 resize-none text-emerald-400 scrollbar-none"
            />
          </div>

          {/* Practical query suggestions to click directly */}
          <div className="space-y-1.5" id="queries-recipes">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">💬 实用 ShopifyQL 实战查询配方 (点击一键填装):</span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_QUERIES.map((q) => (
                <button
                  key={q.id}
                  onClick={() => {
                    setActiveQuery(q.query);
                    setTimeout(() => runActiveQuery(), 100);
                  }}
                  className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-250 p-1 px-2 rounded text-slate-650 cursor-pointer font-medium"
                >
                  ➕ {q.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real life matching records output table */}
        <div className="bg-white border border-slate-200 rounded p-4 space-y-3" id="records-tabulation-box">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2">
            <span className="text-xs font-semibold text-slate-900 uppercase tracking-widest flex items-center gap-1.5">
              <Database className="w-4 h-4 text-slate-500" />
              <span>本期报告数据检索列表 {queryResult && `(${queryResult.totalCount} 条档案)`}</span>
            </span>
            {loading && <span className="text-[10px] text-indigo-600 font-bold animate-pulse">正在精算映射中...</span>}
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-2.5 rounded text-xs font-mono">
              ⚠️ Syntax Error: {error}
            </div>
          )}

          {queryResult && queryResult.rows.length > 0 ? (
            <div className="overflow-x-auto text-[11px]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                    {queryResult.columns.map((col, idx) => (
                      <th key={idx} className="py-2 px-3">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {queryResult.rows.map((row, rIdx) => (
                    <tr key={rIdx} className="hover:bg-slate-50 transition-colors">
                      {queryResult.columns.map((col, cIdx) => {
                        const val = row[col];
                        return (
                          <td key={cIdx} className="py-2 px-3 font-semibold text-slate-800">
                            {typeof val === 'number' && !col.includes('month') ? `€${val.toLocaleString()}` : val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-8 text-center text-slate-400 text-xs">
              通过左侧菜单或上方指令缓冲，调拨并获取当期详细销售明细报表归类。
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
