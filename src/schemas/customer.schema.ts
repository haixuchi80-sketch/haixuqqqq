import { z } from 'zod';
import { SchemaFieldMeta, SchemaColumnMeta } from './types';

export const customerZodSchema = z.object({
  firstName: z.string().min(1, '首名不能为空'),
  lastName: z.string().min(1, '末名不能为空'),
  email: z.string().email('电子邮箱格式不合规'),
  phone: z.string().optional(),
  segment: z.enum(['All', 'VIP', 'Returning', 'Abandoned Checkout', 'B2B']).default('All'),
  totalSpent: z.number().default(0),
  ordersCount: z.number().default(0),
  company: z.string().optional(),
  notes: z.string().optional(),
});

export const customerSchemaMeta: { fields: SchemaFieldMeta[]; columns: SchemaColumnMeta[] } = {
  fields: [
    { key: 'firstName', label: '名字', type: 'text', placeholder: '请输入名字', required: true },
    { key: 'lastName', label: '姓氏', type: 'text', placeholder: '请输入姓氏', required: true },
    { key: 'email', label: '电子邮箱', type: 'email', placeholder: 'example@domain.com', required: true },
    { key: 'phone', label: '联络电话', type: 'text', placeholder: '请输入电话号码' },
    { key: 'segment', label: '客群分类区间', type: 'select', options: [
      { label: 'VIP 高净值尊贵客户', value: 'VIP' },
      { label: '常客高复购主力客户', value: 'Returning' },
      { label: 'B2B 机构大客对公账号', value: 'B2B' },
      { label: '普通标准订阅客户', value: 'All' },
    ] },
    { key: 'company', label: '附属公司名称', type: 'text', placeholder: '如包含企业附属请填写' },
    { key: 'notes', label: '顾问客户档案卡备注', type: 'textarea', placeholder: '顾问运营团队专备注明' },
  ],
  columns: [
    { key: 'lastName', label: '客户姓名', type: 'text', sortable: true },
    { key: 'email', label: '电子邮箱', type: 'text' },
    { key: 'segment', label: '分群级别', type: 'badge' },
    { key: 'ordersCount', label: '累计购买单数', type: 'number', sortable: true },
    { key: 'totalSpent', label: '历史毛利额贡献', type: 'currency', sortable: true },
  ],
};
