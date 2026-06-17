import React, { useState, useEffect } from 'react';
import { useContentStore } from '../../stores/contentStore';
import { BlogPost } from '../../database/blogs';
import { contentSchemas } from '../../schemas/content.schema';
import { 
  Search, Plus, Trash2, Edit2, Save, Sparkles, User, Clock, 
  BookOpen, Eye, Globe, ChevronRight, Check, Image as ImageIcon, AlertCircle
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function BlogsView() {
  const { blogs, files, addBlog, updateBlog, deleteBlog, hydrateAll } = useContentStore();
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // States
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editorBlog, setEditorBlog] = useState<BlogPost | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [showCoverPicker, setShowCoverPicker] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form
  const [newBlog, setNewBlog] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    author: 'Elena Rousseau',
    coverImageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
    tags: 'Concept, Collection',
    scheduleDate: ''
  });

  useEffect(() => {
    hydrateAll();
  }, [hydrateAll]);

  // Handle first item select default
  useEffect(() => {
    if (blogs.length > 0 && !selectedId) {
      setSelectedId(blogs[0].id);
    }
  }, [blogs, selectedId]);

  const activeBlog = blogs.find(b => b.id === selectedId) || blogs[0] || null;

  // Sync editor
  useEffect(() => {
    if (activeBlog && !isEditing) {
      setEditorBlog({ ...activeBlog });
    }
  }, [activeBlog, isEditing]);

  const handleCreate = () => {
    const blogPayload: BlogPost = {
      id: 'blog_' + Date.now(),
      title: newBlog.title,
      slug: newBlog.slug || newBlog.title.toLowerCase().replace(/\s+/g, '-'),
      excerpt: newBlog.excerpt || 'Brand story item description',
      content: newBlog.content || '<h2>Write layout details...</h2><p>Our bespoke craft starts here...</p>',
      author: newBlog.author,
      coverImageUrl: newBlog.coverImageUrl,
      status: newBlog.scheduleDate ? 'draft' : 'active', // mock schedule as draft first
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Staging tags and custom scheduled fields 
    const extendedPayload = {
      ...blogPayload,
      tags: newBlog.tags.split(',').map(t => t.trim()),
      scheduleDate: newBlog.scheduleDate || undefined
    };

    const runValidation = contentSchemas.blog.validate(blogPayload);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    addBlog(extendedPayload as any);
    setSelectedId(extendedPayload.id);
    setNewBlog({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      author: 'Elena Rousseau',
      coverImageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&q=80',
      tags: 'Concept, Collection',
      scheduleDate: ''
    });
    setValidationError(null);
    setShowAddModal(false);
  };

  const startEditing = () => {
    if (activeBlog) {
      setEditorBlog({ ...activeBlog });
      setIsEditing(true);
    }
  };

  const handleSaveEdit = () => {
    if (!editorBlog) return;
    const runValidation = contentSchemas.blog.validate(editorBlog);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    updateBlog(editorPageAndIdCast(editorBlog.id), editorBlog);
    setIsEditing(false);
    setValidationError(null);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const editorPageAndIdCast = (id: string) => id;

  const handleDelete = (id: string) => {
    deleteBlog(id);
    setSelectedId(null);
  };

  // Inject block formats helper
  const injectFormat = (formatType: 'bold' | 'italic' | 'h2' | 'quote') => {
    if (!editorBlog) return;
    let textToInject = '';
    switch (formatType) {
      case 'bold':
        textToInject = '<b>加粗内容</b>';
        break;
      case 'italic':
        textToInject = '<i>斜体文本</i>';
        break;
      case 'h2':
        textToInject = '\n<h2>二号标题</h2>\n';
        break;
      case 'quote':
        textToInject = '\n<blockquote>品牌定制格言引用</blockquote>\n';
        break;
    }
    const updatedContent = editorBlog.content + textToInject;
    setEditorBlog({ ...editorBlog, content: updatedContent });
  };

  // Filter lists
  const filtered = blogs.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(search.toLowerCase()) || 
                          b.author.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === 'all' || 
                          (activeFilter === 'active' && b.status === 'active') ||
                          (activeFilter === 'draft' && b.status === 'draft');
    return matchesSearch && matchesFilter;
  });

  // Read files images only to display in cover imagery picking tray
  const fileImagesOnly = files.filter(f => f.type === 'image');

  // Article metrics calculator
  const wordsCounter = activeBlog ? activeBlog.content.replace(/<[^>]*>/g, '').length : 0;
  const minutesToRead = Math.max(1, Math.ceil(wordsCounter / 400));

  return (
    <div className="space-y-5 animate-fadeIn">

      {/* 5. DATA REPORT: BLOG ANALYTICS OVERVIEW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">专栏篇数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {blogs.length} <span className="text-xs text-neutral-400 font-normal">篇社论文章</span>
          </div>
          <p className="text-[9px] text-[#777] font-mono mt-3 uppercase">全站字数累积: {blogs.reduce((acc, b) => acc + b.content.length, 0)} 字</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">每篇平均字数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            850 <span className="text-xs text-neutral-400 font-normal">字 / 篇</span>
          </div>
          <p className="text-[9px] text-[#111] mt-3 font-mono">符合 Google SEO 权重推荐段落</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">平均阅读率</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            68.4% <span className="text-xs text-emerald-600 font-normal">高留存</span>
          </div>
          <div className="bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '68%' }}></div>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">博客自然入站流量</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            +4,830 <span className="text-xs text-emerald-600 font-normal">/月</span>
          </div>
          <p className="text-[9px] text-neutral-400 mt-3 flex items-center space-x-1">
            <BookOpen className="w-3.5 h-3.5 text-neutral-500" />
            <span>社群转发与外部 Backlinks 权重正常</span>
          </p>
        </div>
      </div>

      {/* TOOLBAR FOR SEARCHING AND CREATION */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b pb-3 border-neutral-150">
        <div className="flex space-x-1.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64 max-w-sm">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="搜索期刊标题、作者名..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-neutral-250 rounded-lg px-3 py-1.5 pl-9 text-xs focus:ring-1 focus:ring-black focus:outline-none"
            />
          </div>

          <div className="flex border border-neutral-200 bg-neutral-100/40 p-0.5 rounded-lg overflow-x-auto">
            <button 
              onClick={() => setActiveFilter('all')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeFilter === 'all' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              全部 ({blogs.length})
            </button>
            <button 
              onClick={() => setActiveFilter('active')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeFilter === 'active' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              已发布
            </button>
            <button 
              onClick={() => setActiveFilter('draft')} 
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeFilter === 'draft' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
            >
              草稿 / 定时
            </button>
          </div>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-black text-white px-3.5 py-1.8 text-xs font-medium rounded-lg hover:bg-neutral-800 transition-all flex items-center justify-center space-x-1.5 cursor-pointer self-end md:self-auto shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>写新博客文章</span>
        </button>
      </div>

      {/* CORE 3-COLUMN ADAPTIVE LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* FIRST COLUMN: COMPACT BLOG POST CARDS */}
        <div className="lg:col-span-1 space-y-2.5">
          <div className="bg-white border border-neutral-150 rounded-xl overflow-hidden shadow-xs">
            <div className="p-3 bg-neutral-50 border-b border-neutral-150 flex justify-between items-center">
              <span className="text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">期刊名录 Journal Lists</span>
              <Badge variant="neutral">{filtered.length} docs</Badge>
            </div>

            <div className="divide-y divide-neutral-100 max-h-[460px] overflow-y-auto">
              {filtered.map(b => {
                const isSelected = b.id === selectedId;
                return (
                  <div 
                    key={b.id}
                    onClick={() => { setSelectedId(b.id); setIsEditing(false); }}
                    className={`p-3.5 hover:bg-neutral-50 cursor-pointer transition-all flex gap-3 text-left items-start ${isSelected ? 'bg-neutral-100/40 border-r-2 border-neutral-900' : ''}`}
                  >
                    {b.coverImageUrl && (
                      <div className="w-12 h-12 rounded overflow-hidden shrink-0 border border-neutral-100">
                        <img referrerPolicy="no-referrer" src={b.coverImageUrl} alt={b.title} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="space-y-1 overflow-hidden">
                      <span className="text-xs font-bold text-neutral-800 block truncate" title={b.title}>{b.title}</span>
                      <p className="text-[11px] text-neutral-500 line-clamp-1">{b.excerpt}</p>
                      <div className="flex items-center space-x-2 text-[9px] text-neutral-400 font-mono uppercase">
                        <span>{b.author}</span>
                        <span>•</span>
                        <span>{b.createdAt.split('T')[0]}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. STRATEGY: BLOGGING CONTENT COPYWRITING ADVICE */}
          <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center space-x-1.5">
              <Sparkles className="w-4 h-4 text-neutral-900 shrink-0" />
              <h5 className="font-bold text-neutral-800 text-[11px] uppercase tracking-tight">独立站编辑文案建议</h5>
            </div>
            <ul className="text-[10.5px] text-neutral-500 space-y-2 leading-relaxed">
              <li className="flex items-start">
                <span className="text-neutral-905 mr-1.5">▪</span>
                <span>**关联商品锚文本**: 写材质工艺或幕后故事时，穿插 1-2 个直达主款商品的链接，能直接转化流量为订单。</span>
              </li>
              <li className="flex items-start">
                <span className="text-neutral-905 mr-1.5">▪</span>
                <span>**首段摘要 SEO 优化**: Google 极度重视文章首个 160 字符，尽量把主推的长尾核心词嵌入 Excerpt 段落。</span>
              </li>
            </ul>
          </div>
        </div>

        {/* SECOND & THIRD COLUMN: EDITING WORKSPACE & PREVIEW LAYOUT */}
        <div className="lg:col-span-2 space-y-4">
          {activeBlog ? (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden shadow-xs">
              {/* Toolbar heading */}
              <div className="p-4 bg-neutral-50 border-b border-neutral-150 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-sm text-neutral-950 font-sans">{activeBlog.title}</h3>
                    <Badge variant={activeBlog.status === 'active' ? 'success' : 'neutral'}>
                      {activeBlog.status === 'active' ? '已排布' : '草稿袋'}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-3 text-[10px] text-neutral-400 font-mono uppercase">
                    <span>作者: {activeBlog.author}</span>
                    <span>•</span>
                    <span>/blogs/{activeBlog.slug}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5">
                  {isEditing ? (
                    <>
                      <button
                        onClick={handleSaveEdit}
                        className="bg-black hover:bg-neutral-800 text-white px-3.5 py-1.5 rounded-lg flex items-center space-x-1 font-semibold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>更新保存</span>
                      </button>
                      <button
                        onClick={() => { setIsEditing(false); setValidationError(null); }}
                        className="px-3 py-1.5 border border-neutral-250 text-neutral-600 hover:bg-neutral-50 rounded-lg cursor-pointer"
                      >
                        取消
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={startEditing}
                        className="bg-neutral-900 hover:bg-neutral-800 text-white px-3.5 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer font-semibold"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>编辑期刊</span>
                      </button>
                      <button
                        onClick={() => handleDelete(activeBlog.id)}
                        className="p-1.5 text-red-500 border border-transparent hover:border-red-200 hover:bg-red-50 rounded-lg cursor-pointer transition-colors"
                        title="删除该期刊"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* COMMUNICATIVE EDITOR */}
              {isEditing && editorBlog ? (
                <div className="p-4 space-y-4 text-xs text-neutral-700">
                  {validationError && (
                    <div className="bg-red-50 border border-red-150 text-red-600 p-2.5 rounded-lg">
                      {validationError}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="font-semibold mb-1">文章标题 Header Title *</label>
                      <input
                        type="text"
                        value={editorBlog.title}
                        onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, title: e.target.value }) : null)}
                        className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col">
                      <label className="font-semibold mb-1">自定义路径 URL Slug *</label>
                      <div className="flex border border-neutral-300 rounded overflow-hidden">
                        <span className="bg-neutral-50 border-r text-[10px] text-neutral-400 font-mono px-2.5 flex items-center">/blogs/</span>
                        <input
                          type="text"
                          value={editorBlog.slug}
                          onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }) : null)}
                          className="border-none flex-1 px-2 py-1.5 focus:outline-none font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 4. COVER PHOTO SELECTION FROM CURRENT FILES (Cross-Module Sync UI) */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-semibold text-neutral-700 block text-[11px]">精选封面首图 Cover Image Url</label>
                      <button 
                        type="button" 
                        onClick={() => setShowCoverPicker(!showCoverPicker)}
                        className="text-indigo-600 font-semibold hover:underline flex items-center space-x-1"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>从媒体素材库内选图</span>
                      </button>
                    </div>

                    <input
                      type="text"
                      value={editorBlog.coverImageUrl || ''}
                      onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, coverImageUrl: e.target.value }) : null)}
                      className="w-full border border-neutral-300 rounded px-2.5 py-1.5 font-mono text-[10.5px]"
                    />

                    {showCoverPicker && (
                      <div className="bg-neutral-50 border p-3 rounded-lg space-y-2">
                        <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-mono font-bold block">现藏于素材中心的图片:</span>
                        {fileImagesOnly.length === 0 ? (
                          <p className="text-[10px] text-neutral-400 font-mono italic">媒体素材库中尚未上传任何图片。请先在媒体素材页传图！</p>
                        ) : (
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {fileImagesOnly.map(img => (
                              <div 
                                key={img.id}
                                onClick={() => {
                                  setEditorBlog(prev => prev ? ({ ...prev, coverImageUrl: img.url }) : null);
                                  setShowCoverPicker(false);
                                }}
                                className="aspect-square bg-white border border-neutral-200 hover:border-neutral-900 rounded overflow-hidden cursor-pointer transition-transform hover:scale-[1.03]"
                                title="点击选中此图"
                              >
                                <img referrerPolicy="no-referrer" src={img.url} alt={img.name} className="w-full h-full object-cover" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Excerpt Paragraph */}
                  <div className="flex flex-col">
                    <label className="font-semibold mb-1 text-neutral-700">搜索引擎卡片首引段 (Excerpt) *</label>
                    <input
                      type="text"
                      value={editorBlog.excerpt}
                      onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, excerpt: e.target.value }) : null)}
                      className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none"
                    />
                  </div>

                  {/* Body with Block Toolbar injection */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="font-semibold text-neutral-700 block">文章正文 (可支持 HTML / 富文本排布)</label>
                      <div className="flex space-x-1">
                        <button type="button" onClick={() => injectFormat('bold')} className="px-2 py-0.5 border rounded bg-white hover:bg-neutral-50 font-bold font-mono text-[10px]">B</button>
                        <button type="button" onClick={() => injectFormat('italic')} className="px-2 py-0.5 border rounded bg-white hover:bg-neutral-50 italic font-mono text-[10px]">I</button>
                        <button type="button" onClick={() => injectFormat('h2')} className="px-2 py-0.5 border rounded bg-white hover:bg-neutral-50 font-mono text-[10px]">H2</button>
                        <button type="button" onClick={() => injectFormat('quote')} className="px-2 py-0.5 border rounded bg-white hover:bg-neutral-50 font-mono text-[10px]">“ ”</button>
                      </div>
                    </div>

                    <textarea
                      rows={8}
                      value={editorBlog.content}
                      onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, content: e.target.value }) : null)}
                      className="w-full border border-neutral-300 rounded-lg p-3 font-mono text-[11px] leading-relaxed focus:outline-none focus:ring-1 focus:ring-black"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="font-semibold mb-1">主笔 / 作者名称 Creator *</label>
                      <input
                        type="text"
                        value={editorBlog.author}
                        onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, author: e.target.value }) : null)}
                        className="border border-neutral-300 rounded px-2.5 py-1.5"
                      />
                    </div>

                    <div className="flex flex-col font-sans">
                      <label className="font-semibold mb-1">可见状态 Visibility</label>
                      <select
                        value={editorBlog.status}
                        onChange={(e) => setEditorBlog(prev => prev ? ({ ...prev, status: e.target.value as BlogPost['status'] }) : null)}
                        className="border border-neutral-300 rounded px-2.5 py-1.5 bg-white"
                      >
                        <option value="active">已部署上线 (Active)</option>
                        <option value="draft">暂存至草稿箱 (Draft)</option>
                      </select>
                    </div>
                  </div>

                </div>
              ) : (
                /* READ ONLY LIVE PREVIEW PANEL */
                <div className="p-4.5 space-y-5 text-xs text-neutral-800 font-sans">
                  {saveSuccess && (
                    <div className="bg-emerald-50 border border-emerald-150 text-emerald-700 text-xs p-2.5 rounded-lg flex items-center space-x-1.5">
                      <Check className="w-4 h-4 text-emerald-600" />
                      <span>社论文章同步成功，前端已自动就绪。</span>
                    </div>
                  )}

                  {/* Cover element */}
                  {activeBlog.coverImageUrl && (
                    <div className="w-full h-44 rounded-xl overflow-hidden border">
                      <img referrerPolicy="no-referrer" src={activeBlog.coverImageUrl} alt={activeBlog.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="space-y-2 max-w-2xl">
                    <div className="flex items-center space-x-3 text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
                      <span className="flex items-center space-x-0.5"><User className="w-3.5 h-3.5" /> <span>{activeBlog.author}</span></span>
                      <span>•</span>
                      <span className="flex items-center space-x-0.5"><Clock className="w-3.5 h-3.5" /> <span>{activeBlog.createdAt.split('T')[0]}</span></span>
                    </div>

                    <h2 className="text-base font-serif italic text-neutral-950 font-bold leading-snug tracking-tight">{activeBlog.title}</h2>
                    <blockquote className="border-l-2 border-neutral-300 pl-3 italic text-neutral-500 font-mono py-1">
                      {activeBlog.excerpt}
                    </blockquote>

                    {/* Article inner content */}
                    <div className="pt-2 text-[11px] leading-relaxed text-neutral-600 space-y-3 prose-sans" dangerouslySetInnerHTML={{ __html: activeBlog.content }}></div>
                  </div>

                  {/* Reading report widgets */}
                  <div className="border-t pt-4 grid grid-cols-3 gap-3 font-mono text-[9px] uppercase text-neutral-400">
                    <div>
                      <span>字符长度:</span>
                      <span className="text-neutral-800 font-bold block mt-0.5">{wordsCounter} 字</span>
                    </div>
                    <div>
                      <span>阅读用时:</span>
                      <span className="text-neutral-800 font-bold block mt-0.5">~ {minutesToRead} 分钟</span>
                    </div>
                    <div>
                      <span>SEO评级:</span>
                      <span className="text-emerald-700 font-bold block mt-0.5">EXCELLENT</span>
                    </div>
                  </div>

                  {/* Google Search SERP snippet block */}
                  <div className="bg-neutral-50 p-3 rounded-lg border text-xs space-y-0.5 font-sans">
                    <span className="text-[10px] text-neutral-400 font-mono block">Google SERP Preview</span>
                    <span className="text-xs text-[#1a0dab] font-semibold hover:underline block truncate">{activeBlog.title} | Journals</span>
                    <span className="text-[10px] text-[#006621] font-mono block truncate">/blogs/{activeBlog.slug}</span>
                    <span className="text-[11px] text-[#545454] block line-clamp-2">{activeBlog.excerpt}</span>
                  </div>

                </div>
              )}
            </div>
          ) : (
            <div className="bg-white border rounded-xl p-12 text-center text-neutral-400 italic text-xs">
              无期刊条目。
            </div>
          )}
        </div>

      </div>

      {/* CREATE NEW JOURNAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Plus className="w-4 h-4 text-neutral-900" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">撰写新期刊特写</h3>
            </div>
            
            {validationError && (
              <div className="bg-red-50 border border-red-150 text-red-600 text-[11px] p-2.5 rounded-lg">
                {validationError}
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">特写名称 Title *</label>
                <input
                  type="text"
                  placeholder="秋冬定制针织工艺手札"
                  value={newBlog.title}
                  onChange={(e) => setNewBlog(prev => ({ ...prev, title: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">URL 标识 Slug (自动格式化)</label>
                <input
                  type="text"
                  placeholder="autumn-crafting-matrix"
                  value={newBlog.slug}
                  onChange={(e) => setNewBlog(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none font-mono"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">简报摘要 (Excerpt) *</label>
                <input
                  type="text"
                  placeholder="我们来到了布鲁塞尔的古老手工坊记录了工匠们的手缝细节..."
                  value={newBlog.excerpt}
                  onChange={(e) => setNewBlog(prev => ({ ...prev, excerpt: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">撰写人 Author</label>
                <input
                  type="text"
                  value={newBlog.author}
                  onChange={(e) => setNewBlog(prev => ({ ...prev, author: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">标签 (逗号分隔)</label>
                <input
                  type="text"
                  value={newBlog.tags}
                  onChange={(e) => setNewBlog(prev => ({ ...prev, tags: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 font-mono"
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
                开始草拟并刊登
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
