import React, { useState, useEffect, useMemo } from 'react';
import { useOrderStore } from '../../stores/orderStore';
import { usePanelStore } from '../../stores/panelStore';
import { useShopStore } from '../../stores/shopStore';
import { useProductStore } from '../../stores/productStore';
import { useLayoutStore } from '../../stores/layoutStore';
import { Order, OrderItem } from '../../types';
import { OrderEvents, NotificationEvents, eventBus } from '../../events';
import { OrderService } from '../../services/order.service';
import DataGrid from '../../components/ui/DataGrid';
import { 
  Plus, Receipt, FileText, ArrowLeft, Trash, Check, Mail, 
  ArrowRight, ShieldAlert, ArrowUpRight, TrendingUp, RotateCcw, 
  ShoppingBag, Clipboard, CheckCircle, PackageCheck, AlertTriangle, X
} from 'lucide-react';
import { orderSchemaMeta } from '../../schemas';

// Interface types for local secondary schemas
interface DraftOrder {
  id: string;
  name: string;
  customerName: string;
  customerEmail: string;
  items: Array<{ title: string; quantity: number; price: number; productId: string }>;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  status: 'open' | 'completed';
  notes: string;
  createdAt: string;
}

interface AbandonedCart {
  id: string;
  customerEmail: string;
  items: string;
  total: number;
  recovered: boolean;
  recoveryEmailSent: boolean;
  createdAt: string;
}

interface ReturnRequest {
  id: string;
  orderName: string;
  customerName: string;
  productTitle: string;
  productId: string;
  quantity: number;
  trackCode: string;
  status: 'requested' | 'received' | 'declined';
  createdAt: string;
}

