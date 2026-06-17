import React, { useState, useEffect } from 'react';
import { useContentStore } from '../../stores/contentStore';
import { StaticPage } from '../../database/pages';
import { contentSchemas } from '../../schemas/content.schema';
import { 
  Search, Plus, Trash2, Edit3, Save, Compass, Eye, Sparkles, 
  Globe, Layout, AlertCircle, FileText, Check, ArrowRight
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function PagesView() {
  const { pages, addPage, updatePage, deletePage, hydrateAll } = useContentStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // States
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editorPage, setEditorPage] = useState<StaticPage | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview'>('edit');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [newPage, setNewPage] = useState({
    title: '',
    slug: '',
    content: '',
    template: 'default' as StaticPage['template'],
    metaTitle: '',
    metaDescription: '',
    status: 'active' as StaticPage['status']
  });

  useEffect(() => {
    hydrateAll();
  }, [hydrateAll]);

  // Set initial selected page
  useEffect(() => {
    if (pages.length > 0 && !selectedId) {
      setSelectedId(pages[0].id);
    }
  }, [pages, selectedId]);

  const activePage = pages.find(p => p.id === selectedId) || pages[0] || null;

  // Initialize editor with active page
  useEffect(() => {
    if (activePage && !isEditing) {
      setEditorPage({ ...activePage });
    }
  }, [activePage, isEditing]);

  const handleCreate = () => {
    const pagePayload: StaticPage = {
      id: 'page_' + Date.now(),
      title: newPage.title,
      slug: newPage.slug || newPage.title.toLowerCase().replace(/\s+/g, '-'),
      content: newPage.content || '<p>Default bespoke page content goes here...</p>',
      template: newPage.template,
      metaTitle: newPage.metaTitle || `${newPage.title} | Global Admin Store`,
      metaDescription: newPage.metaDescription || `Bespoke details regarding ${newPage.title}.`,
      status: newPage.status,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const runValidation = contentSchemas.page.validate(pagePayload);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    addPage(pagePayload);
    setSelectedId(pagePayload.id);
    setNewPage({
      title: '',
      slug: '',
      content: '',
      template: 'default',
      metaTitle: '',
      metaDescription: '',
      status: 'active'
    });
    setValidationError(null);
    setShowAddModal(false);
  };

  const startEdit = () => {
    if (activePage) {
      setEditorPage({ ...activePage });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (!editorPage) return;
    const runValidation = contentSchemas.page.validate(editorPage);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    updatePage(editorPage.id, editorPage);
    setIsEditing(false);
    setValidationError(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleDelete = (id: string) => {
    deletePage(id);
    setSelectedId(null);
  };

  // Filter Logics
  const filtered = pages.filter(p => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          p.slug.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* 5. DATA REPORT: PAGES SECTOR PERFORMANCE */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">页面总数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {pages.length} <span className="text-xs text-neutral-400 font-normal">个在线页面</span>
          </div>
          <p className="text-[9px] text-[#888] font-mono mt-3 uppercase">已发布: {pages.filter(p => p.status === 'active').length} | 草稿: {pages.filter(p => p.status === 'draft').length}</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">月度浏览度 (PV)</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            18,240 <span className="text-xs text-emerald-600 font-normal">↑ 12.5%</span>
          </div>
          <p className="text-[9px] text-neutral-450 mt-3 truncate">点击率最高的排布: 关于我们 / 联系页面</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">页面测速 (FCP)</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            0.55s <span className="text-xs text-emerald-600 font-normal">极速</span>
          </div>
          <div className="bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '92%' }}></div>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">SEO 搜索引擎收录</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            100% <span className="text-xs text-emerald-600 font-normal">已建立索引</span>
          </div>
          <p className="text-[9px] text-neutral-400 mt-3 flex items-center space-x-1">
            <Globe className="w-3.5 h-3.5 text-emerald-500" />
            <span>Sitemap.xml 每天 04:00 自动推送</span>
          </p>
        </div>
      </div>

      {/* FILTER BUTTONS & TOOLBAR */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b pb-3 border-neutral-150">
        <div className="flex space-x-1.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 max-w-sm">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="搜索页面标题、路径..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-neutral-250 rounded-lg px-3 py-1.5 pl-9 text-xs focus:ring-1 focus:ring-black focus:outline-none"
            />
          </div>

          <div className="flex border border-neutral-200 bg-neutral-100/40 p-0.5 rounded-lg overflow-x-auto">
            <button 
              onClick={() => setStatusFilter('all')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${statusFilter === 'all' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              全部
            </button>
            <button 
              onClick={() => setStatusFilter('active')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${statusFilter === 'active' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              已发布
            </button>
            <button 
              onClick={() => setStatusFilter('draft')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${statusFilter === 'draft' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              草稿箱
            </button>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-black text-white px-3.5 py-1.8 text-xs font-medium rounded-lg hover:bg-neutral-800 transition-all flex items-center justify-center space-x-1.5 cursor-pointer self-end md:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>创建独立页面</span>
        </button>
      </div>

      {/* CORE 3-COLUMN ADAPTIVE STRUCTURE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* LEFT COMPACT LIST (1st Column) */}
        <div className="space-y-2 lg:col-span-1">
          <div className="bg-white border border-neutral-150 rounded-xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="p-3 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">页面名录 Pages List</span>
              <Badge variant="neutral">{filtered.length} slots</Badge>
            </div>
            
            <div className="divide-y divide-neutral-100 max-h-[460px] overflow-y-auto">
              {filtered.map(p => {
                const isSelected = p.id === selectedId;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => { setSelectedId(p.id); setIsEditing(false); }}
                    className={`p-3.5 text-left hover:bg-neutral-50 cursor-pointer transition-colors space-y-1 ${isSelected ? 'bg-neutral-100/40 border-r-2 border-neutral-900 font-medium' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-neutral-800 block truncate max-w-[150px]">{p.title}</span>
                      <Badge variant={p.status === 'active' ? 'success' : 'neutral'}>
                        {p.status === 'active' ? '已上线' : '草稿'}
                      </Badge>
                    </div>
                    <div className="flex justify-between items-center text-[9px] font-mono text-neutral-400 uppercase tracking-tight">
                      <span>/pages/{p.slug}</span>
                      <span>{p.template}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. STRATEGY: PAGE RETENTION PRACTICE SUGGESTIONS */}
          <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-neutral-900 shrink-0" />
              <h5 className="font-bold text-neutral-800 text-[11px] uppercase tracking-tight">静态策划页面核心规范</h5>
            </div>
            <ul className="text-[10.5px] text-neutral-500 space-y-2 leading-relaxed font-sans">
              <li className="flex items-start">
                <span className="text-neutral-900 mr-1.5">▪</span>
                <span>**模板契合**: 如 "联系我们" 模板内置定制提交表单。关于品牌故事采用 "Bespoke Campaign" 从而注入高质量大图。</span>
              </li>
              <li className="flex items-start">
                <span className="text-neutral-900 mr-1.5">▪</span>
                <span>**SEO 路径简单**: URL 路径最好短于三个字符节点，如 `/pages/sizing`。保证词和词之间使用短横线 `-` 分隔。</span>
              </li>
            </ul>
          </div>
        </div>

        {/* MID & RIGHT: DETAIL PREVIEW & RICH PROPERTIES EDIT (2nd & 3rd Columns) */}
        <div className="lg:col-span-2 space-y-4">
          {activePage ? (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
              {/* Header Details row */}
              <div className="p-4 bg-neutral-50 border-b border-neutral-150 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-start space-x-2">
                    <h3 className="font-bold text-sm text-neutral-950 font-sans">{activePage.title}</h3>
                    <Badge variant="neutral">{activePage.template} template</Badge>
                  </div>
                  <p className="text-[10px] text-neutral-400 font-mono">
                    系统路径: <span className="text-neutral-700 bg-neutral-100 p-0.5 px-1.5 rounded">/pages/{activePage.slug}</span>
                  </p>
                </div>

                <div className="flex items-center space-x-1.5">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        className="bg-black hover:bg-neutral-800 text-white px-3.5 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer font-semibold"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>保存修改</span>
                      </button>
                      <button
                        onClick={() => { setIsEditing(false); setValidationError(null); }}
                        className="px-3 py-1.5 border border-neutral-250 text-neutral-600 hover:bg-neutral-50 rounded-lg cursor-pointer"
                      >
                        放弃
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={startEdit}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white px-3.5 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer font-semibold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>定制页面内容</span>
                      </button>
                      <button
                        onClick={() => handleDelete(activePage.id)}
                        className="p-1.5 text-red-500 border border-transparent hover:border-red-200 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                        title="删除该页面"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* EDITOR CONTENT SWITCH */}
              {isEditing && editorPage ? (
                <div className="p-4 space-y-4">
                  {validationError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-2.5 rounded">
                      {validationError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="flex flex-col">
                      <label className="font-semibold mb-1 text-neutral-700">页面页面标题 Page Title *</label>
                      <input
                        type="text"
                        value={editorPage.title}
                        onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, title: e.target.value }) : null)}
                        className="border border-neutral-300 rounded px-2.5 py-1.5 focus:ring-1 focus:ring-black focus:outline-none font-semibold text-neutral-800"
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="font-semibold mb-1 text-neutral-700">URL 路径节点 Slug *</label>
                      <div className="flex border border-neutral-300 rounded overflow-hidden">
                        <span className="bg-neutral-50 border-r text-[10px] text-neutral-400 font-mono px-2.5 flex items-center">/pages/</span>
                        <input
                          type="text"
                          value={editorPage.slug}
                          onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }) : null)}
                          className="border-none flex-1 px-2 py-1.5 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-neutral-700">HTML / MD 正文编辑</label>
                      <div className="border border-neutral-200 rounded p-0.5 flex bg-neutral-100/40 text-[9px] font-semibold uppercase font-mono">
                        <button 
                          type="button"
                          onClick={() => setPreviewMode('edit')} 
                          className={`px-2 py-0.5 rounded cursor-pointer ${previewMode === 'edit' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500'}`}
                        >
                          编辑代码
                        </button>
                        <button 
                          type="button"
                          onClick={() => setPreviewMode('preview')} 
                          className={`px-2 py-0.5 rounded cursor-pointer ${previewMode === 'preview' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500'}`}
                        >
                          即时渲染
                        </button>
                      </div>
                    </div>

                    {previewMode === 'edit' ? (
                      <textarea
                        rows={10}
                        value={editorPage.content}
                        onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, content: e.target.value }) : null)}
                        className="border border-neutral-300 rounded-lg p-3 font-mono text-[11px] leading-relaxed focus:ring-1 focus:ring-black focus:outline-none"
                        placeholder="<h1>Title</h1><p>Bespoke details...</p>"
                      />
                    ) : (
                      <div className="border border-neutral-250 rounded-lg p-4 bg-neutral-50/50 min-h-[220px]" dangerouslySetInnerHTML={{ __html: editorPage.content }}></div>
                    )}
                  </div>

                  {/* Template styling and status rows */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="flex flex-col">
                      <label className="font-semibold mb-1 text-neutral-700">前端组件模板 Template</label>
                      <select
                        value={editorPage.template}
                        onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, template: e.target.value as StaticPage['template'] }) : null)}
                        className="border border-neutral-300 rounded px-2 py-1.5 focus:ring-1 focus:ring-black focus:outline-none bg-white"
                      >
                        <option value="default">默认标准独立页 layout</option>
                        <option value="contact">联系咨询表单 (Contact form)</option>
                        <option value="landing-page">品牌长图活动页 (Landing grid)</option>
                        <option value="about-us">品牌故事集 (Heritage profiles)</option>
                      </select>
                    </div>

                    <div className="flex flex-col">
                      <label className="font-semibold mb-1 text-neutral-700">发布状态 Visibility</label>
                      <select
                        value={editorPage.status}
                        onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, status: e.target.value as StaticPage['status'] }) : null)}
                        className="border border-neutral-300 rounded px-2 py-1.5 focus:ring-1 focus:ring-black focus:outline-none bg-white"
                      >
                        <option value="active">已发布 (Visible to public)</option>
                        <option value="draft">草稿存储 (Hidden slot)</option>
                      </select>
                    </div>
                  </div>

                  {/* ③ GOOGLE SEARCH SEO PREVIEW (SEO 超细化设置) */}
                  <div className="border-t pt-4 space-y-3.5">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-neutral-500 font-mono block">搜索引擎优化 (Search Engine Listing)</span>
                      <p className="text-[10px] text-neutral-400">该页面在搜索引擎展现的信息，精雕细琢能增加流量转化率。</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                      <div className="flex flex-col">
                        <label className="font-semibold mb-0.5 text-neutral-600">SEO标题 Meta Title</label>
                        <input
                          type="text"
                          value={editorPage.metaTitle || ''}
                          onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, metaTitle: e.target.value }) : null)}
                          className="border border-neutral-300 rounded px-2.5 py-1.5"
                          placeholder={`${editorPage.title} | Global Store`}
                        />
                      </div>
                      <div className="flex flex-col">
                        <label className="font-semibold mb-0.5 text-neutral-600">标签描述 Meta Description</label>
                        <input
                          type="text"
                          value={editorPage.metaDescription || ''}
                          onChange={(e) => setEditorPage(prev => prev ? ({ ...prev, metaDescription: e.target.value }) : null)}
                          className="border border-neutral-300 rounded px-2.5 py-1.5"
                          placeholder="Bespoke page overview description."
                        />
                      </div>
                    </div>

                    {/* Meta Preview snippet mockup */}
                    <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-150 space-y-1 font-sans">
                      <span className="text-xs text-neutral-400 font-mono block">Google SERP Mockup</span>
                      <span className="text-xs text-[#1a0dab] font-semibold hover:underline block truncate">
                        {editorPage.metaTitle || `${editorPage.title} | Global Store`}
                      </span>
                      <span className="text-[10.5px] text-[#006621] font-mono block truncate">
                        https://your-shopify.com/pages/{editorPage.slug}
                      </span>
                      <span className="text-[11px] text-[#545454] block line-clamp-2">
                        {editorPage.metaDescription || '请输入页面描述配置作为网页元文本描述，从而提高用户点击概率...'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* STATIC PREVIEW SHEET VIEW MODE */
                <div className="p-4.5 space-y-5">
                  {saveSuccess && (
                    <div className="bg-emerald-50 border border-emerald-150 text-emerald-700 text-xs p-2.5 rounded-lg flex items-center space-x-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>静态页面修改成功，已重新同步至 Shopify 模板池</span>
                    </div>
                  )}

                  {/* Simulated full dynamic styled template envelope */}
                  <div className="border border-neutral-200 rounded-xl overflow-hidden bg-neutral-50/20">
                    <div className="bg-neutral-100 p-2.5 border-b border-neutral-200 flex items-center space-x-2 text-[10px] font-mono text-neutral-400">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                      <span className="text-neutral-500 pl-3">Iframe Frame Sandbox - {activePage.template === 'landing-page' ? 'Full Canvas Campaign' : 'Standard Web Layout'}</span>
                    </div>

                    <div className="p-5 bg-white min-h-[180px]">
                      {activePage.template === 'contact' ? (
                        <div className="space-y-4 max-w-sm mx-auto p-4 border border-dashed rounded-lg bg-neutral-50/50">
                          <h4 className="text-xs font-bold text-neutral-900 border-b pb-1.5 uppercase font-mono tracking-tight">VIP CONCIERGE SERVICE</h4>
                          <p className="text-[11px] text-neutral-500">此独立站页面采用了 <b>Contact Form</b> VIP 联系咨询模板。</p>
                          <div className="space-y-2 text-[10px]">
                            <input type="text" disabled placeholder="您的尊称 Name" className="w-full bg-white border p-1 rounded" />
                            <input type="email" disabled placeholder="电子邮箱 Email" className="w-full bg-white border p-1 rounded" />
                            <textarea disabled placeholder="定制化配单描述 Text" className="w-full bg-white border p-1 rounded" rows={2} />
                            <button className="bg-black text-white text-[9px] font-bold px-3 py-1 rounded w-full flex items-center justify-center space-x-1">
                              <span>发送 VIP 咨询</span> <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ) : activePage.template === 'about-us' ? (
                        <div className="space-y-3 p-4 border-l-2 border-neutral-900">
                          <span className="text-[10px] uppercase font-mono text-neutral-400 font-bold block">Brand Chronicle</span>
                          <h3 className="text-base font-serif italic text-neutral-900">{activePage.title}</h3>
                          <div className="text-[11px] leading-relaxed text-neutral-600 font-sans" dangerouslySetInnerHTML={{ __html: activePage.content }}></div>
                        </div>
                      ) : (
                        <div className="space-y-2.5 font-sans">
                          <h1 className="text-base font-bold text-neutral-900 tracking-tight">{activePage.title}</h1>
                          <div className="text-[11px] leading-relaxed text-neutral-600 font-sans" dangerouslySetInnerHTML={{ __html: activePage.content }}></div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* SEO Read-only values in preview mode */}
                  <div className="border-t border-neutral-100 pt-4 space-y-1.5">
                    <span className="text-[9px] uppercase font-mono tracking-wider text-neutral-400 font-bold block">SERP Google Preview</span>
                    <div className="bg-neutral-50/60 p-3 rounded-lg border text-xs">
                      <span className="text-[#1a0dab] font-bold block">{activePage.metaTitle || activePage.title}</span>
                      <span className="text-[#006621] text-[10px] block">/pages/{activePage.slug}</span>
                      <span className="text-[#545454] text-[11px] block">{activePage.metaDescription || '暂无描述。'}</span>
                    </div>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border rounded-xl p-12 text-center text-neutral-400 italic text-xs">
              无活动页面选项。
            </div>
          )}
        </div>

      </div>

      {/* CREATE NEW PAGE SLATE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Plus className="w-4 h-4 text-neutral-900" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">创建新的独立静态页面</h3>
            </div>
            
            {validationError && (
              <div className="bg-red-50 border border-red-150 text-red-600 text-[11px] p-2.5 rounded-lg">
                {validationError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">页面页面标题 Title *</label>
                <input
                  type="text"
                  placeholder="如：2026 秋冬尺寸测量表"
                  value={newPage.title}
                  onChange={(e) => setNewPage(prev => ({ ...prev, title: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">URL 标识 Slug (英文 - 连字符)</label>
                <input
                  type="text"
                  placeholder="如：sizing-matrix"
                  value={newPage.slug}
                  onChange={(e) => setNewPage(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none font-mono"
                />
              </div>

              <div className="flex flex-col font-sans">
                <label className="font-semibold mb-1 text-neutral-700">内置适配模板 Template</label>
                <select
                  value={newPage.template}
                  onChange={(e) => setNewPage(prev => ({ ...prev, template: e.target.value as StaticPage['template'] }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none bg-white"
                >
                  <option value="default">默认标准独立页 layout</option>
                  <option value="contact">联系咨询表单 (Contact form)</option>
                  <option value="landing-page">品牌长图活动页 (Landing grid)</option>
                  <option value="about-us">品牌故事集 (Heritage profiles)</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">基础内容 HTML Content</label>
                <textarea
                  rows={3}
                  placeholder="<p>填写初始页面文章正文...</p>"
                  value={newPage.content}
                  onChange={(e) => setNewPage(prev => ({ ...prev, content: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 font-mono text-[11px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 text-xs">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-3.5 py-1.8 text-xs border border-neutral-300 rounded-lg hover:bg-neutral-50 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-1.8 text-xs bg-black text-white rounded-lg hover:bg-neutral-800 cursor-pointer font-bold"
              >
                点击提交并发布
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
