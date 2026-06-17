import React, { useState, useEffect } from 'react';
import { useMarketStore } from '../../stores/marketStore';
import { useProductStore } from '../../stores/productStore';
import { Languages, HelpCircle, Save, CheckCircle, Percent, FileText, ChevronRight } from 'lucide-react';

export default function TranslationManager() {
  const { translations, updateTranslation } = useMarketStore();
  const { products } = useProductStore();

  const [activeLocale, setActiveLocale] = useState<'en' | 'zh'>('en');
  const [selectedProductId, setSelectedProductId] = useState<string>('');

  // Local editor forms
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [urlAlias, setUrlAlias] = useState('');

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Set first product on load
  useEffect(() => {
    if (products && products.length > 0 && !selectedProductId) {
      setSelectedProductId(products[0].id);
    }
  }, [products]);

  // Load selected product's existing translation or seed empty
  const currentProduct = products.find(p => p.id === selectedProductId) || products[0];

  useEffect(() => {
    if (!currentProduct) return;
    
    // Find matching translation
    const match = translations.find(
      (t) => t.productId === currentProduct.id && t.locale === activeLocale
    );

    if (match) {
      setTitle(match.title);
      setDescription(match.description);
      setSeoTitle(match.seoTitle);
      setSeoDescription(match.seoDescription);
      setUrlAlias(match.urlAlias);
    } else {
      // Pre-populate with default as helpful starting point
      setTitle(currentProduct.title || '');
      setDescription(currentProduct.description || '');
      setSeoTitle(`${currentProduct.title || ''} | Atelier`);
      setSeoDescription(currentProduct.description || '');
      setUrlAlias((currentProduct.title || '').toLowerCase().replace(/\s+/g, '-'));
    }
  }, [selectedProductId, activeLocale, translations, currentProduct]);

  const handleSaveTranslation = () => {
    if (!selectedProductId) return;

    updateTranslation({
      productId: selectedProductId,
      locale: activeLocale,
      title,
      description,
      seoTitle,
      seoDescription,
      urlAlias
    });

    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 2500);
  };

  const categories = [
    { name: '产品标题/描述 (Products)', progress: 100, count: '3 / 3', status: '✅ 已翻译' },
    { name: '品类集合名 (Collections)', progress: 85, count: '12 / 14', status: '⚠️ 审核中' },
    { name: '网店自定义页面 (Pages)', progress: 38, count: '3 / 8', status: '⚠️ 部分翻译' },
    { name: '博客文章故事 (Blogs)', progress: 17, count: '2 / 12', status: '⚠️ 部分翻译' },
    { name: '结算邮件通知模版 (Emails)', progress: 0, count: '0 / 12', status: '❌ 未翻译' },
    { name: '全局导航菜单 (Navigation)', progress: 100, count: '2 / 2', status: '✅ 已翻译' }
  ];

  return (
    <div className="space-y-6" id="translation-manager-component">
      {/* Overview stats info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: categories and progresses */}
        <div className="border border-neutral-100 bg-white p-5 rounded-lg shadow-xs space-y-4">
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700 pb-2 border-b border-neutral-50 flex items-center gap-2">
            <Percent className="w-3.5 h-3.5" />
            语言本地化翻译覆盖度
          </h4>

          <div className="space-y-4">
            {categories.map((c) => (
              <div key={c.name} className="space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-neutral-800">{c.name}</span>
                  <span className="text-neutral-450 font-mono italic">{c.count}</span>
                </div>
                <div className="h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      c.progress === 100 ? 'bg-neutral-900' : c.progress > 20 ? 'bg-neutral-450' : 'bg-red-200'
                    }`}
                    style={{ width: `${c.progress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-neutral-400 font-mono">
                  <span>翻译比率: {c.progress}%</span>
                  <span className="font-bold">{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right side: Split-pane product translation editor */}
        <div className="lg:col-span-2 border border-neutral-100 bg-white rounded-lg shadow-xs overflow-hidden flex flex-col">
          {/* Editor Header settings */}
          <div className="bg-neutral-50 px-5 py-4 border-b border-neutral-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <Languages className="w-4 h-4 text-neutral-700" />
              <div>
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-700">
                  【尊贵商品翻译编辑器】Translation Hub
                </h4>
                <p className="text-[10px] text-neutral-450 mt-0.5">为特定语境市场定制化专属产品文案</p>
              </div>
            </div>

            {/* Target Language Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-mono text-neutral-500 uppercase">目标语言:</span>
              <div className="border border-neutral-200 bg-white rounded p-0.5 flex">
                <button
                  onClick={() => setActiveLocale('en')}
                  className={`text-[10px] px-2 py-0.5 rounded font-medium select-none transition-all cursor-pointer ${
                    activeLocale === 'en' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  🇬🇧 EN 英语
                </button>
                <button
                  onClick={() => setActiveLocale('zh')}
                  className={`text-[10px] px-2 py-0.5 rounded font-medium select-none transition-all cursor-pointer ${
                    activeLocale === 'zh' ? 'bg-neutral-900 text-white' : 'text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  🇨🇳 ZH 中文
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Choose Product from Selector */}
            <div className="flex items-center gap-3">
              <label className="text-xs text-neutral-500 font-medium whitespace-nowrap">1. 选择要翻译的产品:</label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full max-w-sm text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900"
              >
                {products && products.map(p => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>

            {savedSuccess && (
              <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-100 flex items-center gap-1.5 animate-slide-in">
                <CheckCircle className="w-3.5 h-3.5 shrink-0" />
                <span>翻译已自动保存，前台 IP 探测映射已载入此语种字段缓存！</span>
              </div>
            )}

            {currentProduct ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                
                {/* Italian/Original Source side */}
                <div className="space-y-4 bg-neutral-50 rounded-lg p-4 border border-neutral-100">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-neutral-400 uppercase flex items-center gap-1">
                    🇮🇹 SOURCE (意大利语 / 原文)
                  </span>

                  <div>
                    <span className="block text-[10px] text-neutral-450 mb-0.5">产品标题</span>
                    <div className="text-xs bg-white border border-neutral-150/50 p-2 rounded font-medium text-neutral-800 pointer-events-none opacity-80 select-none">
                      {currentProduct.title || 'N/A'}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] text-neutral-450 mb-0.5">产品描述</span>
                    <div className="text-xs bg-white border border-neutral-150/50 p-2.5 rounded text-neutral-500 leading-relaxed max-h-32 overflow-y-auto pointer-events-none opacity-80 select-none">
                      {currentProduct.description || '无附加描述。'}
                    </div>
                  </div>

                  <div>
                    <span className="block text-[10px] text-neutral-450 mb-0.5">SEO 标题别称</span>
                    <div className="text-xs bg-white border border-neutral-150/50 p-2 rounded text-neutral-500 pointer-events-none opacity-80 select-none">
                      {currentProduct.title} | Atelier
                    </div>
                  </div>
                </div>

                {/* Target Translation side (Editable fields!) */}
                <div className="space-y-4">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-500 uppercase flex items-center gap-1">
                     TRANSLATION (目标本地译文 — {activeLocale.toUpperCase()})
                  </span>

                  <div>
                    <label className="block text-[10px] text-neutral-400 mb-1">本地化商品标题</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 font-medium text-neutral-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-neutral-400 mb-1">本地化商品描述</label>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 text-neutral-600 leading-normal"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-neutral-400 mb-1">SEO Title 优化标签</label>
                    <input
                      type="text"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      className="w-full text-xs border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 text-neutral-600"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-neutral-400 mb-1">URL Alias 友好链接别称</label>
                      <input
                        type="text"
                        value={urlAlias}
                        onChange={(e) => setUrlAlias(e.target.value)}
                        className="w-full text-[10px] border border-neutral-150 p-2 rounded focus:outline-hidden focus:border-neutral-900 font-mono"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        onClick={handleSaveTranslation}
                        className="w-full bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs py-2 px-3 rounded border border-neutral-950 flex items-center justify-center gap-1.5 transition-all cursor-pointer font-sans shadow-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        应用翻译
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            ) : (
              <p className="text-xs text-neutral-500 py-6 text-center">暂无要展示的商品信息，请先添加产品。</p>
            )}

          </div>
        </div>

      </div>
    </div>
  );
}