export default function OrdersView() {
  const { currentTab } = useLayoutStore();
  const { orders, orderFilter, setOrderFilter, addOrder, updateOrder } = useOrderStore();
  const { togglePreview } = usePanelStore();
  const { settings } = useShopStore();
  const { products, updateProduct } = useProductStore();

  const currencySymbol = settings.currencySymbol || '€';

  // --- LOCAL PERSISTENCE STORAGE FOR SECONDARY MODULES ---
  const [drafts, setDrafts] = useState<DraftOrder[]>([]);
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [returns, setReturns] = useState<ReturnRequest[]>([]);

  // Expandable form toggles
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isCreatingDraft, setIsCreatingDraft] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState<ReturnRequest | null>(null);
  
  // Return inspection states
  const [inspectState, setInspectState] = useState<'received' | 'declined'>('received');
  const [restockStockCheck, setRestockStockCheck] = useState(true);

  // Forms states
  const [custName, setCustName] = useState('');
  const [custEmail, setCustEmail] = useState('');
  const [selectedProdId, setSelectedProdId] = useState('');
  const [draftQty, setDraftQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [orderTotalInput, setOrderTotalInput] = useState('120');

  // Load secondary collections on mount
  useEffect(() => {
    // 1. Load Drafts
    const storedDrafts = localStorage.getItem('atelier_mock_drafts');
    if (storedDrafts) {
      setDrafts(JSON.parse(storedDrafts));
    } else {
      const initialDrafts: DraftOrder[] = [
        {
          id: 'drf-101',
          name: '#D-1006',
          customerName: 'Alan Turing',
          customerEmail: 'alan@bletchley.park',
          items: [{ title: 'Brass Mechanical Drafting Pencil', quantity: 1, price: 28.00, productId: 'prod-07' }],
          subtotal: 28.00,
          tax: 5.32,
          shipping: 10.00,
          total: 43.32,
          status: 'open',
          notes: 'Drawn manually as custom quotes.',
          createdAt: '2026-06-16'
        },
        {
          id: 'drf-102',
          name: '#D-1007',
          customerName: 'Grace Hopper',
          customerEmail: 'grace@cobol.gov',
          items: [{ title: 'Acoustic One Wireless Headphones', quantity: 2, price: 249.00, productId: 'prod-04' }],
          subtotal: 498.00,
          tax: 94.62,
          shipping: 0.00,
          total: 592.62,
          status: 'completed',
          notes: 'Direct B2B conference contract.',
          createdAt: '2026-06-15'
        }
      ];
      setDrafts(initialDrafts);
      localStorage.setItem('atelier_mock_drafts', JSON.stringify(initialDrafts));
    }

    // 2. Load Abandoned Carts
    const storedCarts = localStorage.getItem('atelier_mock_abandoned');
    if (storedCarts) {
      setAbandonedCarts(JSON.parse(storedCarts));
    } else {
      const initialCarts: AbandonedCart[] = [
        {
          id: 'abn-501',
          customerEmail: 'hypatia@library.edu',
          items: 'Ceramic Pour-Over Coffee Brewer (x1)',
          total: 35.00,
          recovered: false,
          recoveryEmailSent: false,
          createdAt: '2026-06-16'
        },
        {
          id: 'abn-502',
          customerEmail: 'simone@exist.fr',
          items: 'Raw Organic Hemp Tee (x1), Leather Pocket Wallet (x1)',
          total: 88.00,
          recovered: false,
          recoveryEmailSent: true,
          createdAt: '2026-06-14'
        }
      ];
      setAbandonedCarts(initialCarts);
      localStorage.setItem('atelier_mock_abandoned', JSON.stringify(initialCarts));
    }

    // 3. Load Return Requests
    const storedReturns = localStorage.getItem('atelier_mock_returns');
    if (storedReturns) {
      setReturns(JSON.parse(storedReturns));
    } else {
      const initialReturns: ReturnRequest[] = [
        {
          id: 'ret-901',
          orderName: '#1003',
          customerName: 'Soren Kierkegaard',
          productTitle: 'Raw Organic Hemp Tee',
          productId: 'prod-02',
          quantity: 1,
          trackCode: 'DHL-RET-953218529',
          status: 'requested',
          createdAt: '2026-06-16'
        },
        {
          id: 'ret-902',
          orderName: '#1004',
          customerName: 'Ada Lovelace',
          productTitle: 'Waterproof Adventure Pack',
          productId: 'prod-06',
          quantity: 1,
          trackCode: 'UPS-RET-82142',
          status: 'received',
          createdAt: '2026-06-13'
        }
      ];
      setReturns(initialReturns);
      localStorage.setItem('atelier_mock_returns', JSON.stringify(initialReturns));
    }
  }, []);

  // --- SAVE CORE TRIGGERS FOR SECONDARY DATA STORES ---
  const saveDrafts = (newDrafts: DraftOrder[]) => {
    setDrafts(newDrafts);
    localStorage.setItem('atelier_mock_drafts', JSON.stringify(newDrafts));
  };

  const saveCarts = (newCarts: AbandonedCart[]) => {
    setAbandonedCarts(newCarts);
    localStorage.setItem('atelier_mock_abandoned', JSON.stringify(newCarts));
  };

  const saveReturns = (newReturns: ReturnRequest[]) => {
    setReturns(newReturns);
    localStorage.setItem('atelier_mock_returns', JSON.stringify(newReturns));
  };

  // --- ORDERS BUSINESS ENGINE ---
  const handleCreateOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const subtotal = Number(orderTotalInput);
    const tax = Math.round(subtotal * (settings.taxRate / 100) * 100) / 100;
    const matchedProd: any = products[0] || { id: 'fallback', title: 'Standard Luxury Article', price: subtotal, images: ['wallet'] };

    const freshOrder: Order = {
      id: `ord-${Date.now()}`,
      name: `#${1001 + orders.length}`,
      customerName: custName || 'Standard Client',
      customerEmail: custEmail || 'info@client.com',
      items: [
        {
          productId: matchedProd.id,
          title: matchedProd.title,
          quantity: 1,
          price: subtotal,
          image: matchedProd.images[0] || 'wallet'
        }
      ],
      subtotal,
      tax,
      shipping: 10.00,
      total: subtotal + tax + 10.00,
      paymentStatus: 'pending',
      fulfillmentStatus: 'unfulfilled',
      createdAt: new Date().toISOString().split('T')[0],
      notes: notes || 'Manually logged.'
    };

    // Commit state
    addOrder(freshOrder);
    await OrderService.saveOrders([freshOrder, ...orders]);

    eventBus.emit(OrderEvents.CREATED, freshOrder);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `💸 新订单 [${freshOrder.name}] 已手动入账。客户: [${freshOrder.customerName}]`
    });

    // Reset Form
    setCustName('');
    setCustEmail('');
    setNotes('');
    setOrderTotalInput('120');
    setIsCreatingOrder(false);
  };

  // --- DRAFTS BUSINESS ENGINE ---
  const handleCreateDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const assignedProd = products.find(p => p.id === selectedProdId) || products[0];
    if (!assignedProd) return;

    const subtotal = assignedProd.price * draftQty;
    const tax = Math.round(subtotal * (settings.taxRate / 100) * 100) / 100;
    const total = subtotal + tax + 10.00;

    const freshDraft: DraftOrder = {
      id: `drf-${Date.now()}`,
      name: `#D-${1006 + drafts.length}`,
      customerName: custName || 'Custom B2B Partner',
      customerEmail: custEmail || 'partner@group.eu',
      items: [{ productId: assignedProd.id, title: assignedProd.title, price: assignedProd.price, quantity: draftQty }],
      subtotal,
      tax,
      shipping: 10.00,
      total,
      status: 'open',
      notes: notes || 'Manual draft specifications and quotes.',
      createdAt: new Date().toISOString().split('T')[0]
    };

    const nextDrafts = [freshDraft, ...drafts];
    saveDrafts(nextDrafts);

    eventBus.emit(NotificationEvents.CREATED, {
      text: `📝 新草稿合同 [${freshDraft.name}] 创建成功，报价为 €${freshDraft.total.toFixed(2)}`
    });

    // Reset Form
    setCustName('');
    setCustEmail('');
    setSelectedProdId('');
    setNotes('');
    setDraftQty(1);
    setIsCreatingDraft(false);
  };

  // Switch a draft to real settled Order
  const promoteDraftToOrder = (draft: DraftOrder) => {
    const matchedProd = products.find(p => p.id === draft.items[0]?.productId) || products[0];

    // Assemble real order standard payload
    const freshOrder: Order = {
      id: `ord-${Date.now()}`,
      name: `#${1001 + orders.length}`,
      customerName: draft.customerName,
      customerEmail: draft.customerEmail,
      items: [
        {
          productId: draft.items[0]?.productId || 'fallback',
          title: draft.items[0]?.title || 'Standard Luxury Product',
          quantity: draft.items[0]?.quantity || 1,
          price: draft.items[0]?.price || 150,
          image: matchedProd?.images[0] || 'wallet'
        }
      ],
      subtotal: draft.subtotal,
      tax: draft.tax,
      shipping: draft.shipping,
      total: draft.total,
      paymentStatus: 'paid',
      fulfillmentStatus: 'unfulfilled',
      createdAt: new Date().toISOString().split('T')[0],
      notes: `Promoted from Draft Contract [${draft.name}]. ` + draft.notes
    };

    // Update state and persistence
    addOrder(freshOrder);
    saveDrafts(drafts.map(d => d.id === draft.id ? { ...d, status: 'completed' } : d));

    eventBus.emit(OrderEvents.CREATED, freshOrder);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `⚡ 草稿合同 [${draft.name}] 已完成清对账，正式升级为履约订单 [${freshOrder.name}] !`
    });
  };

  // Delete draft helper
  const deleteDraft = (id: string) => {
    saveDrafts(drafts.filter(d => d.id !== id));
  };

  // --- CARTS RECOVERY BUSINESS ENGINE ---
  const sendRecoveryMail = (cart: AbandonedCart) => {
    saveCarts(abandonedCarts.map(c => c.id === cart.id ? { ...c, recoveryEmailSent: true } : c));
    eventBus.emit(NotificationEvents.CREATED, {
      text: `✉️ 挽回邀请激活邮件已自动推向客户 [${cart.customerEmail}]，附带 15% OFF (FESTIVE15) 优惠券。`
    });
  };

  const simulateCartRecovery = (cart: AbandonedCart) => {
    // 1. Mark cart as recovered
    saveCarts(abandonedCarts.map(c => c.id === cart.id ? { ...c, recovered: true } : c));

    const matchedProd: any = products[0] || { id: 'fallback', title: 'Standard Luxury Article', price: cart.total, images: ['wallet'] };

    // 2. Spawn a genuine order in the primary orders list
    const recoveredOrder: Order = {
      id: `ord-${Date.now()}`,
      name: `#${1001 + orders.length}`,
      customerName: 'Recovered Client',
      customerEmail: cart.customerEmail,
      items: [{ productId: matchedProd.id, title: matchedProd.title, quantity: 1, price: cart.total, image: matchedProd.images[0] || 'wallet' }],
      subtotal: cart.total,
      tax: Math.round(cart.total * 0.19 * 100) / 100,
      shipping: 0.00,
      total: cart.total + Math.round(cart.total * 0.19 * 100) / 100,
      paymentStatus: 'paid',
      fulfillmentStatus: 'unfulfilled',
      createdAt: new Date().toISOString().split('T')[0],
      notes: `挽回订单 (Cart Recovery Settle Pipeline).`
    };

    addOrder(recoveredOrder);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `🎉 成功挽单！客户 [${cart.customerEmail}] 重新完成交款结算，并自动生成货单 [${recoveredOrder.name}] €${recoveredOrder.total}`
    });
  };

  // --- RETURNS PROCESS ENGINE ---
  const submitReturnsDecision = () => {
    if (!selectedReturn) return;

    saveReturns(returns.map(r => r.id === selectedReturn.id ? { ...r, status: inspectState } : r));

    if (inspectState === 'received') {
      // 1. Process Restock back to inventory
      if (restockStockCheck) {
        const prod = products.find(p => p.id === selectedReturn.productId);
        if (prod) {
          const updStock = prod.inventory + selectedReturn.quantity;
          updateProduct(selectedReturn.productId, {
            inventory: updStock,
            inventoryByLocation: { 'Main Warehouse': updStock }
          });
          eventBus.emit(NotificationEvents.CREATED, {
            text: `🔄 质量核查通过：商品 [${selectedReturn.productTitle}] 的已退还货品已回库上架，增加 ${selectedReturn.quantity} 件，当前库存: ${updStock}`
          });
        }
      }

      // 2. Flag the main transaction payment status as refunded if we match the orderName
      const matchingOrder = orders.find(o => o.name === selectedReturn.orderName);
      if (matchingOrder) {
        updateOrder(matchingOrder.id, { paymentStatus: 'refunded' });
      }

      eventBus.emit(NotificationEvents.CREATED, {
        text: `🔄 退货单 [${selectedReturn.id}] 已受理：财务退款已结算，库存上架归正。`
      });
    } else {
      eventBus.emit(NotificationEvents.CREATED, {
        text: `⚠️ 退货款单 [${selectedReturn.id}] 拒绝拒签。商品未妥善入库或材质损坏。`
      });
    }

    setSelectedReturn(null);
  };


  // --- DYNAMIC SUB-TABS CALCULATIONS ---
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'All') return true;
      if (o.paymentStatus === orderFilter || o.fulfillmentStatus === orderFilter) return true;
      return false;
    });
  }, [orders, orderFilter]);

  const metrics = useMemo(() => {
    const totalRev = orders.filter(o => o.paymentStatus === 'paid').reduce((acc, curr) => acc + curr.total, 0);
    const pendingCount = orders.filter(o => o.paymentStatus === 'pending').length;
    const unfulfilledCount = orders.filter(o => o.fulfillmentStatus === 'unfulfilled').length;
    return {
      totalRev,
      pendingCount,
      unfulfilledCount,
      totalCount: orders.length
    };
  }, [orders]);


  // ==========================================
  // RENDER SELECTION LAYOUT DISPATCHER
  // ==========================================

  if (isCreatingOrder) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-neutral-200.5 rounded-lg p-5 shadow-xs space-y-4 animate-fadeIn text-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3">
          <button 
            type="button" 
            onClick={() => setIsCreatingOrder(false)} 
            className="p-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-black cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-tight text-neutral-900">手动记录新实发订单 (Direct Order Settle)</h2>
            <p className="text-[10px] text-neutral-400 font-sans">跳过卡顿结算管道直接手动登记的线下/多渠道商户订单</p>
          </div>
        </div>

        <form onSubmit={handleCreateOrderSubmit} className="space-y-4 font-sans">
          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Customer Name</label>
            <input 
              type="text" 
              required
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              placeholder="Marcus Aurelius"
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Customer Email</label>
            <input 
              type="email" 
              required
              value={custEmail}
              onChange={(e) => setCustEmail(e.target.value)}
              placeholder="marcus@philosophy.org"
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Invoice Value EUR (€)</label>
            <input 
              type="number" 
              required
              value={orderTotalInput}
              onChange={(e) => setOrderTotalInput(e.target.value)}
              placeholder="120"
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono font-bold text-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Draft / Settle Notes</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder=" DHL and pack separately..."
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black min-h-16"
            />
          </div>

          <div className="flex gap-2 pt-3 border-t border-neutral-150">
            <button 
              type="button" 
              onClick={() => setIsCreatingOrder(false)}
              className="flex-1 py-1.5 border border-neutral-250 hover:bg-neutral-50 rounded text-center font-bold font-sans cursor-pointer"
            >
              取消
            </button>
            <button 
              type="submit" 
              className="flex-1 py-1.5 bg-neutral-900 hover:bg-black text-white text-center font-bold rounded cursor-pointer"
            >
              手工登账保存 (Record Transaction)
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (isCreatingDraft) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-neutral-200.5 rounded-lg p-5 shadow-xs space-y-4 animate-fadeIn text-xs">
        <div className="flex items-center space-x-2 border-b border-neutral-100 pb-3">
          <button 
            type="button" 
            onClick={() => setIsCreatingDraft(false)} 
            className="p-1 hover:bg-neutral-100 rounded text-neutral-400 hover:text-black cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-xs font-mono font-bold uppercase tracking-tight text-neutral-900">📝 拟订新草稿合同 (Compose Draft Contract)</h2>
            <p className="text-[10px] text-neutral-400 font-sans">手工拟订商品估价、特定B2B账单并锁定交货预算</p>
          </div>
        </div>

        <form onSubmit={handleCreateDraftSubmit} className="space-y-4 font-sans">
          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Enterprise Purchaser Name</label>
            <input 
              type="text" 
              required
              value={custName}
              onChange={(e) => setCustName(e.target.value)}
              placeholder="Universal Space Corp"
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black"
            />
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Purchaser Email Address</label>
            <input 
              type="email" 
              required
              value={custEmail}
              onChange={(e) => setCustEmail(e.target.value)}
              placeholder="procurement@corp.org"
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Select Catalog Item</label>
              <select 
                required
                value={selectedProdId}
                onChange={(e) => setSelectedProdId(e.target.value)}
                className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black block font-mono"
              >
                <option value="">- 请选择货品 -</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.title} (€{p.price})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Contract Quantity</label>
              <input 
                type="number" 
                required
                min="1"
                value={draftQty}
                onChange={(e) => setDraftQty(Number(e.target.value))}
                className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Draft terms / B2B Notes</label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Payment Terms: Net 30 days upon inspection clearance..."
              className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black min-h-16"
            />
          </div>

          <div className="flex gap-2 pt-3 border-t border-neutral-150">
            <button 
              type="button" 
              onClick={() => setIsCreatingDraft(false)}
              className="flex-1 py-1.5 border border-neutral-250 hover:bg-neutral-50 rounded text-center font-bold cursor-pointer"
            >
              放弃
            </button>
            <button 
              type="submit" 
              className="flex-1 py-1.5 bg-neutral-900 hover:bg-black text-white text-center font-bold rounded cursor-pointer"
            >
              保存草稿合同 (Commit Draft Contract)
            </button>
          </div>
        </form>
      </div>
    );
  }


  // --- VIEW RENDER ACCORDING TO SYSTEM NAVIGATION ---

  return (
    <div className="space-y-6 animate-fadeIn text-xs select-none">
      
      {/* SECTION 1: HEADER CONTROLLER SECTION */}
      <div className="flex items-center justify-between border-b border-black/5 pb-3">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#888] font-bold block uppercase">
            {currentTab === 'orders' && 'Atelier Order Streams'}
            {currentTab === 'drafts' && 'Manual Estimations Ledger'}
            {currentTab === 'abandoned' && 'Checkout Recapture Vault'}
            {currentTab === 'returns' && 'Reverse Logistics & Restocking'}
          </span>
          <h2 className="text-base font-bold tracking-tight text-neutral-950 font-sans">
            {currentTab === 'orders' && '全部订单流水'}
            {currentTab === 'drafts' && '草稿合同管理'}
            {currentTab === 'abandoned' && '废弃结账挽单'}
            {currentTab === 'returns' && '退款退货受理'}
          </h2>
        </div>
        {currentTab === 'orders' && (
          <button
            onClick={() => setIsCreatingOrder(true)}
            className="bg-neutral-900 hover:bg-black text-white px-3 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>记手工账 (Settle Order)</span>
          </button>
        )}
        {currentTab === 'drafts' && (
          <button
            onClick={() => setIsCreatingDraft(true)}
            className="bg-neutral-900 hover:bg-black text-white px-3 py-1.5 rounded-lg text-[10.5px] font-bold flex items-center space-x-1.5 shadow-2xs transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>新拟合同 (Draft Order)</span>
          </button>
        )}
      </div>

      {/* SECTION 2: ANALYTICS METRICS BAR */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white border border-[#eee] p-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono text-neutral-400 block font-bold leading-none">财务成交额 (Cleared Revenue)</span>
            <span className="text-sm font-bold block font-mono text-neutral-900">€{metrics.totalRev.toFixed(2)}</span>
          </div>
          <div className="p-2 bg-[#f0fcf2] rounded-full text-emerald-700">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#eee] p-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono text-neutral-400 block font-bold leading-none">等待对账数 (Pending Ledger)</span>
            <span className="text-sm font-bold block font-mono text-amber-800">{metrics.pendingCount} 条流水</span>
          </div>
          <div className="p-2 bg-[#fdfaf2] rounded-full text-amber-700">
            <Receipt className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#eee] p-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono text-neutral-400 block font-bold leading-none">物流待发箱 (Outstanding Cargo)</span>
            <span className="text-sm font-bold block font-mono text-orange-900">{metrics.unfulfilledCount} 箱货物</span>
          </div>
          <div className="p-2 bg-[#fff2ea] rounded-full text-orange-700">
            <ShoppingBag className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#eee] p-3 rounded-lg flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <span className="text-[9px] uppercase tracking-wider font-mono text-neutral-400 block font-bold leading-none">分单结账数 (Total Transactions)</span>
            <span className="text-sm font-bold block font-mono text-[#111]">{metrics.totalCount} 项</span>
          </div>
          <div className="p-2 bg-neutral-50 rounded-full text-neutral-600">
            <FileText className="w-4 h-4" />
          </div>
        </div>
      </div>


      {/* SECTION 3: SYSTEM LISTINGS (DISPATCHING ACCORDING TO TABS) */}
      
      {/* MODULE TAB A: ALL MAIN ORDERS STREAM */}
      {currentTab === 'orders' && (
        <div className="space-y-4">
          {/* Sub-filtering row */}
          <div className="flex bg-white border border-neutral-200.5 rounded-lg p-1.5 items-center justify-between shadow-2xs select-none">
            <div className="flex space-x-1">
              {[
                { id: 'All', label: '全部订单流水' },
                { id: 'paid', label: '已清算 (Paid)' },
                { id: 'pending', label: '等待对账 (Pending)' },
                { id: 'unfulfilled', label: '物流未发' },
                { id: 'fulfilled', label: '快递已呈' }
              ].map(tab => {
                const active = orderFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setOrderFilter(tab.id as any)}
                    className={`px-3 py-1 font-mono text-[10px] font-bold rounded uppercase transition-colors cursor-pointer ${
                      active
                        ? 'bg-neutral-900 text-white shadow-xs'
                        : 'text-neutral-500 hover:text-black hover:bg-neutral-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            
            <div className="flex items-center space-x-1 font-mono text-[9px] text-neutral-400 mr-2.5">
              <span>匹配: {filteredOrders.length} 项 / 共 {orders.length} 条</span>
            </div>
          </div>

          <DataGrid 
            columns={orderSchemaMeta.columns}
            records={filteredOrders}
            searchPlaceholder="检索订单号、客户姓名、邮箱、付款支付、履约状态..."
            currencySymbol={currencySymbol}
            onRowClick={(ord) => togglePreview('order', ord.id)}
          />
        </div>
      )}


      {/* MODULE TAB B: DRAFT CONTRACTS (估价及大宗大宗拟订) */}
      {currentTab === 'drafts' && (
        <div className="bg-white border border-neutral-200.5 rounded-lg shadow-2xs overflow-hidden">
          {drafts.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <span className="text-3xl">📝</span>
              <p className="text-xs font-mono text-neutral-400">目前没有任何草稿合同 (No custom drafts loaded)</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px] layout-fixed">
                <thead>
                  <tr className="bg-neutral-50/70 border-b border-neutral-200.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                    <th className="p-3">拟定编号</th>
                    <th className="p-3">创建时间</th>
                    <th className="p-3">询价客户</th>
                    <th className="p-3">估定货品明细</th>
                    <th className="p-3 text-center">合同总额</th>
                    <th className="p-3 text-center">清账状态</th>
                    <th className="p-3 text-right">核销操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eee]">
                  {drafts.map((drf) => (
                    <tr key={drf.id} className="hover:bg-neutral-50/50 transition-colors">
                      <td className="p-3 font-mono font-bold text-neutral-900">{drf.name}</td>
                      <td className="p-3 font-mono text-[10px] text-neutral-400">{drf.createdAt}</td>
                      <td className="p-3 font-bold text-neutral-850">
                        {drf.customerName}
                        <span className="block font-mono font-normal text-[9px] text-neutral-400">{drf.customerEmail}</span>
                      </td>
                      <td className="p-3 max-w-[180px] truncate">
                        {drf.items.map((it, idx) => (
                          <div key={idx} className="truncate">
                            <span className="font-semibold text-neutral-900">{it.title}</span> (x{it.quantity})
                          </div>
                        ))}
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-neutral-900">€{drf.total.toFixed(2)}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2 py-0.5 rounded-[3px] text-[8.5px] font-mono font-extrabold uppercase ${
                          drf.status === 'completed'
                            ? 'bg-[#e2ffe9] text-[#125828] border border-[#b2e7bc]' 
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200.5'
                        }`}>
                          {drf.status === 'completed' ? '已收定付款' : '公开询价中'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          {drf.status === 'open' && (
                            <button 
                              onClick={() => promoteDraftToOrder(drf)}
                              title="对账成功直接转化为正式履约订单"
                              className="px-2.5 py-1 bg-[#111] hover:bg-black text-white rounded font-bold text-[9.5px] cursor-pointer flex items-center space-x-1 active:scale-95 transition-all"
                            >
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                              <span>转化并实发</span>
                            </button>
                          )}
                          <button 
                            onClick={() => deleteDraft(drf.id)}
                            className="p-1 hover:bg-red-50 text-neutral-400 hover:text-red-700 rounded cursor-pointer"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}


      {/* MODULE TAB C: ABANDONED CARTS (挽单挽单对齐) */}
      {currentTab === 'abandoned' && (
        <div className="bg-white border border-neutral-200.5 rounded-lg shadow-2xs overflow-hidden">
          <div className="p-4 bg-orange-50/60 border-b border-orange-200 flex items-start space-x-3 text-xs leading-relaxed">
            <ShieldAlert className="w-4 h-4 text-orange-600 mt-0.5 shrink-0" />
            <div className="space-y-1 flex-1">
              <span className="font-bold text-orange-950 block">结账队列中断提醒 & 自动挽单挽救流失资产 (Abandoned Cart Control Unit)</span>
              <p className="text-orange-900 text-[10.5px]">当前由于税率加载、折扣券填入、付款对账超时而卡顿关闭的流动购物车。通过激活挽留邀请邮件，您最高可以收回 25% 以上的流失大单。</p>
            </div>
          </div>
          
          <table className="w-full text-left border-collapse text-[11px] layout-fixed">
            <thead>
              <tr className="bg-neutral-50/70 border-b border-neutral-200.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                <th className="p-3 w-28">检索凭证</th>
                <th className="p-3">断流时间</th>
                <th className="p-3">卡顿流失客户</th>
                <th className="p-3">卡车内容 (Items Abandoned)</th>
                <th className="p-3 text-center w-28">结算价值</th>
                <th className="p-3 text-center">挽单邮件状态</th>
                <th className="p-3 text-right">人工挽救操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eee]">
              {abandonedCarts.map((item) => (
                <tr key={item.id} className="hover:bg-neutral-50/50 transition-colors">
                  <td className="p-3 font-mono text-neutral-500">{item.id}</td>
                  <td className="p-3 font-mono text-[10px] text-neutral-450">{item.createdAt}</td>
                  <td className="p-3 font-mono font-semibold text-neutral-900">{item.customerEmail}</td>
                  <td className="p-3 truncate max-w-[200px]" title={item.items}>{item.items}</td>
                  <td className="p-3 text-center font-mono font-extrabold text-red-600">€{item.total.toFixed(2)}</td>
                  <td className="p-3 text-center">
                    <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-bold ${
                      item.recovered 
                        ? 'bg-[#e2ffe9] text-[#125828] border border-[#b2e7bc]'
                        : item.recoveryEmailSent 
                        ? 'bg-blue-50 text-blue-800 border border-blue-200' 
                        : 'bg-orange-50 text-orange-800 border border-orange-200'
                    }`}>
                      {item.recovered ? '已成功挽单挽回' : item.recoveryEmailSent ? '复效挽回邮件已呈' : '等待邀约挽单'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      {!item.recovered && (
                        <>
                          <button 
                            onClick={() => sendRecoveryMail(item)}
                            className="px-2 py-1 bg-white hover:bg-neutral-100 border border-neutral-300 rounded font-bold text-[9px] cursor-pointer flex items-center space-x-1"
                            title="向其派发15%优惠挽留封包"
                          >
                            <Mail className="w-3 h-3 text-neutral-600" />
                            <span>派发挽回封</span>
                          </button>
                          
                          <button 
                            onClick={() => simulateCartRecovery(item)}
                            className="px-2 py-1 bg-neutral-900 hover:bg-black text-white rounded font-bold text-[9px] cursor-pointer flex items-center space-x-1"
                            title="模拟买家重新回购交款"
                          >
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>模拟回购成功</span>
                          </button>
                        </>
                      )}
                      {item.recovered && <span className="text-[10px] text-emerald-600 font-extrabold">🎉 RECOVERED</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}


      {/* MODULE TAB D: RETURNS CENTRE (退换货物理回货及品检) */}
      {currentTab === 'returns' && (
        <div className="space-y-4">
          <div className="bg-white border border-neutral-200.5 rounded-lg shadow-2xs overflow-hidden">
            <table className="w-full text-left border-collapse text-[11px] layout-fixed">
              <thead>
                <tr className="bg-neutral-50/70 border-b border-neutral-200.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                  <th className="p-3">收件代码</th>
                  <th className="p-3">关联单号</th>
                  <th className="p-3">原账款客户</th>
                  <th className="p-3">申请退回货品</th>
                  <th className="p-3 font-mono">货运追踪码 (Reverse AirwayBill)</th>
                  <th className="p-3 text-center">品控核算状态</th>
                  <th className="p-3 text-right">扫码校验操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee]">
                {returns.map((ret) => (
                  <tr key={ret.id} className="hover:bg-neutral-50/50 transition-colors">
                    <td className="p-3 font-mono font-bold text-neutral-500">{ret.id}</td>
                    <td className="p-3 font-mono font-bold text-indigo-600">{ret.orderName}</td>
                    <td className="p-3 font-bold text-neutral-850">{ret.customerName}</td>
                    <td className="p-3">
                      <span className="font-semibold text-neutral-900">{ret.productTitle}</span> (x{ret.quantity} 件)
                    </td>
                    <td className="p-3 font-mono text-neutral-600">{ret.trackCode}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[8.5px] font-mono font-extrabold uppercase ${
                        ret.status === 'received' 
                          ? 'bg-[#e2ffe9] text-[#125828] border border-[#b2e7bc]' 
                          : ret.status === 'declined'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-orange-50 text-orange-850 border border-orange-200'
                      }`}>
                        {ret.status === 'requested' && '承运交接中'}
                        {ret.status === 'received' && '已品检退款'}
                        {ret.status === 'declined' && '拒绝退货签收'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {ret.status === 'requested' ? (
                        <button 
                          onClick={() => { setSelectedReturn(ret); }}
                          className="px-2 py-1 bg-neutral-900 hover:bg-black text-white rounded font-bold text-[9.5px] cursor-pointer flex items-center space-x-1 ml-auto"
                        >
                          <PackageCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>收件质检并核销</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-neutral-400 font-mono">已清盘封单</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* DETAILED QUALITY VERIFICATION DIALOG DRAWER */}
          {selectedReturn && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
              <div className="bg-white border border-[#ccc] rounded-lg max-w-sm w-full p-5 space-y-4 shadow-2xl text-xs animate-scaleIn">
                <div className="flex items-center justify-between border-b border-neutral-150 pb-2.5">
                  <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-neutral-800 flex items-center space-x-1">
                    <PackageCheck className="w-4 h-4 text-emerald-600" />
                    <span>退货品控制质检判定</span>
                  </span>
                  <button onClick={() => setSelectedReturn(null)} className="p-1 hover:bg-[#e0e0e0] rounded text-neutral-600 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3.5 font-sans text-neutral-700">
                  <div className="bg-neutral-50 p-3 rounded-lg border border-neutral-200.5 leading-relaxed">
                    <p className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 block font-bold mb-1">Return Parcel Data</p>
                    <p>退货单号: <strong className="text-black">{selectedReturn.id}</strong></p>
                    <p>关联单: <strong className="text-indigo-600">{selectedReturn.orderName} (客户: {selectedReturn.customerName})</strong></p>
                    <p>货品: <strong className="text-neutral-900">{selectedReturn.productTitle} × {selectedReturn.quantity}</strong></p>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Condition and Decision</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        type="button"
                        onClick={() => setInspectState('received')}
                        className={`py-2 px-3 border rounded text-center font-bold tracking-tight transition-all cursor-pointer ${
                          inspectState === 'received' 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-xs' 
                            : 'border-[#ccc] bg-white text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        ✅ 品相完好同意回库
                      </button>
                      <button 
                        type="button"
                        onClick={() => setInspectState('declined')}
                        className={`py-2 px-3 border rounded text-center font-bold tracking-tight transition-all cursor-pointer ${
                          inspectState === 'declined' 
                            ? 'border-red-650 bg-red-50 text-red-800 shadow-xs' 
                            : 'border-[#ccc] bg-white text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        ❌ 划痕残污残缺拒绝
                      </button>
                    </div>
                  </div>

                  {inspectState === 'received' && (
                    <div className="flex items-center space-x-2 bg-[#fafff6] border border-[#d2edbf] p-2.5 rounded-lg">
                      <input 
                        type="checkbox" 
                        id="restockCheck" 
                        checked={restockStockCheck}
                        onChange={() => setRestockStockCheck(!restockStockCheck)}
                        className="rounded border-[#92c575] text-emerald-800 focus:ring-emerald-700 h-3.5 w-3.5 cursor-pointer"
                      />
                      <label htmlFor="restockCheck" className="text-[10px] text-emerald-900 cursor-pointer">
                        同意物理库存恢复 (Auto recalculate catalog inventory count)
                      </label>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-3 border-t border-[#f0f0f0]">
                  <button 
                    onClick={() => setSelectedReturn(null)}
                    className="flex-1 py-1.5 border border-neutral-250 hover:bg-neutral-50 rounded text-center font-bold cursor-pointer"
                  >
                    暂缓判定
                  </button>
                  <button 
                    onClick={submitReturnsDecision}
                    className="flex-1 py-1.5 bg-neutral-900 hover:bg-black text-white text-center font-bold rounded cursor-pointer"
                  >
                    录入判定书 (Confirm Verdict)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}


      {/* SECTION 4: INTELLIGENT ADVISOR PART (策略建议) */}
      <div className="border border-[#e3e3e3] rounded-xl p-4 bg-linear-to-b from-[#fafafa] to-white shadow-2xs text-xs space-y-3.5">
        <div className="flex items-center space-x-1.5 border-b border-[#eee] pb-2.5">
          <ShieldAlert className="w-4 h-4 text-neutral-800" />
          <span className="font-semibold text-xs tracking-tight text-neutral-950 uppercase font-sans">Atelier Nord 智能决策终端 (Merchant Advisor Panel)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="border border-[#eee] bg-white p-3.5 rounded-lg space-y-2 hover:shadow-xs transition-shadow">
            <div className="flex items-center space-x-1 text-emerald-800 font-bold font-mono text-[9px] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>品控退款对账研判</span>
            </div>
            <h5 className="font-bold text-neutral-900 text-[11px] leading-snug">高退款率货品改良：Raw Organic Hemp Tee</h5>
            <p className="text-[10.5px] leading-relaxed text-neutral-600 font-sans">统计分析表明您的「Raw Organic Hemp Tee」退还单占比达到了退货中心的 50%。主要原因为尺码偏大。建议在网店展示页追加红牌粗字说明：建议买家拍偏小一码，可降低约 35% 空运逆向退货物流成本。</p>
          </div>

          <div className="border border-[#eee] bg-white p-3.5 rounded-lg space-y-2 hover:shadow-xs transition-shadow">
            <div className="flex items-center space-x-1 text-indigo-800 font-bold font-mono text-[9px] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
              <span>挽挽单优化升级方案</span>
            </div>
            <h5 className="font-bold text-neutral-900 text-[11px] leading-snug">结账复效刺激：将优惠升级为 20% OFF</h5>
            <p className="text-[10.5px] leading-relaxed text-neutral-600 font-sans">目前断流废弃结账池存留价值达到 €{abandonedCarts.reduce((acc, curr) => acc + (curr.recovered ? 0 : curr.total), 0).toFixed(2)}。原有的 FESTIVE15 挽流激活率现仅 12%。提议点击系统折扣模块新建「FESTIVE20」20%专享券对断流时段 &gt;24 小时大客户定向触包投递。</p>
          </div>

          <div className="border border-[#eee] bg-white p-3.5 rounded-lg space-y-2 hover:shadow-xs transition-shadow">
            <div className="flex items-center space-x-1 text-amber-800 font-bold font-mono text-[9px] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>冷链及海外专线物流适配</span>
            </div>
            <h5 className="font-bold text-neutral-900 text-[11px] leading-snug">顺丰国际 SF Express 自清货配线路</h5>
            <p className="text-[10.5px] leading-relaxed text-neutral-600 font-sans">针对亚洲及法兰克福发往远东的大宗订单包（如 Marcus Aurelius 等 VIP 大额客），在履约发货时采用 SF Express 顺丰国际快线能相较 DHL 省下约 12.5% 空运差价，且自理完税时间节省 1.5 交易日，极高地改善海外 B2B 对账满意度。</p>
          </div>
        </div>
      </div>
    </div>
  );
}
