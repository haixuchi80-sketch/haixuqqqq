import React, { useState, useEffect } from 'react';
import { useContentStore } from '../../stores/contentStore';
import { NavigationMenu, NavigationItem } from '../../database/navigation';
import { contentSchemas } from '../../schemas/content.schema';
import { 
  Search, Plus, Trash2, MoveDown, MoveUp, Link as LinkIcon, 
  Map, Compass, HelpCircle, Check, ArrowRight, CornerDownRight, Sparkles, AlertTriangle
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function NavigationView() {
  const { navigation, pages, blogs, addNavigation, updateNavigation, deleteNavigation, hydrateAll } = useContentStore();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showAddMenuModal, setShowAddMenuModal] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Selector presets
  const [resourceType, setResourceType] = useState<string>('custom');

  // Input states
  const [newMenu, setNewMenu] = useState({
    title: '',
    handle: ''
  });

  const [newLink, setNewLink] = useState({
    label: '',
    url: '/',
    level: 0 // 0: level 1 main, 1: level 2 sub, 2: level 3 child
  });

  useEffect(() => {
    hydrateAll();
  }, [hydrateAll]);

  // Adjust active menu ID as default
  useEffect(() => {
    if (navigation.length > 0 && !activeMenuId) {
      setActiveMenuId(navigation[0].id);
    }
  }, [navigation, activeMenuId]);

  const activeMenu = navigation.find(n => n.id === activeMenuId) || navigation[0] || null;

  const handleCreateMenu = () => {
    const payload: NavigationMenu = {
      id: 'nav_' + Date.now(),
      title: newMenu.title,
      handle: newMenu.handle || newMenu.title.toLowerCase().replace(/\s+/g, '-'),
      status: 'active',
      items: [
        { id: 'item_init_1', label: '首页 Home', url: '/' }
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const runValidation = contentSchemas.navigation.validate(payload);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    addNavigation(payload);
    setActiveMenuId(payload.id);
    setNewMenu({ title: '', handle: '' });
    setValidationError(null);
    setShowAddMenuModal(false);
  };

  // Automated link resolver based on selection
  const handleResourceTypeChange = (type: string) => {
    setResourceType(type);
    let resolvedUrl = '/';
    let labelName = '';

    switch (type) {
      case 'root':
        resolvedUrl = '/';
        labelName = '首页 Home';
        break;
      case 'products':
        resolvedUrl = '/products';
        labelName = '全部商品 Products';
        break;
      case 'collections':
        resolvedUrl = '/collections';
        labelName = '甄选系列 Collections';
        break;
      case 'blog':
        resolvedUrl = '/blog';
        labelName = '手札社论 Journal';
        break;
      case 'about':
        resolvedUrl = '/pages/about-us';
        labelName = '品牌历史 History';
        break;
      case 'sizing':
        resolvedUrl = '/pages/sizing-guides';
        labelName = '尺码指南 Sizing';
        break;
      default:
        resolvedUrl = '';
        labelName = '';
    }

    setNewLink(prev => ({
      ...prev,
      url: resolvedUrl,
      label: labelName || prev.label
    }));
  };

  const handleAddLinkToActiveMenu = () => {
    if (!activeMenu) return;
    if (!newLink.label.trim()) {
      alert('菜单链接名称不能为空！');
      return;
    }

    const brandNewItem = {
      id: 'item_' + Date.now(),
      label: newLink.label,
      url: newLink.url || '/',
      level: newLink.level
    };

    const updatedItems = [...activeMenu.items, brandNewItem];
    updateNavigation(activeMenu.id, { items: updatedItems });
    setNewLink({ label: '', url: '/', level: 0 });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 1500);
  };

  const handleDeleteLink = (itemId: string) => {
    if (!activeMenu) return;
    const updatedItems = activeMenu.items.filter(item => item.id !== itemId);
    updateNavigation(activeMenu.id, { items: updatedItems });
  };

  // Navigation Items sorting upwards/downwards
  const moveLinkDirection = (index: number, direction: 'up' | 'down') => {
    if (!activeMenu) return;
    const newItems = [...activeMenu.items];
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIdx < 0 || targetIdx >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIdx];
    newItems[targetIdx] = temp;

    updateNavigation(activeMenu.id, { items: newItems });
  };

  // Indentation adjustments to simulate nested menus structures
  const changeLinkNestingLevel = (index: number, action: 'indent' | 'outdent') => {
    if (!activeMenu) return;
    const newItems = [...activeMenu.items];
    const item = { ...newItems[index] };
    const currentLevel = (item as any).level || 0;

    let targetLevel = currentLevel;
    if (action === 'indent') {
      targetLevel = Math.min(2, currentLevel + 1); // Max 3 layers (0, 1, 2)
    } else {
      targetLevel = Math.max(0, currentLevel - 1); // Min level 1 (0)
    }

    (item as any).level = targetLevel;
    newItems[index] = item;
    updateNavigation(activeMenu.id, { items: newItems });
  };

  // 4. PREVIEW: DEAD-LINK CHECKS AUDITOR
  // Check if target link route is actually registered in pages or blogs data models
  const isDeadLink = (url: string) => {
    if (url === '/' || url === '/products' || url === '/collections' || url === '/blog') return false;
    
    // Check static pages
    if (url.startsWith('/pages/')) {
      const slug = url.substring(7);
      return !pages.some(p => p.slug === slug);
    }
    // Check blog journals 
    if (url.startsWith('/blogs/')) {
      const slug = url.substring(7);
      return !blogs.some(b => b.slug === slug);
    }

    // Treat non-relative unknown URLs as active but warn
    if (url.startsWith('http://') || url.startsWith('https://')) return false;

    return true; // orphan page or typo route
  };

  return (
    <div className="space-y-5 animate-fadeIn">

      {/* 5. DATA REPORT: MENU USABILITY METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">菜单组数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {navigation.length} <span className="text-xs text-neutral-400 font-normal">个导航结构</span>
          </div>
          <p className="text-[9px] text-[#888] font-mono mt-3 uppercase">主菜单 Handle: main-menu</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">链接节点总数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {activeMenu ? activeMenu.items.length : 0} <span className="text-xs text-neutral-400 font-normal">个链接项</span>
          </div>
          <p className="text-[9px] text-neutral-450 mt-3 truncate">配置深度: 双级层分类架构</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">菜单引流点击率</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            24.8% <span className="text-xs text-emerald-600 font-normal">极度流畅</span>
          </div>
          <div className="bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '82%' }}></div>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">死链检测状况</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight flex items-baseline space-x-1">
            {activeMenu && activeMenu.items.some(item => isDeadLink(item.url)) ? (
              <>
                <span className="text-amber-600">有警告</span>
                <span className="text-xs text-neutral-400 font-normal">探测到死链</span>
              </>
            ) : (
              <>
                <span className="text-emerald-600">100% 安全</span>
                <span className="text-[10px] text-neutral-400 font-normal">无断头链接</span>
              </>
            )}
          </div>
          <p className="text-[9px] text-neutral-400 mt-3 flex items-center space-x-1">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">独立站路由死链接审计中</span>
          </p>
        </div>
      </div>

      {/* CHIEF MENU SELECTION AND DISPATCH ROW */}
      <div className="flex bg-neutral-100/50 border p-3 rounded-xl items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <Compass className="w-4 h-4 text-neutral-900" />
          <span className="font-bold text-neutral-800">当前选择的菜单配置 Main:</span>
          <select
            value={activeMenuId || ''}
            onChange={(e) => setActiveMenuId(e.target.value)}
            className="border border-neutral-250 rounded px-2.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-black font-semibold font-sans text-neutral-850 cursor-pointer"
          >
            {navigation.map(n => (
              <option key={n.id} value={n.id}>{n.title} (/{n.handle})</option>
            ))}
          </select>
        </div>

        <div className="flex space-x-1.5 shrink-0">
          <button
            onClick={() => setShowAddMenuModal(true)}
            className="bg-black text-white px-3 py-1.5 rounded-lg hover:bg-neutral-800 cursor-pointer text-center font-medium"
          >
            创建自定义新导航组
          </button>
          
          {activeMenuId && navigation.length > 1 && (
            <button
              onClick={() => {
                deleteNavigation(activeMenuId);
                setActiveMenuId(navigation[0]?.id || null);
              }}
              className="text-red-500 border border-neutral-250 bg-white hover:bg-red-50 rounded-lg px-3 py-1.5 cursor-pointer"
            >
              删除该组 Menu
            </button>
          )}
        </div>
      </div>

      {activeMenu ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          
          {/* LEFT: ADD/APPEND LINKS INTERACTION (1st Column) */}
          <div className="bg-white border border-neutral-200 rounded-xl p-4.5 space-y-4 shadow-xs h-fit">
            <div>
              <h4 className="font-bold text-neutral-900 font-sans uppercase text-[11px] tracking-wider mb-0.5">APPEND NODE 增加导航节点</h4>
              <p className="text-[10px] text-neutral-400 font-mono leading-relaxed">往当前激活的导航菜单组内灌入新的前端跳转链接。</p>
            </div>

            {saveSuccess && (
              <div className="bg-emerald-50 border border-emerald-150 text-emerald-700 text-[10px] p-2.5 rounded-lg flex items-center space-x-1">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>节点添加成功，可在此页右侧查看前端样式</span>
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex flex-col font-sans">
                <label className="font-semibold mb-1 text-neutral-700">关联内置资源 Quick Routing</label>
                <select
                  value={resourceType}
                  onChange={(e) => handleResourceTypeChange(e.target.value)}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black cursor-pointer bg-white"
                >
                  <option value="custom">-- 自定义手动配置 (Custom URL) --</option>
                  <option value="root">首页 (Root Path '/')</option>
                  <option value="products">全部商品目录 (Catalog '/products')</option>
                  <option value="collections">全站精选合集 (Collections '/collections')</option>
                  <option value="blog">社论手札期刊圈 (Blogs Journal '/blog')</option>
                  <option value="about">关于品牌历史专题 (Page '/pages/about-us')</option>
                  <option value="sizing">购买尺码比照表 (Page '/pages/sizing-guides')</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">跳转展示名称 Label *</label>
                <input
                  type="text"
                  placeholder="如: 关于我们"
                  value={newLink.label}
                  onChange={(e) => setNewLink(prev => ({ ...prev, label: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black font-semibold text-neutral-800"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">跳转目标绝对 URL / Path *</label>
                <input
                  type="text"
                  placeholder="如: /collections/outerwear"
                  value={newLink.url}
                  disabled={resourceType !== 'custom'}
                  onChange={(e) => setNewLink(prev => ({ ...prev, url: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black font-mono text-neutral-800 text-[11px]"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">定位层级 Tree Level</label>
                <select
                  value={newLink.level}
                  onChange={(e) => setNewLink(prev => ({ ...prev, level: parseInt(e.target.value) }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black bg-white cursor-pointer"
                >
                  <option value={0}>1级导航 (主类节点 Main Directory)</option>
                  <option value={1}>2级嵌套 (中类节点 Sub Category)</option>
                  <option value={2}>3级多重 (底细节点 Inner Item)</option>
                </select>
              </div>

              <button
                onClick={handleAddLinkToActiveMenu}
                className="w-full bg-[#111111] text-white py-2 rounded-lg font-bold hover:bg-neutral-800 transition-colors cursor-pointer text-center"
              >
                追加并写入
              </button>
            </div>
          </div>

          {/* MIDDLE: LINKS LIST AND ADJUSTMENT BUTTONS (2nd Column) */}
          <div className="lg:col-span-2 bg-white border border-neutral-200 rounded-xl p-4.5 shadow-xs space-y-4">
            <div>
              <h4 className="font-bold text-neutral-900 font-sans uppercase text-[11px] tracking-wider mb-0.5">MENU STRUCTURE & NESTED TREE</h4>
              <p className="text-[10px] text-neutral-450 font-mono leading-relaxed">排列树状图。使用 ◀ 和 ▶ 按钮可以对条目进行缩进升级和降级，模拟多重树级关联。</p>
            </div>

            <div className="border border-neutral-200 divide-y divide-neutral-150 rounded-xl overflow-hidden bg-neutral-50/10">
              {activeMenu.items.map((item, index) => {
                const itemLevel = (item as any).level || 0;
                // Compute indentation offset style mapping
                const indentStyles = [
                  'pl-3 bg-white',
                  'pl-9 bg-neutral-50/40 border-l-[3px] border-neutral-300',
                  'pl-14 bg-neutral-100/30 border-l-[3px] border-neutral-400'
                ];
                
                const deadLinkWarn = isDeadLink(item.url);

                return (
                  <div 
                    key={item.id} 
                    className={`flex p-3 items-center justify-between text-xs hover:bg-neutral-50 transition-colors ${indentStyles[itemLevel]}`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      {itemLevel > 0 && <CornerDownRight className="w-3.5 h-3.5 text-neutral-400 shrink-0" />}
                      <div className="truncate">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-neutral-850 block truncate text-xs">{item.label}</span>
                          {deadLinkWarn && (
                            <span className="text-[8px] bg-amber-50 text-amber-700 px-1 py-0.2 rounded border border-amber-200 block shrink-0 font-bold">orphaned 路由</span>
                          )}
                        </div>
                        <span className="text-[9.5px] text-neutral-400 font-mono block truncate">{item.url}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 shrink-0">
                      {/* Indentation Adjusters */}
                      <button
                        onClick={() => changeLinkNestingLevel(index, 'outdent')}
                        disabled={itemLevel === 0}
                        className="px-1.5 py-1 border rounded bg-white hover:bg-neutral-100 disabled:opacity-40 text-[9.5px] font-mono cursor-pointer"
                        title="升级为父级节点"
                      >
                        ◀ 升级
                      </button>
                      <button
                        onClick={() => changeLinkNestingLevel(index, 'indent')}
                        disabled={itemLevel === 2}
                        className="px-1.5 py-1 border rounded bg-white hover:bg-neutral-100 disabled:opacity-40 text-[9.5px] font-mono cursor-pointer"
                        title="降级为嵌套子目"
                      >
                        降级 ▶
                      </button>

                      {/* Move items sequencially */}
                      <button
                        onClick={() => moveLinkDirection(index, 'up')}
                        disabled={index === 0}
                        className="p-1 border rounded bg-white hover:bg-neutral-100 text-neutral-500 disabled:opacity-40 cursor-pointer"
                      >
                        <MoveUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveLinkDirection(index, 'down')}
                        disabled={index === activeMenu.items.length - 1}
                        className="p-1 border rounded bg-white hover:bg-neutral-100 text-neutral-500 disabled:opacity-40 cursor-pointer"
                      >
                        <MoveDown className="w-3.5 h-3.5" />
                      </button>
                      
                      <button
                        onClick={() => handleDeleteLink(item.id)}
                        className="p-1 text-red-500 hover:bg-red-50 hover:text-red-700 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 6. REAL INTERACTIVE VISUAL STOREFRONT NAVBAR PREVIEW */}
            <div className="border border-neutral-150 rounded-xl overflow-hidden mt-4">
              <div className="bg-neutral-100 p-2 text-[10px] font-mono text-neutral-400 border-b flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                <span>Storefront Navbar Head Preview Mockups</span>
              </div>
              <div className="bg-white p-4 flex items-center justify-between border-b min-h-[50px]">
                <span className="font-serif italic font-bold tracking-widest text-[#111]">ATELIER NOIR</span>
                
                {/* Horizontal Navbar mapping */}
                <div className="hidden sm:flex items-center space-x-4 text-[10.5px] font-semibold text-neutral-800">
                  {activeMenu.items.filter(item => !((item as any).level > 0)).map(topNav => (
                    <div key={topNav.id} className="relative group cursor-pointer hover:text-black py-2">
                      <span className="flex items-center space-x-0.5">
                        <span>{topNav.label}</span>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="sm:hidden text-neutral-500 font-mono text-[10px] bg-neutral-100 p-1 px-2.5 rounded">Menu Drawer</div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <p className="font-mono text-center text-neutral-400 py-10">未检测到任何可用的导航组。请创建一个！</p>
      )}

      {/* CREATE NEW LIST MODAL */}
      {showAddMenuModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Plus className="w-4 h-4 text-neutral-900" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">创建新层级导航菜单组</h3>
            </div>
            
            {validationError && (
              <div className="bg-red-50 border border-red-150 text-red-600 text-[10px] p-2 rounded-lg">
                {validationError}
              </div>
            )}

            <div className="space-y-3.5 text-xs">
              <div className="flex flex-col">
                <label className="font-semibold mb-1">导航组名称 Title *</label>
                <input
                  type="text"
                  placeholder="例如: 主网站顶部菜单"
                  value={newMenu.title}
                  onChange={(e) => setNewMenu(prev => ({ ...prev, title: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none"
                />
              </div>

              <div className="flex flex-col">
                <label className="font-semibold mb-1">系统内部引用 Handle * (全局唯一小写)</label>
                <input
                  type="text"
                  placeholder="例如: header-main-navbar"
                  value={newMenu.handle}
                  onChange={(e) => setNewMenu(prev => ({ ...prev, handle: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 text-xs">
              <button
                onClick={() => setShowAddMenuModal(false)}
                className="px-3.5 py-1.8 text-xs border border-neutral-300 rounded-lg hover:bg-neutral-50 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleCreateMenu}
                className="px-4 py-1.8 text-xs bg-black text-white rounded-lg hover:bg-neutral-800 cursor-pointer font-bold"
              >
                确认创建组
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
