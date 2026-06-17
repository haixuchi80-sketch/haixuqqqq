import React, { useState, useEffect } from 'react';
import { useContentStore } from '../../stores/contentStore';
import { Metaobject, MetafieldDefinition } from '../../database/metaobjects';
import { contentSchemas } from '../../schemas/content.schema';
import { 
  Search, Plus, Trash2, Database, Key, LayoutGrid, Sparkles, AlertCircle, 
  Code, Copy, Check, Info, Settings, HelpCircle, Layers, Cpu
} from 'lucide-react';
import { Badge } from '../../components/ui/Badge';

export default function MetaobjectsView() {
  const { metaobjects, addMetaobject, updateMetaobject, deleteMetaobject, hydrateAll } = useContentStore();
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  
  // States
  const [showAddDefinitionModal, setShowAddDefinitionModal] = useState(false);
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [newDef, setNewDef] = useState({
    name: '',
    handle: '',
    description: ''
  });

  const [newFields, setNewFields] = useState<MetafieldDefinition[]>([
    { key: 'title', name: '首目标题 Title', type: 'single_line_text_field', required: true }
  ]);

  const [entryValues, setEntryValues] = useState<Record<string, any>>({});

  useEffect(() => {
    hydrateAll();
  }, [hydrateAll]);

  // Adjust active model default
  useEffect(() => {
    if (metaobjects.length > 0 && !activeModelId) {
      setActiveModelId(metaobjects[0].id);
    }
  }, [metaobjects, activeModelId]);

  const activeModel = metaobjects.find(m => m.id === activeModelId) || metaobjects[0] || null;

  const handleCreateDefinition = () => {
    // Basic compliance check on empty fields in array to avoid schema corruption
    const sanitizedFields = newFields.filter(f => f.key.trim() && f.name.trim());
    if (sanitizedFields.length === 0) {
      setValidationError('属性架构字段定义不能为空 (At least one valid field is required)');
      return;
    }

    const payload: Metaobject = {
      id: 'meta_' + Date.now(),
      name: newDef.name,
      handle: newDef.handle || newDef.name.toLowerCase().replace(/\s+/g, '_'),
      description: newDef.description,
      status: 'active',
      fields: sanitizedFields,
      entries: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const runValidation = contentSchemas.metaobject.validate(payload);
    if (!runValidation.success) {
      setValidationError(runValidation.errors?.[0] || '校验失败');
      return;
    }

    addMetaobject(payload);
    setActiveModelId(payload.id);
    setNewDef({ name: '', handle: '', description: '' });
    setNewFields([{ key: 'title', name: '首目标题 Title', type: 'single_line_text_field', required: true }]);
    setValidationError(null);
    setShowAddDefinitionModal(false);
  };

  const handleAddEntry = () => {
    if (!activeModel) return;

    // Check pre-requisite validations matching rules
    const missingKeys: string[] = [];
    activeModel.fields.forEach(f => {
      if (f.required && (!entryValues[f.key] || entryValues[f.key].toString().trim() === '')) {
        missingKeys.push(f.name);
      }
    });

    if (missingKeys.length > 0) {
      alert(`以下必填项无法留空: \n${missingKeys.join(', ')}`);
      return;
    }

    const brandNewEntry = {
      id: 'entry_' + Date.now(),
      status: 'active' as const,
      values: { ...entryValues },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updatedEntries = [brandNewEntry, ...activeModel.entries];
    updateMetaobject(activeModel.id, { entries: updatedEntries });
    setEntryValues({});
    setShowAddEntryModal(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleDeleteEntry = (entryId: string) => {
    if (!activeModel) return;
    const updatedEntries = activeModel.entries.filter(e => e.id !== entryId);
    updateMetaobject(activeModel.id, { entries: updatedEntries });
  };

  // Copy Liquid snippet handler
  const copyLiquidCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1500);
  };

  // Generate dynamic Liquid mapping strings in real-time
  const getMockLiquidCode = () => {
    if (!activeModel) return '';
    const defHandle = activeModel.handle;
    const firstFieldKey = activeModel.fields[0]?.key || 'title';
    return `{% comment %} Shopify Dynamic Metaobject Liquid Reference {% endcomment %}
{% assign records = shop.metaobjects.${defHandle}.values %}
{% for item in records %}
  <div class="bespoke-material-card">
    <h3>{{ item.${firstFieldKey} }}</h3>
    ${activeModel.fields[1] ? `<p>Origin: {{ item.${activeModel.fields[1].key} }}</p>` : ''}
  </div>
{% endfor %}`;
  };

  // Analytics Metrics Counters
  const totalSchemas = metaobjects.length;
  const totalEntriesLength = metaobjects.reduce((acc, m) => acc + m.entries.length, 0);

  return (
    <div className="space-y-5 animate-fadeIn">

      {/* 5. DATA REPORT: METADATA SYSTEM IN INTEGRATION STATUS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">元对象模型数</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {totalSchemas} <span className="text-xs text-neutral-400 font-normal">个自定义模式</span>
          </div>
          <p className="text-[9px] text-[#888] font-mono mt-3 uppercase">已挂接: Theme Custom Sections</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">存储记录总条目</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            {totalEntriesLength} <span className="text-xs text-neutral-400 font-normal">个索引单件</span>
          </div>
          <p className="text-[9px] text-neutral-450 mt-3 truncate">API 绑定通道: Shopify Storefront GraphQL</p>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">Liquid 编译用时</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight">
            0.15ms <span className="text-xs text-emerald-600 font-normal">零服务器延迟</span>
          </div>
          <div className="bg-neutral-100 h-1 rounded-full mt-3 overflow-hidden">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '99%' }}></div>
          </div>
        </div>

        <div className="bg-white border border-neutral-150 rounded-xl p-4 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] font-medium text-neutral-450 uppercase tracking-widest font-sans">主题引擎同步状况</span>
          <div className="mt-2 text-xl font-bold font-sans text-neutral-900 tracking-tight flex items-baseline space-x-1">
            <span className="text-emerald-600">已同步 On-chain</span>
          </div>
          <p className="text-[9px] text-neutral-400 mt-2.5 flex items-center space-x-1">
            <Layers className="w-3.5 h-3.5 text-emerald-500" />
            <span>实时与 Shopify 2.0 模板树热更新绑定</span>
          </p>
        </div>
      </div>

      {/* SECTOR LISTS CONTROLLER */}
      <div className="flex bg-neutral-100/50 border p-3 rounded-xl items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <Database className="w-4 h-4 text-[#111]" />
          <span className="font-bold text-neutral-800 font-sans">当前激活的元对象模式 Definition:</span>
          <select
            value={activeModelId || ''}
            onChange={(e) => {
              setActiveModelId(e.target.value);
              setValidationError(null);
            }}
            className="border border-neutral-250 rounded px-2.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-black font-semibold font-sans text-[#111] cursor-pointer"
          >
            {metaobjects.map(m => (
              <option key={m.id} value={m.id}>{m.name} ({m.entries.length} 条记录)</option>
            ))}
          </select>
        </div>

        <div className="flex space-x-1.5 bg-white p-0.5 rounded-lg border">
          <button
            onClick={() => setShowAddDefinitionModal(true)}
            className="bg-black hover:bg-neutral-800 text-white px-3 py-1.5 rounded-md cursor-pointer font-bold"
          >
            创建元模式 Definition
          </button>
        </div>
      </div>

      {activeModel ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          
          {/* LEFT: DEFINITIONS DETAIL AND LIQUID COMPILER BINDINGS (1st Column) */}
          <div className="space-y-4">
            
            {/* Meta definition specifications */}
            <div className="bg-white border border-neutral-200 rounded-xl p-4 shadow-xs space-y-4">
              <div>
                <h4 className="font-bold text-[#111] font-sans uppercase text-[11px] tracking-wider mb-0.5">模式属性表 Definition Specifications</h4>
                <p className="text-[10px] text-neutral-400 font-mono">该模式声明的数据库字段。在录入记录时会基于此约束进行表单渲染。</p>
              </div>

              <div className="bg-neutral-50 border p-3 rounded-lg space-y-2.5 font-mono text-[10px]">
                <div className="flex justify-between border-b pb-1">
                  <span className="text-neutral-400 font-semibold uppercase">类型 Handle:</span>
                  <span className="text-[#111] font-bold">{activeModel.handle}</span>
                </div>
                <div className="text-neutral-500 italic border-b pb-2">
                  描述: {activeModel.description || '无具体说明。'}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-bold block">字段约束表 Fields:</span>
                  <div className="space-y-1">
                    {activeModel.fields.map(f => (
                      <div key={f.key} className="flex justify-between pl-2 border-l border-neutral-400 text-[10.5px]">
                        <span className="text-neutral-700 font-semibold">{f.name} <span className="text-[#888] font-medium font-mono text-[9.5px]">({f.key})</span></span>
                        <span className="text-neutral-400 text-[9px] uppercase">{f.type === 'single_line_text_field' ? '文本' : '段落'}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  const initial: Record<string, any> = {};
                  activeModel.fields.forEach(f => { initial[f.key] = ''; });
                  setEntryValues(initial);
                  setShowAddEntryModal(true);
                }}
                className="w-full text-center bg-[#111] hover:bg-neutral-800 text-white rounded-lg py-2 font-bold transition-colors cursor-pointer text-xs"
              >
                录入新条目 Record
              </button>
            </div>

            {/* AUTOMATED LIQUID BINDER SNIPPET (Shopify Liquid compiler preview box) */}
            <div className="bg-[#111111] text-neutral-350 border border-neutral-800 rounded-xl p-4.5 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-1.5">
                  <Code className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="font-bold text-white uppercase tracking-wider font-mono text-[10.5px]">Storefront Liquid Reference</span>
                </div>
                
                <button
                  onClick={() => copyLiquidCode(getMockLiquidCode())}
                  className="p-1 text-neutral-400 hover:text-white rounded bg-neutral-800 cursor-pointer"
                  title="复制片段"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>

              <p className="text-[10px] text-neutral-400 font-sans leading-relaxed">
                无需对接复杂 API。可直接将下方 **Liquid 标签** 片段粘贴进 Shopify 主题的模版文件中实现数据动态调用表现：
              </p>

              <pre className="text-[9.5px] text-emerald-400 bg-black/60 p-2.5 rounded-lg overflow-x-auto font-mono max-h-[140px] leading-relaxed select-all">
                {getMockLiquidCode()}
              </pre>
            </div>

          </div>

          {/* MIDDLE: ENTRIES DIRECTORY LIST (2nd & 3rd Columns) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white border border-neutral-200 rounded-xl p-4.5 shadow-xs">
              <div className="flex justify-between items-center mb-4 border-b pb-2.5 border-neutral-150">
                <div>
                  <h4 className="font-bold text-neutral-900 font-sans uppercase text-[11px] tracking-wider">元数据记录名录 Meta Records</h4>
                  <p className="text-[10px] text-neutral-400 font-mono">在此查阅和修剪基于该模式下保存的数据。数据会完全结构化输出给 Storefront GraphQL 控制中心。</p>
                </div>
                <Badge variant="success">{activeModel.entries.length} items</Badge>
              </div>

              {saveSuccess && (
                <div className="bg-emerald-50 border border-emerald-150 text-emerald-700 text-xs p-2.5 rounded-lg mb-3 flex items-center space-x-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>元资产条目添加成功，已对齐 Shopify Theme 2.0 编译缓存。</span>
                </div>
              )}

              {activeModel.entries.length > 0 ? (
                <div className="space-y-4 divide-y divide-neutral-100">
                  {activeModel.entries.map((ent, entIdx) => (
                    <div key={ent.id} className={`${entIdx > 0 ? 'pt-4' : ''} flex justify-between gap-3 text-xs`}>
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-[9px] font-mono uppercase bg-neutral-105 text-[#111] p-0.5 px-2.5 rounded-md font-bold">Record: {ent.id.substring(6)}</span>
                          <span className="text-[9px] text-[#888] font-mono">Synced: {ent.createdAt.split('T')[0]}</span>
                        </div>

                        {/* Rendering schema keys with actual structures */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pl-3 border-l-2 border-neutral-300">
                          {activeModel.fields.map(f => (
                            <div key={f.key} className="space-y-0.5">
                              <span className="text-[9.5px] text-neutral-400 uppercase font-bold font-mono tracking-tight">{f.name}</span>
                              <p className="text-neutral-800 text-[11px] font-mono leading-relaxed bg-neutral-50 px-2 py-1 rounded border border-neutral-100 min-h-[22px]">
                                {ent.values[f.key] || <span className="text-neutral-300 italic font-mono">Empty</span>}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteEntry(ent.id)}
                        className="text-red-500 hover:text-red-700 p-1.5 border border-transparent hover:border-red-200 hover:bg-red-50 self-start rounded-lg transition-colors cursor-pointer"
                        title="删除该记录"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-neutral-450 py-12 font-mono italic text-xs">
                  暂未在该模式下录入任何元数据资产。请点击左侧 “录入新条目 Record” 开始创建。
                </div>
              )}
            </div>

            {/* 6. STRATEGICAL SUGGESTIONS FOR SCHEMA DESIGN */}
            <div className="bg-white border border-neutral-150 rounded-xl p-4.5 shadow-xs space-y-3">
              <div className="flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-neutral-900 shrink-0" />
                <h5 className="font-bold text-neutral-800 text-[11px] uppercase tracking-tight">元对象架构优秀实践</h5>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs leading-relaxed text-neutral-600">
                <div className="space-y-1">
                  <span className="font-bold text-neutral-800 text-[11px] block">🏷️ 高精命名命名 handle 的重要性</span>
                  <p className="text-[10.5px] text-neutral-500">
                    在创建模式时，Handle 定义尽量采用下划线小写，如 `fabric_materials`，避免驼峰式，这样方便在 Liquid 中无间断调取，并减少出错概率。
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-neutral-800 text-[11px] block">🔗 与主力商品的关联搭配</span>
                  <p className="text-[10.5px] text-neutral-500">
                    可以将定义好的 Metaobjects 通过 Metafields（元字段）类型的“参考 (Reference)”形式，关联挂载到主力商品卡片中。
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>
      ) : (
        <p className="font-mono text-center text-neutral-400 py-10">未检测到元数据定义架构，请创建一个类型。</p>
      )}

      {/* CREATE METAOBJECT SCHEMA DEFINITION MODEL */}
      {showAddDefinitionModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-neutral-200" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">宣告/创建元模式 Schema Definition</h3>
            </div>
            
            {validationError && (
              <div className="bg-red-50 border border-red-150 text-red-600 text-[11px] p-2.5 rounded-lg">
                {validationError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div className="flex flex-col">
                <label className="font-semibold mb-1 text-neutral-700">模式大名 Name *</label>
                <input
                  type="text"
                  placeholder="例如: 专属品牌体验官"
                  value={newDef.name}
                  onChange={(e) => setNewDef(prev => ({ ...prev, name: e.target.value }))}
                  className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col">
                  <label className="font-semibold mb-1 text-neutral-700">Handle 标识符 *</label>
                  <input
                    type="text"
                    placeholder="例如: brand_ambassadors"
                    value={newDef.handle}
                    onChange={(e) => setNewDef(prev => ({ ...prev, handle: e.target.value.toLowerCase().replace(/\s+/g, '_') }))}
                    className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none font-mono"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="font-semibold mb-1 text-neutral-700">模式描述 Description</label>
                  <input
                    type="text"
                    placeholder="备注该属性的目的"
                    value={newDef.description}
                    onChange={(e) => setNewDef(prev => ({ ...prev, description: e.target.value }))}
                    className="border border-neutral-300 rounded px-2.5 py-1.8 focus:outline-none"
                  />
                </div>
              </div>

              {/* Dynamic Field Builder Rows */}
              <div className="border-t pt-3 space-y-2">
                <span className="font-bold text-[10px] font-mono text-neutral-400 uppercase tracking-widest block">宣告自定义字段 Fields Definitions</span>
                
                <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                  {newFields.map((field, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="键 (e.g. bio)"
                        value={field.key}
                        onChange={(e) => {
                          const updated = [...newFields];
                          updated[idx].key = e.target.value.toLowerCase().replace(/\s+/g, '_');
                          setNewFields(updated);
                        }}
                        className="border border-neutral-300 rounded px-2 py-1.5 w-24 font-mono text-[10px]"
                      />
                      <input
                        type="text"
                        placeholder="标题 (e.g. 简介)"
                        value={field.name}
                        onChange={(e) => {
                          const updated = [...newFields];
                          updated[idx].name = e.target.value;
                          setNewFields(updated);
                        }}
                        className="border border-neutral-300 rounded px-2 py-1.5 flex-1 font-mono text-[10px]"
                      />
                      <select
                        value={field.type}
                        onChange={(e) => {
                          const updated = [...newFields];
                          updated[idx].type = e.target.value as any;
                          setNewFields(updated);
                        }}
                        className="border border-neutral-300 rounded text-[10px] py-1 bg-white"
                      >
                        <option value="single_line_text_field">单行文本</option>
                        <option value="multi_line_text_field">段落文本</option>
                      </select>
                      {newFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setNewFields(prev => prev.filter((_, i) => i !== idx))}
                          className="text-red-500 font-bold px-1.5 py-1 rounded hover:bg-neutral-50 cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setNewFields(prev => [...prev, { key: '', name: '', type: 'single_line_text_field', required: true }])}
                  className="text-indigo-600 font-semibold text-[10px] hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>+ 追加字段属性</span>
                </button>
              </div>

            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 text-xs">
              <button
                onClick={() => setShowAddDefinitionModal(false)}
                className="px-3.5 py-1.8 text-xs border border-neutral-300 rounded-lg hover:bg-neutral-50 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleCreateDefinition}
                className="px-4 py-1.8 text-xs bg-black text-white rounded-lg hover:bg-neutral-800 cursor-pointer font-bold"
              >
                生存该模式 Schema
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE META RECORD ACCORDING TO THE ACTIVE SCHEMA (Dynamic Form Parser) */}
      {showAddEntryModal && activeModel && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 space-y-4 border shadow-2xl animate-scaleUp">
            <div className="flex items-center space-x-2">
              <Plus className="w-4 h-4 text-neutral-900" />
              <h3 className="text-xs font-bold text-neutral-900 font-sans uppercase tracking-wider">录入 / 声明 {activeModel.name} 记录</h3>
            </div>
            
            <div className="space-y-3.5 text-xs text-neutral-700">
              {activeModel.fields.map(f => (
                <div key={f.key} className="flex flex-col">
                  <label className="font-semibold mb-1 text-neutral-600">{f.name} {f.required && ' (必填 *)'}</label>
                  {f.type === 'multi_line_text_field' ? (
                    <textarea
                      rows={3}
                      placeholder={`请输入对 [${f.name}] 的详细段落内容...`}
                      value={entryValues[f.key] || ''}
                      onChange={(e) => setEntryValues(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black"
                    />
                  ) : (
                    <input
                      type="text"
                      placeholder={`请输入对 [${f.name}] 的内容...`}
                      value={entryValues[f.key] || ''}
                      onChange={(e) => setEntryValues(prev => ({ ...prev, [f.key]: e.target.value }))}
                      className="border border-neutral-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-black"
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 text-xs">
              <button
                onClick={() => setShowAddEntryModal(false)}
                className="px-3.5 py-1.8 text-xs border border-neutral-300 rounded-lg hover:bg-neutral-50 cursor-pointer"
              >
                取消
              </button>
              <button
                onClick={handleAddEntry}
                className="px-4 py-1.8 text-xs bg-black text-white rounded-lg hover:bg-neutral-800 cursor-pointer font-bold"
              >
                点击录入数据
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
