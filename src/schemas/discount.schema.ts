import { z } from 'zod';
import { SchemaFieldMeta, SchemaColumnMeta } from './types';

export const discountZodSchema = z.object({
  code: z.string().min(2, '折扣扣令券码必须大于1位'),
  type: z.enum(['percentage', 'fixed_amount', 'free_shipping', 'buy_x_get_y']),
  value: z.number().positive('面额/比率必须大于0'),
  valueText: z.string().default(''),
  status: z.enum(['active', 'expired', 'scheduled']).default('active'),
  minRequirement: z.string().optional(),
});

export const discountSchemaMeta: { fields: SchemaFieldMeta[]; columns: SchemaColumnMeta[] } = {
  fields: [
    { key: 'code', label: '折扣码', type: 'text', placeholder: '如: MILANO15', required: true },
    { key: 'type', label: '折扣类型', type: 'select', options: [
      { label: '比例优惠 (按百分比减免)', value: 'percentage' },
      { label: '定额减免 (固定现金直降)', value: 'fixed_amount' },
      { label: '免除运费 (包邮特权券)', value: 'free_shipping' },
    ] },
    { key: 'value', label: '折损数值或比例', type: 'number', placeholder: '如: 15', required: true },
    { key: 'status', label: '使用状态', type: 'select', options: [
      { label: '活跃运行中', value: 'active' },
      { label: '计划生效中', value: 'scheduled' },
      { label: '过期或失效', value: 'expired' },
    ] },
    { key: 'minRequirement', label: '最低起用消费门槛 (€)', type: 'text', placeholder: '如: 满 150 € 起用' },
  ],
  columns: [
    { key: 'code', label: '折扣密码', type: 'text', sortable: true },
    { key: 'valueText', label: '折扣条款', type: 'text' },
    { key: 'type', label: '抵扣序列', type: 'text' },
    { key: 'usageCount', label: '已被客群核销次数', type: 'number', sortable: true },
    { key: 'status', label: '当前存续状态', type: 'badge' },
  ],
};
