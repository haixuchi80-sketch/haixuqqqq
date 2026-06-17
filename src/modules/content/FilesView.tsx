import React, { useState, useEffect } from 'react';
import { useContentStore } from '../../stores/contentStore';
import { AssetFile } from '../../database/files';
import { contentSchemas } from '../../schemas/content.schema';
import { 
  Search, Plus, Trash2, Image, FileText, Video, Eye, 
  UploadCloud, Copy, Check, Info, Sparkles, Filter, Grid, List, AlertTriangle
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function FilesView() {
  const { files, addFile, updateFile, deleteFile, hydrateAll } = useContentStore();
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'image' | 'video' | 'document'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // Modals & Actions
  const [showAddModal, setShowAddModal] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  // New File Form
  const [newFile, setNewFile] = useState({
    name: '',
    url: '',
    type: 'image' as AssetFile['type'],
    size: '150 KB'
  });

  useEffect(() => {
    hydrateAll();
  }, [hydrateAll]);

  // Handle select first item on load if none selected
  useEffect(() => {
    if (files.length > 0 && !selectedId) {
      setSelectedId(files[0].id);
    }
  }, [files, selectedId]);

  const selectedFile = files.find(f => f.id === selectedId) || files[0] || null;

  const handleCreate = () => {
    const filePayload: AssetFile = {
      id: 'file_' + Date.now(),
      name: newFile.name || 'unnamed_asset.jpg',
      url: newFile.url || 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80',
      type: newFile.type,
      size: newFile.size,
      mimeType: newFile.type === 'image' ? 'image/jpeg' : newFile.type === 'video' ? 'video/mp4' : 'application/pdf',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Staging addition of Mock Alt Tag and placements for rich interaction
    const extendedPayload = {
      ...filePayload,
      alt: 'Bespoke brand media file description',
      useCase: 'Product Detail Theme Section'
    };

    const runValidation = contentSchemas.file.validate(filePayload);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    addFile(extendedPayload as any);
    setSelectedId(extendedPayload.id);
    setNewFile({ name: '', url: '', type: 'image', size: '150 KB' });
    setValidationError(null);
    setShowAddModal(false);
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const ShopifyMockNames = [
      'wool_sweater_campaign_detail.webp',
      'spring_collection_video_hq.mp4',
      'size_charts_international.pdf',
      'cashmere_fabric_surface.webp'
    ];
    const pickedName = ShopifyMockNames[Math.floor(Math.random() * ShopifyMockNames.length)];
    const detectedType: AssetFile['type'] = pickedName.endsWith('mp4') ? 'video' : pickedName.endsWith('pdf') ? 'document' : 'image';

    const filePayload = {
      id: 'file_' + Date.now(),
      name: pickedName,
      url: detectedType === 'image' 
        ? 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80'
        : detectedType === 'video'
        ? 'https://www.w3schools.com/html/mov_bbb.mp4'
        : 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
      type: detectedType,
      size: detectedType === 'image' ? '320 KB' : detectedType === 'video' ? '4.8 MB' : '120 KB',
      mimeType: detectedType === 'image' ? 'image/webp' : detectedType === 'video' ? 'video/mp4' : 'application/pdf',
      status: 'active' as const,
      alt: 'Bespoke ' + pickedName.replace(/_/g, ' ').replace(/\.[a-z0-9]+$/, ''),
      useCase: 'Hero Showcase Carousel',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    addFile(filePayload);
    setSelectedId(filePayload.id);
  };

  const copyLink = (id: string, url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  // Filter & Search Logics
  const filtered = files.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || 
                          (f as any).alt?.toLowerCase().includes(search.toLowerCase());
    const matchesTab = activeTab === 'all' || f.type === activeTab;
    return matchesSearch && matchesTab;
  });

  // Calculate Data Reports Stats
  const totalCount = files.length;
  const imageCount = files.filter(f => f.type === 'image').length;
  const videoCount = files.filter(f => f.type === 'video').length;
  const documentCount = files.filter(f => f.type === 'document').length;
  
  // Calculate size in MB representation roughly
  const estimatedSize = files.reduce((acc, f) => {
    const rawVal = parseFloat(f.size);
    if (f.size.includes('MB')) return acc + rawVal;
    return acc + (rawVal / 1024);
  }, 0).toFixed(2);

  // Missing Alt Text counter
  const missingAltsCount = files.filter(f => f.type === 'image' && !(f as any).alt).length;

  return (
    <div className="space-y-5 animate-fadeIn">
      
      {/* 5. DATA REPORT: STORAGE & SECTIONS INDEX */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">存储容量 Quota</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight flex items-baseline space-x-1">
            <span>{estimatedSize} MB</span>
            <span className="text-[10px] text-neutral-400 font-normal">/ 10 GB limit</span>
          </div>
          <div className="w-full bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-neutral-900 h-full rounded-full" style={{ width: `${Math.min(100, (parseFloat(estimatedSize) / 1024) * 100)}%` }}></div>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">媒体库资产</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {totalCount} <span className="text-xs text-neutral-400 font-normal">个文件已就绪</span>
          </div>
          <div className="flex items-center space-x-3 text-[10px] text-neutral-500 font-mono mt-3.5">
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>图片: {imageCount}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span className="w-2 h-2 rounded-full bg-amber-500"></span>
              <span>视频: {videoCount}</span>
            </span>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">带宽使用率</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            18.4% <span className="text-xs text-emerald-600 font-normal">稳定 (CDN)</span>
          </div>
          <div className="text-[10px] text-neutral-450 mt-4 leading-none">最近 30 天消耗流量: 48.2 GB</div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">SEO 优化指数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {missingAltsCount === 0 ? '100分' : `${Math.max(0, 100 - missingAltsCount * 15)}分`}
          </div>
          <div className="text-[10px] text-neutral-500 mt-3 flex items-center space-x-1">
            <AlertTriangle className={`w-3.5 h-3.5 shrink-0 ${missingAltsCount > 0 ? 'text-amber-500' : 'text-emerald-500'}`} />
            <span className="truncate">{missingAltsCount > 0 ? `${missingAltsCount} 张图片缺失替代文本(Alt)` : '所有图片完美配置 alt'}</span>
          </div>
        </div>
      </div>

      {/* SEARCH AND ACTION HEADERS */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 border-b border-neutral-150 pb-3">
        {/* Navigation tabs */}
        <div className="flex border border-neutral-200 bg-neutral-100/40 p-0.5 rounded-lg overflow-x-auto w-full md:w-auto">
          <button 
            onClick={() => setActiveTab('all')} 
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeTab === 'all' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            全部 ({totalCount})
          </button>
          <button 
            onClick={() => setActiveTab('image')} 
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeTab === 'image' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            图片 ({imageCount})
          </button>
          <button 
            onClick={() => setActiveTab('video')} 
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeTab === 'video' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            视频 ({videoCount})
          </button>
          <button 
            onClick={() => setActiveTab('document')} 
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all cursor-pointer ${activeTab === 'document' ? 'bg-white shadow-xs text-neutral-900' : 'text-neutral-500 hover:text-neutral-700'}`}
          >
            文档 ({documentCount})
          </button>
        </div>

        {/* View toggles & Search */}
        <div className="flex items-center space-x-2 w-full md:w-auto justify-end">
          <div className="relative flex-1 md:w-64 max-w-md">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="搜索资产或描述..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white border border-neutral-250 rounded-lg px-3 py-1.5 pl-9 text-xs focus:ring-1 focus:ring-black focus:outline-none"
            />
          </div>

          <div className="border border-neutral-200 rounded-lg p-0.5 flex bg-neutral-50 shrink-0">
            <button 
              onClick={() => setViewMode('grid')} 
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'grid' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-400'}`}
              title="网格视图"
            >
              <Grid className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => setViewMode('list')} 
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${viewMode === 'list' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-400'}`}
              title="列表视图"
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="bg-black hover:bg-neutral-800 text-white px-3.5 py-1.8 text-xs font-medium rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>添加文件</span>
          </button>
        </div>
      </div>

      {/* DRAG & DROP AREA */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleFileDrop}
        className={`border border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
          dragOver ? 'border-neutral-900 bg-neutral-100/50' : 'border-neutral-250 bg-neutral-50/20 hover:border-neutral-400'
        }`}
        onClick={handleFileDrop}
      >
        <UploadCloud className={`w-8 h-8 ${dragOver ? 'text-neutral-900' : 'text-neutral-450'} mb-2`} />
        <p className="text-xs font-semibold text-neutral-800">拖拽文件到此处，或点击这里进行模拟上传</p>
        <p className="text-[10px] text-neutral-400 font-mono mt-1">支持 WebP, PNG, JPG, MP4 视频，且直接同步阿里云 / Shopify CDN 节点</p>
      </div>

      {/* CORE 3-COLUMN ADAPTIVE LAYOUT (FILES BENTO GRID + PREVIEW DETAILS PANEL) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* LEFT & MID: FILE COLLECTION */}
        <div className="lg:col-span-2 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white border rounded-xl p-12 text-center text-neutral-400 italic text-xs">
              未能找到匹配的素材资源。请上传新素材！
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {filtered.map(f => {
                const isSelected = f.id === selectedId;
                return (
                  <div 
                    key={f.id} 
                    onClick={() => setSelectedId(f.id)}
                    className={`bg-white border rounded-xl overflow-hidden group shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-all flex flex-col justify-between cursor-pointer ${
                      isSelected ? 'border-neutral-900 ring-1 ring-neutral-900' : 'border-neutral-200 hover:border-neutral-350'
                    }`}
                  >
                    {/* Media Thumbnail */}
                    <div className="bg-neutral-50 aspect-square select-none flex items-center justify-center relative overflow-hidden">
                      {f.type === 'image' ? (
                        <img referrerPolicy="no-referrer" src={f.url} alt={f.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300" />
                      ) : f.type === 'video' ? (
                        <div className="flex flex-col items-center space-y-1">
                          <Video className="w-6 h-6 text-neutral-450" />
                          <span className="text-[8px] text-neutral-400 font-mono">MP4 VIDEO</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center space-y-1">
                          <FileText className="w-6 h-6 text-neutral-450" />
                          <span className="text-[8px] text-neutral-400 font-mono">PDF DOCUMENT</span>
                        </div>
                      )}
                    </div>

                    {/* Metadata summary info */}
                    <div className="p-3 border-t border-neutral-100 bg-white">
                      <div className="truncate">
                        <span className="text-[11px] font-bold text-neutral-800 block truncate" title={f.name}>{f.name}</span>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[9px] text-neutral-450 font-mono font-medium">{f.size}</span>
                          <span className="text-[9px] text-neutral-450 font-mono uppercase bg-neutral-100 px-1 py-0.2 rounded font-semibold">{f.type}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* LIST VIEW TABLE MODE */
            <div className="bg-white border border-neutral-150 rounded-xl overflow-hidden shadow-xs">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-50 px-4 py-2 border-b border-neutral-150 text-[10px] font-mono text-neutral-400 uppercase tracking-widest">
                    <th className="p-3 pl-4">预览 Media</th>
                    <th className="p-3">资产名称 Name</th>
                    <th className="p-3">类型 Type</th>
                    <th className="p-3">体积 Size</th>
                    <th className="p-3 text-right pr-4">操作 Options</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {filtered.map(f => {
                    const isSelected = f.id === selectedId;
                    return (
                      <tr 
                        key={f.id} 
                        onClick={() => setSelectedId(f.id)}
                        className={`hover:bg-neutral-50 transition-colors cursor-pointer ${isSelected ? 'bg-neutral-100/40 font-semibold' : ''}`}
                      >
                        <td className="p-3 pl-4">
                          <div className="w-10 h-10 bg-neutral-50 border rounded-lg overflow-hidden flex items-center justify-center">
                            {f.type === 'image' ? (
                              <img referrerPolicy="no-referrer" src={f.url} alt={f.name} className="w-full h-full object-cover" />
                            ) : f.type === 'video' ? (
                              <Video className="w-4 h-4 text-neutral-400" />
                            ) : (
                              <FileText className="w-4 h-4 text-neutral-400" />
                            )}
                          </div>
                        </td>
                        <td className="p-3 max-w-xs">
                          <span className="text-neutral-900 font-medium block truncate" title={f.name}>{f.name}</span>
                          <span className="text-[9px] text-neutral-400 font-mono block truncate">{(f as any).alt || '暂无 alt 替代文本'}</span>
                        </td>
                        <td className="p-3 text-neutral-500 font-mono uppercase text-[10px]">{f.type}</td>
                        <td className="p-3 text-neutral-500 font-mono text-[10px]">{f.size}</td>
                        <td className="p-3 text-right pr-4" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end space-x-1.5">
                            <button 
                              onClick={() => copyLink(f.id, f.url)} 
                              className="p-1 px-2 hover:bg-neutral-100 rounded text-neutral-500 cursor-pointer transition-colors"
                              title="复制链接"
                            >
                              {copiedId === f.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                            <button 
                              onClick={() => deleteFile(f.id)} 
                              className="p-1 text-red-500 hover:bg-red-50 hover:text-red-700 rounded transition-colors cursor-pointer"
                              title="删除素材"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* 6. STRATEGY SUGGESTIONS (媒体优化策略推荐) */}
          <div className="bg-white border border-neutral-150 rounded-xl p-4.5 shadow-[0_1px_2.5px_rgba(0,0,0,0.02)] space-y-3.5">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-neutral-900" />
              <h4 className="font-bold text-neutral-900 font-sans text-xs uppercase tracking-tight">媒体资源优化 & 独立站 SEO 改进策略</h4>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-neutral-600">
              <div className="border-l-2 border-neutral-200 pl-3 space-y-1">
                <span className="font-bold text-neutral-800 block text-[11px]">⚡ 图像加载体积控制建议</span>
                <p className="text-[11px] text-neutral-500">主视觉 Banner 不要超过 400KB，商品详情切图控制在 100-150KB 范围。优先将 PNG / JPG 素材一键转成 **WebP**，平均能减少 70% 宽带支出，大幅提升 Google LCP 测速评分。</p>
              </div>

              <div className="border-l-2 border-neutral-200 pl-3 space-y-1">
                <span className="font-bold text-neutral-800 block text-[11px]">🏷️ 全局 Alt 图像无障碍标签审计</span>
                <p className="text-[11px] text-neutral-500">搜索引擎爬虫无法识别图像像素，填写 Alt 描述能直接让你的商品页面更容易被 Google Images 关键词索引和展示，提升 15-20% 的自然 SEO 汇聚流量。</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: PREVIEW DETAILS DYNAMIC PANEL (Classic 3-Column Aesthetic) */}
        <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.03)] h-fit space-y-4">
          <div>
            <h4 className="font-bold text-neutral-900 font-sans uppercase text-[11px] tracking-wider mb-0.5">资产精细控制面板 Details</h4>
            <p className="text-[10px] text-neutral-400 font-mono leading-relaxed">Shopify 精准资产面板。可以自定义 Alt 标签并分配系统内的资源块引用。</p>
          </div>

          {selectedFile ? (
            <div className="space-y-4 text-xs">
              {/* Media Preview Box */}
              <div className="bg-neutral-50 border border-neutral-150 rounded-lg overflow-hidden flex items-center justify-center p-2.5 min-h-[140px] max-h-[220px] relative">
                {selectedFile.type === 'image' ? (
                  <img referrerPolicy="no-referrer" src={selectedFile.url} alt={selectedFile.name} className="max-w-full max-h-[180px] object-contain rounded" />
                ) : selectedFile.type === 'video' ? (
                  <video src={selectedFile.url} controls className="max-w-full max-h-[180px] rounded" />
                ) : (
                  <div className="flex flex-col items-center space-y-2 py-4">
                    <FileText className="w-10 h-10 text-neutral-400" />
                    <span className="text-[10px] text-neutral-500 font-mono uppercase font-bold">{selectedFile.mimeType}</span>
                  </div>
                )}

                {/* Warning indicator for large files */}
                {parseFloat(selectedFile.size) > 500 && selectedFile.type === 'image' && (
                  <div className="absolute bottom-2 left-2 bg-amber-50 text-amber-700 text-[9px] px-2 py-0.5 border border-amber-200 rounded flex items-center space-x-1">
                    <AlertTriangle className="w-3 h-3 text-amber-500" />
                    <span>建议压缩素材</span>
                  </div>
                )}
              </div>

              {/* Technical definitions list */}
              <div className="bg-neutral-50/50 border border-neutral-100 p-3 rounded-lg space-y-2 font-mono text-[10px]">
                <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                  <span className="text-neutral-400">文件 ID:</span>
                  <span className="text-neutral-700 font-semibold">{selectedFile.id}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 pb-1.5 truncate">
                  <span className="text-neutral-400 shrink-0">文件名称:</span>
                  <span className="text-neutral-700 font-semibold truncate ml-2 text-right" title={selectedFile.name}>{selectedFile.name}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                  <span className="text-neutral-400">资源格式:</span>
                  <span className="text-neutral-700 font-semibold uppercase">{selectedFile.mimeType}</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 pb-1.5">
                  <span className="text-neutral-400">文件大小:</span>
                  <span className={`font-semibold ${parseFloat(selectedFile.size) > 500 && selectedFile.type === 'image' ? 'text-amber-600' : 'text-neutral-700'}`}>{selectedFile.size}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-400">上传时间:</span>
                  <span className="text-neutral-700 font-semibold">{selectedFile.createdAt.split('T')[0] || 'Recently'}</span>
                </div>
              </div>

              {/* Interactive Alt Tag modification */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-700 block text-[11px] flex items-center justify-between">
                  <span>图像替代文本 (Alt Text) *</span>
                  <span className="text-[10px] text-neutral-400 font-normal">对 SEO 及读屏器极其关键</span>
                </label>
                <input
                  type="text"
                  placeholder="例：秋季羊绒针织衫深色特写"
                  value={(selectedFile as any).alt || ''}
                  onChange={(e) => updateFile(selectedFile.id, { alt: e.target.value } as any)}
                  className="w-full border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black text-[11px]"
                />
              </div>

              {/* Simulated active application placements locator */}
              <div className="space-y-1.5">
                <label className="font-semibold text-neutral-700 block text-[11px]">引用该媒体的组件 Placements</label>
                <div className="bg-neutral-50 px-2.5 py-2 border rounded-md flex items-center justify-between">
                  <span className="text-[11px] font-medium text-neutral-800">{(selectedFile as any).useCase || '首页背景主轮播 Banner'}</span>
                  <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-150 px-1.5 py-0.2 rounded uppercase font-semibold">Live 使用中</span>
                </div>
              </div>

              {/* Actions row: Copy & Remove */}
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => copyLink(selectedFile.id, selectedFile.url)}
                  className="flex-1 bg-[#111111] hover:bg-neutral-800 text-white rounded-lg py-1.8 font-medium cursor-pointer flex items-center justify-center space-x-1.5 transition-colors text-[11px]"
                >
                  {copiedId === selectedFile.id ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已复制 CDN 链接</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>复制 CDN 链接</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => deleteFile(selectedFile.id)}
                  className="border border-neutral-250 text-red-600 hover:bg-neutral-50 p-2 rounded-lg cursor-pointer transition-colors"
                  title="彻底删除文件"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <p className="text-center font-mono text-neutral-400 py-10">请选择一个资产以查看详细控制面板。</p>
          )}

        </div>
      </div>

      {/* REGISTER MANUAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Plus className="w-4 h-4 text-neutral-900" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">关联网络文件 / 媒体链接</h3>
            </div>
            
            {validationError && (
              <div className="bg-red-50 border border-red-150 text-red-600 text-[11px] p-2.5 rounded-lg font-mono">
                {validationError}
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">资源文件名称 *</label>
                <input
                  type="text"
                  placeholder="例如: brussels_winter_coat.webp"
                  value={newFile.name}
                  onChange={(e) => setNewFile(prev => ({ ...prev, name: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">绝对可访问 URL 链接 *</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newFile.url}
                  onChange={(e) => setNewFile(prev => ({ ...prev, url: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black font-mono text-[10px]"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">文件媒体类型 Type</label>
                <select
                  value={newFile.type}
                  onChange={(e) => setNewFile(prev => ({ ...prev, type: e.target.value as AssetFile['type'] }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black"
                >
                  <option value="image">视觉图片 (Image - png, webp, jpg)</option>
                  <option value="video">视频素材 (Video - mp4, webm)</option>
                  <option value="document">文档参考 (Document - pdf, csv)</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">文件预估大小 Size</label>
                <input
                  type="text"
                  placeholder="例如: 240 KB"
                  value={newFile.size}
                  onChange={(e) => setNewFile(prev => ({ ...prev, size: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black font-mono"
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
                className="px-4 py-1.8 text-xs bg-black text-white rounded-lg hover:bg-neutral-800 cursor-pointer text-center font-semibold"
              >
                创建注册资产
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
