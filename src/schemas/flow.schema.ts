import { z } from 'zod';
import { SchemaFieldMeta, SchemaColumnMeta } from './types';

export const flowZodSchema = z.object({
  title: z.string().min(1, '工作流标题不能为空'),
  description: z.string().min(1, '工作流描述不能为空'),
  status: z.enum(['active', 'draft']).default('draft'),
  trigger: z.enum(['order_created', 'inventory_low', 'customer_created', 'abandoned_checkout']),
  runCount: z.number().default(0),
});

export const flowSchemaMeta: { fields: SchemaFieldMeta[]; columns: SchemaColumnMeta[] } = {
  fields: [
    { key: 'title', label: '工作流名称', type: 'text', placeholder: '如: 弃购流失自动挽加赠优惠券', required: true },
    { key: 'description', label: '逻辑细节注解', type: 'text', placeholder: '如: 触发于访客放弃填单结算达到2小时后...', required: true },
    { key: 'status', label: '运行状态', type: 'select', options: [
      { label: '启用并持续监视', value: 'active' },
      { label: '仅保存为草稿', value: 'draft' }
    ]},
    { key: 'trigger', label: '流触发条件', type: 'select', options: [
      { label: '有新订单成交时', value: 'order_created' },
      { label: '商品库存告急时', value: 'inventory_low' },
      { label: '有新商户档案建立时', value: 'customer_created' },
      { label: '出现弃单行为进行挽留时', value: 'abandoned_checkout' }
    ]}
  ],
  columns: [
    { key: 'title', label: '流名称', type: 'text', sortable: true },
    { key: 'trigger', label: '流触发源', type: 'badge' },
    { key: 'status', label: '托管状态', type: 'badge' },
    { key: 'runCount', label: '累计执行量', type: 'number', sortable: true },
    { key: 'lastRunAt', label: '最近执行时间', type: 'text' }
  ]
};
