import { z } from 'zod';
import { SchemaFieldMeta, SchemaColumnMeta } from './types';

export const productZodSchema = z.object({
  title: z.string().min(1, '商品名称/标题必须填入'),
  vendor: z.string().min(1, '品牌商不能为空'),
  price: z.number().nonnegative('售价不能低于零'),
  inventory: z.number().int().nonnegative('库存量不能为负且应为整数'),
  description: z.string().optional(),
  type: z.string().default('高端皮革'),
  status: z.enum(['active', 'draft', 'archived']).default('active'),
  sku: z.string().min(2, 'SKU编码必须是唯一的标识'),
  collections: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
});

export const productSchemaMeta: { fields: SchemaFieldMeta[]; columns: SchemaColumnMeta[] } = {
  fields: [
    { key: 'title', label: '商品标题', type: 'text', placeholder: '如: 工坊级提花面料西服', required: true },
    { key: 'vendor', label: '品牌渠道商', type: 'text', placeholder: '如: Atelier Noir', required: true },
    { key: 'price', label: '单价 (€)', type: 'price', placeholder: '240.00', required: true },
    { key: 'inventory', label: '储备库存', type: 'number', placeholder: '80', required: true },
    { key: 'sku', label: '货品唯一 SKU 编码', type: 'text', placeholder: 'SKU-ATL-0912', required: true },
    { key: 'type', label: '货源所属部类', type: 'select', options: [
      { label: '高端皮革箱包', value: 'High-End Leather' },
      { label: '手作美学陶瓷', value: 'Artisan Ceramic' },
      { label: '有机生态家居', value: 'Eco Homeware' },
      { label: '香薰香雅挂饰', value: 'Fragrance Accent' },
    ] },
    { key: 'status', label: '渠道出货状态', type: 'status', options: [
      { label: '已上架销售', value: 'active' },
      { label: '存为未发布草稿', value: 'draft' },
      { label: '已归档保护', value: 'archived' },
    ] },
    { key: 'description', label: '高级特写买点描述', type: 'textarea', placeholder: '请详尽描述面料构成、原产地区与设计风格...' },
  ],
  columns: [
    { key: 'title', label: '商品名称', type: 'text', sortable: true },
    { key: 'vendor', label: '供应商', type: 'text' },
    { key: 'price', label: '零售价格', type: 'currency', sortable: true },
    { key: 'inventory', label: '货源储备', type: 'number', sortable: true },
    { key: 'status', label: '渠道运作', type: 'badge' },
    { key: 'sku', label: 'SKU条码', type: 'text' },
  ],
};
