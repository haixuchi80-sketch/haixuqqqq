import React, { useState } from 'react';
import { 
  ShoppingBag, CheckCircle2, Printer, Share2, Mail, Check, 
  RotateCcw, Truck, FileText, X, AlertCircle, RefreshCw, Clipboard
} from 'lucide-react';
import { Order } from '../types';
import { MOCK_PRODUCT_SVGS } from '../data/mockData';
import { useOrderStore } from '../stores/orderStore';
import { useProductStore } from '../stores/productStore';
import { eventBus, OrderEvents, NotificationEvents } from '../events';

interface OrderPanelProps {
  activeOrder: Order;
  handleFulfillOrder: () => void;
  handleRefundOrder: () => void;
}

export default function OrderPanel({
  activeOrder,
  handleFulfillOrder,
  handleRefundOrder,
}: OrderPanelProps) {
  const { updateOrder } = useOrderStore();
  const { products, updateProduct } = useProductStore();

  // Internal visual UI states
  const [activeModal, setActiveModal] = useState<'invoice' | 'fulfill' | 'refund' | null>(null);
  const [copied, setCopied] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [recipientEmail, setRecipientEmail] = useState(activeOrder.customerEmail);
  
  // Fulfillment form variables
  const [carrier, setCarrier] = useState('DHL Express');
  const [trackingNo, setTrackingNo] = useState(`ATN-${Math.floor(100000 + Math.random() * 900000)}`);
  const [insuranceSelected, setInsuranceSelected] = useState(true);

  // Refund form variables
  const [refundType, setRefundType] = useState<'full' | 'partial'>('full');
  const [refundAmount, setRefundAmount] = useState(activeOrder.total);
  const [refundReason, setRefundReason] = useState('买家请求退款 (Customer Remorse)');
  const [autoRestock, setAutoRestock] = useState(true);

  // Helper: Copy tracking/sharing Link to clipboard
  const handleCopyShareLink = () => {
    const shareUrl = `${window.location.origin}/orders/tracking/${activeOrder.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      setCopied(true);
      eventBus.emit(NotificationEvents.CREATED, {
        text: `🔗 追踪链接已成功复制到剪贴板 ! (${activeOrder.name})`
      });
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Helper: Dispatch simulated email invoice
  const handleSendInvoiceEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setEmailSent(true);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `✉️ 官方电子发票成功向 [${recipientEmail}] 发送完成 !`
    });
    setTimeout(() => {
      setEmailSent(false);
    }, 3000);
  };

  // Process Custom Detailed Shipment Fulfillment
  const processCustomFulfillment = () => {
    // 1. Update order record inside the store with dynamic logistics meta
    updateOrder(activeOrder.id, {
      fulfillmentStatus: 'fulfilled',
      // Attach metadata natively
      ...{
        carrier,
        trackingNumber: trackingNo,
        shipmentDate: new Date().toISOString().split('T')[0]
      }
    });

    // 2. Adjust local inventory levels if required
    // (Optional: if the merchant wants strict stock tracking, we count item quantities)
    activeOrder.items.forEach(it => {
      const matchProd = products.find(p => p.id === it.productId);
      if (matchProd) {
        const remainingStock = Math.max(0, matchProd.inventory - it.quantity);
        updateProduct(it.productId, {
          inventory: remainingStock,
          inventoryByLocation: { 'Main Warehouse': remainingStock }
        });
      }
    });

    // 3. Dispatch global events
    eventBus.emit(OrderEvents.FULFILLED, activeOrder);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `🚚 订单号 [${activeOrder.name}] 已发货交付 [${carrier}]。单号: ${trackingNo}`
    });

    setActiveModal(null);
  };

  // Process Custom Refund and Optional Automatic Restocking
  const processCustomRefund = () => {
    const finalRefundTotal = refundType === 'full' ? activeOrder.total : Math.min(Number(refundAmount), activeOrder.total);

    // 1. Update order details in store representation
    updateOrder(activeOrder.id, {
      paymentStatus: 'refunded',
      ...{
        refundReason,
        refundedAmount: finalRefundTotal,
        refundedAt: new Date().toISOString().split('T')[0]
      }
    });

    // 2. Perform automated physical inventory sync restock back into Shopify ledger
    if (autoRestock) {
      activeOrder.items.forEach(it => {
        const targetProd = products.find(p => p.id === it.productId);
        if (targetProd) {
          const replenishedStock = targetProd.inventory + it.quantity;
          updateProduct(it.productId, {
            inventory: replenishedStock,
            inventoryByLocation: { 'Main Warehouse': replenishedStock }
          });
          eventBus.emit(NotificationEvents.CREATED, {
            text: `🔄 商品 [${it.title}] 的 ${it.quantity} 件货品已回库上架，当前库存: ${replenishedStock}`
          });
        }
      });
    }

    // 3. Emit triggers and clean up
    eventBus.emit(OrderEvents.REFUNDED, activeOrder);
    eventBus.emit(NotificationEvents.CREATED, {
      text: `💸 订单 [${activeOrder.name}] 的款项 [€${finalRefundTotal.toFixed(2)}] 已退回。理由: ${refundReason}`
    });

    setActiveModal(null);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* 1. STATUS CARD HEADER */}
      <div className="bg-white border border-[#e3e3e3] p-4.5 rounded-lg space-y-3.5 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="font-mono text-[10px] text-neutral-400 uppercase tracking-wider">Transaction Ledger</span>
            <h3 className="font-bold text-sm tracking-tight text-neutral-950">{activeOrder.name}</h3>
          </div>
          <span className="text-[10px] text-neutral-500 font-mono">
            {new Date(activeOrder.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className="flex flex-wrap gap-2.5 pt-1">
          <span className={`px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider inline-flex items-center space-x-1 ${
            activeOrder.paymentStatus === 'paid' 
              ? 'bg-[#e2ffe9] text-[#125828] border border-[#b2e7bc]' 
              : activeOrder.paymentStatus === 'refunded'
              ? 'bg-neutral-100 text-neutral-600 border border-neutral-300'
              : 'bg-yellow-50 text-amber-900 border border-amber-250'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${activeOrder.paymentStatus === 'paid' ? 'bg-[#125828]' : 'bg-amber-600'}`}></span>
            <span>{activeOrder.paymentStatus}</span>
          </span>

          <span className={`px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider inline-flex items-center space-x-1 ${
            activeOrder.fulfillmentStatus === 'fulfilled' 
              ? 'bg-[#e2ffe9] text-[#125828] border border-[#b2e7bc]' 
              : 'bg-[#fff0e2] text-[#863e00] border border-[#f5cbab]'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full ${activeOrder.fulfillmentStatus === 'fulfilled' ? 'bg-[#125828]' : 'bg-orange-500'}`}></span>
            <span>{activeOrder.fulfillmentStatus}</span>
          </span>
        </div>

        {/* Dynamic tracking metadata display */}
        {((activeOrder as any).carrier || (activeOrder as any).trackingNumber) && (
          <div className="bg-neutral-50 border border-neutral-200.5 p-2.5 rounded-lg flex items-start space-x-2 text-[10px] text-neutral-600">
            <Truck className="w-3.5 h-3.5 text-neutral-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold block text-[9px] uppercase tracking-wider text-black">Logistics Distribution</span>
              <p className="font-mono">
                {((activeOrder as any).carrier)}: <span className="font-bold text-indigo-600 underline">{(activeOrder as any).trackingNumber}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 2. TRANSACTION OPERATIONS PANEL */}
      <div className="bg-white border border-[#e3e3e3] p-4 rounded-lg space-y-3 shadow-2xs">
        <h4 className="font-bold text-[9px] text-[#888] uppercase tracking-widest leading-none border-b border-[#f1f1f1] pb-2">
          Operations Toolkit
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <button 
            onClick={() => setActiveModal('invoice')}
            className="flex items-center justify-center space-x-2.5 px-3 py-2 border border-[#d5d5d5] hover:bg-neutral-50 rounded-lg text-neutral-850 font-medium tracking-tight text-[11px] transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-neutral-500" />
            <span>打印商单</span>
          </button>
          
          <button 
            onClick={handleCopyShareLink}
            className="flex items-center justify-center space-x-2.5 px-3 py-2 border border-[#d5d5d5] hover:bg-neutral-50 rounded-lg text-neutral-850 font-medium tracking-tight text-[11px] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 animate-scaleIn" /> : <Share2 className="w-3.5 h-3.5 text-neutral-550" />}
            <span>{copied ? '已复制' : '复制链接'}</span>
          </button>
        </div>

        {/* Quick Email communication drawer */}
        <form onSubmit={handleSendInvoiceEmail} className="mt-2 text-[11px] border border-neutral-200.5 p-2.5 rounded-lg bg-neutral-50 space-y-1.5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-[#eee] pb-1.5 mb-1.5">
            <span className="font-bold text-[9px] text-neutral-500 uppercase flex items-center space-x-1">
              <Mail className="w-3 h-3" />
              <span>电子发票直发</span>
            </span>
            {emailSent && <span className="text-[9px] text-emerald-600 font-bold uppercase animate-fadeIn">✈️ 发送成功</span>}
          </div>
          <div className="flex space-x-1.5">
            <input 
              type="email" 
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="customer@domain.com"
              className="flex-1 bg-white border border-neutral-250 px-2 py-1 text-[10px] font-mono rounded focus:outline-none focus:ring-1 focus:ring-black"
              required 
            />
            <button 
              type="submit" 
              className="bg-neutral-900 hover:bg-black text-white px-2 py-1 rounded text-[10px] font-bold tracking-tight active:scale-95 transition-transform"
            >
              发送
            </button>
          </div>
        </form>
      </div>

      {/* 3. ORDERED ITEMS DETAILS WITH IMAGES */}
      <div className="bg-white border border-[#e3e3e3] p-4 rounded-lg space-y-3 shadow-2xs">
        <h4 className="font-bold text-[9px] text-[#888] uppercase tracking-widest leading-none border-b border-[#f1f1f1] pb-2">
          Ordered Items ({activeOrder.items.length})
        </h4>
        <div className="divide-y divide-[#f1f1f1]">
          {activeOrder.items.map((it, idx) => (
            <div key={idx} className="flex items-center justify-between py-2.5">
              <div className="flex items-center space-x-3">
                {/* Dynamically render item vectors */}
                <div className="w-10 h-10 border border-neutral-200 bg-[#fbfbfb] rounded-lg flex items-center justify-center shrink-0 shadow-2xs transition-transform hover:scale-105">
                  <div dangerouslySetInnerHTML={{ __html: MOCK_PRODUCT_SVGS[it.image as keyof typeof MOCK_PRODUCT_SVGS || 'wallet'] }} />
                </div>
                <div>
                  <p className="font-bold text-neutral-950 truncate max-w-[170px] leading-tight text-[11px]">{it.title}</p>
                  <span className="text-[10px] text-neutral-400 font-mono block mt-0.5">Qty: {it.quantity} × €{it.price.toFixed(2)}</span>
                </div>
              </div>
              <span className="font-bold font-mono text-neutral-910">€{(it.quantity * it.price).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Detailed accounts breakdowns */}
        <div className="border-t border-[#f1f1f1] pt-2 space-y-1.5 text-[11px] font-sans">
          <div className="flex justify-between text-neutral-500">
            <span>Subtotal</span>
            <span className="font-mono">€{activeOrder.subtotal.toFixed(2)}</span>
          </div>
          {activeOrder.discountAmount && (
            <div className="flex justify-between text-[#125828] font-medium">
              <span>Discount ({activeOrder.discountCode})</span>
              <span className="font-mono">-€{activeOrder.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-neutral-500">
            <span>Tax (19% VAT)</span>
            <span className="font-mono">€{activeOrder.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-neutral-500">
            <span>Artisan Shipping</span>
            <span className="font-mono">€{activeOrder.shipping.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-extrabold text-[#111] text-xs pt-2 border-t border-dashed border-[#e3e3e3]">
            <span>Invoice Total</span>
            <span className="font-mono">€{activeOrder.total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* 4. BUYER CORRESPONDENCE DETAILS */}
      <div className="bg-white border border-[#e3e3e3] p-4 rounded-lg space-y-2.5 shadow-2xs">
        <h4 className="font-bold text-[9px] text-[#888] uppercase tracking-widest border-b border-[#f1f1f1] pb-2">
          Customer Records
        </h4>
        <div>
          <p className="font-bold text-neutral-950">{activeOrder.customerName}</p>
          <p className="text-[10px] text-neutral-450 font-mono mt-0.5">{activeOrder.customerEmail}</p>
        </div>
        {activeOrder.notes && (
          <div className="bg-neutral-50 p-2.5 border border-[#e8e8e8] rounded-lg text-neutral-600 leading-relaxed text-[10.5px]">
            <strong className="font-sans font-semibold text-neutral-900 block mb-0.5 uppercase tracking-wide text-[9px]">Buyer Comment:</strong> 
            {activeOrder.notes}
          </div>
        )}
      </div>

      {/* 5. PRIMARY STRATEGIC TRIGGERS (FULFILLMENT AND RETURN DECISIONS) */}
      <div className="space-y-2 pb-2">
        {activeOrder.fulfillmentStatus === 'unfulfilled' && (
          <button 
            onClick={() => setActiveModal('fulfill')}
            className="w-full bg-neutral-900 hover:bg-black text-white text-center py-2.5 flex items-center justify-center space-x-2 text-[11px] font-bold rounded-lg transition-colors cursor-pointer hover:shadow-md"
          >
            <Truck className="w-4 h-4" />
            <span>开始货品履约 (Trigger Fulfillment)</span>
          </button>
        )}
        
        {activeOrder.paymentStatus === 'paid' && (
          <button 
            onClick={() => setActiveModal('refund')}
            className="w-full px-3 py-2.5 border border-[#e3e3e3] hover:bg-neutral-50 rounded-lg text-neutral-850 font-semibold tracking-tight text-[11px] transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-neutral-650" />
            <span>财务退款清结算 (Process Refund Ledger)</span>
          </button>
        )}
      </div>

      {/* ==========================================
          MODALS & OVERLAYS CONTAINER (High Fidelity)
          ========================================== */}
      
      {/* A. DIGITAL INVOICE PRINT PREVIEW MODAL */}
      {activeModal === 'invoice' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#ccc] rounded-lg max-w-2xl w-full flex flex-col h-[85vh] shadow-2xl animate-scaleIn">
            {/* Modal Controls Header */}
            <div className="flex items-center justify-between border-b border-neutral-200.5 p-4 bg-neutral-50/80 shrink-0">
              <span className="font-mono text-[10px] font-bold tracking-wider text-neutral-800 uppercase flex items-center space-x-1.5">
                <FileText className="w-4 h-4" />
                <span>电子发票开立预览 (Invoice Dispatching Canvas)</span>
              </span>
              <div className="flex items-center space-x-2">
                <button 
                  onClick={() => window.print()}
                  className="flex items-center space-x-1.5 bg-neutral-900 hover:bg-black text-white px-3 py-1.5 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>唤醒打印 (Print Direct)</span>
                </button>
                <button 
                  onClick={() => setActiveModal(null)}
                  className="p-1.5 hover:bg-[#e0e0e0] text-neutral-600 rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Print Area content */}
            <div id="printable-area" className="flex-1 overflow-y-auto p-10 space-y-8 bg-white font-sans text-xs max-w-[210mm] mx-auto text-black leading-relaxed">
              {/* Invoice Layout Banner */}
              <div className="flex items-start justify-between border-b border-black pb-6">
                <div>
                  <h1 className="text-xl font-extrabold uppercase tracking-tight">Atelier Nord</h1>
                  <p className="text-[10px] text-neutral-500 font-mono mt-1">Official Authorized Commerce Receipt</p>
                  <p className="text-[10px] text-neutral-500 font-mono">Tax Node: EU-FR83921829 // Berlin Terminal</p>
                </div>
                <div className="text-right">
                  <h2 className="text-lg font-bold font-mono text-neutral-800">INVOICE</h2>
                  <p className="text-[10px] font-mono mt-1">NO: <span className="font-bold underline text-indigo-600">{activeOrder.id}</span></p>
                  <p className="text-[10px] text-neutral-500 font-mono">Date: {new Date(activeOrder.createdAt).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Bill to metadata */}
              <div className="grid grid-cols-2 gap-4 text-[11px]">
                <div className="space-y-1">
                  <span className="font-bold uppercase tracking-wider text-[9px] text-neutral-400 block font-mono">Issuer / Merchant Outlet</span>
                  <p className="font-semibold">Atelier Nord Workspace</p>
                  <p className="text-neutral-500">Mauerstraße 12, 10117 Berlin, Deutschland</p>
                  <p className="text-neutral-500 font-mono">operations@atelier-nord.com</p>
                </div>
                <div className="space-y-1 text-right">
                  <span className="font-bold uppercase tracking-wider text-[9px] text-neutral-400 block font-mono">Bill and Consignee To</span>
                  <p className="font-semibold">{activeOrder.customerName}</p>
                  <p className="text-neutral-500">{activeOrder.customerEmail}</p>
                  <p className="text-neutral-500 font-mono">ID ref: {activeOrder.customerName.replace(' ', '_').toLowerCase()}</p>
                </div>
              </div>

              {/* Table ledger */}
              <table className="w-full text-left border-collapse text-[11px] layout-fixed">
                <thead>
                  <tr className="border-y border-black font-mono text-[9px] uppercase tracking-wider text-neutral-500 bg-neutral-50/50">
                    <th className="py-2.5 px-1 text-left">Product / SKU description</th>
                    <th className="py-2.5 px-1 text-center w-24">Price (UnitPrice)</th>
                    <th className="py-2.5 px-1 text-center w-16">Qty</th>
                    <th className="py-2.5 px-1 text-right w-24">Total Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {activeOrder.items.map((it, idx) => (
                    <tr key={idx} className="font-sans">
                      <td className="py-3 px-1">
                        <p className="font-bold text-neutral-900">{it.title}</p>
                        <span className="text-[9px] text-neutral-400 font-mono block mt-0.5">ProductRef ID: {it.productId}</span>
                      </td>
                      <td className="py-3 px-1 text-center font-mono">€{it.price.toFixed(2)}</td>
                      <td className="py-3 px-1 text-center font-mono">{it.quantity}</td>
                      <td className="py-3 px-1 text-right font-bold font-mono">€{(it.quantity * it.price).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Invoicing aggregates */}
              <div className="flex justify-between items-start pt-4 border-t border-black">
                <div className="w-1/2 space-y-1 text-[10px] text-[#666]">
                  <p className="font-bold text-[9px] uppercase tracking-wider text-black">Ledger Certification Remarks</p>
                  <p>All currency items calculated under standard EU VAT standards (19%). Payment clearance settled in official currency. Standard shipping terms applied.</p>
                </div>
                <div className="w-1/3 space-y-2 text-[11px] font-sans text-right">
                  <div className="flex justify-between text-neutral-500">
                    <span>Subtotal:</span>
                    <span className="font-mono">€{activeOrder.subtotal.toFixed(2)}</span>
                  </div>
                  {activeOrder.discountAmount && (
                    <div className="flex justify-between text-[#125828] font-bold">
                      <span>Discount ({activeOrder.discountCode}):</span>
                      <span className="font-mono">-€{activeOrder.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-neutral-500">
                    <span>VAT Included:</span>
                    <span className="font-mono">€{activeOrder.tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-neutral-500">
                    <span>Shipping Insurance:</span>
                    <span className="font-mono">€{activeOrder.shipping.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-extrabold text-black text-sm pt-2 border-t border-black">
                    <span>Grand Total:</span>
                    <span className="font-mono">€{activeOrder.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Seal signatures */}
              <div className="flex justify-between items-end pt-12 text-[10px] text-neutral-400">
                <div className="space-y-1">
                  <p className="font-mono text-black font-semibold uppercase tracking-wider text-[8px]">Merchant Seal</p>
                  <div className="w-24 h-8 border border-neutral-200 border-dashed rounded flex items-center justify-center font-mono text-[8px] tracking-wider text-neutral-400">
                    ATELIER NORD
                  </div>
                </div>
                <div className="text-right font-mono text-neutral-350">
                  <p>Authorized Signature // Admin OS</p>
                  <p className="mt-4 text-[8px] text-neutral-400">Verified electronically under Token: {activeOrder.id.toUpperCase()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B. HIGH FIDELITY LOGISTICS FULFILLMENT MODAL */}
      {activeModal === 'fulfill' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#ccc] rounded-lg max-w-md w-full p-5 space-y-4 shadow-2xl animate-scaleIn text-xs">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-neutral-800">
                🚀 物流分发安排 (Shipment Despatch Centre)
              </span>
              <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-[#e0e0e0] rounded text-neutral-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Consignee Name</label>
                <div className="bg-neutral-50 px-2.5 py-1.5 rounded text-neutral-700 font-semibold">{activeOrder.customerName}</div>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Select Delivery Carrier</label>
                <select 
                  value={carrier} 
                  onChange={(e) => setCarrier(e.target.value)}
                  className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono"
                >
                  <option value="DHL Premium Express">DHL Premium Express (推荐/最安)</option>
                  <option value="FedEx Express International">FedEx Express International</option>
                  <option value="SF Express Intl.">SF Express (顺丰国际对账管线)</option>
                  <option value="PostNL Standard">PostNL Registered Mail</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Tracking Code Number</label>
                <input 
                  type="text" 
                  value={trackingNo}
                  onChange={(e) => setTrackingNo(e.target.value)}
                  className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono font-bold text-indigo-700"
                />
              </div>

              <div className="flex items-center space-x-2 bg-neutral-50 border border-[#dfdfdf] p-2.5 rounded-lg">
                <input 
                  type="checkbox" 
                  id="insurance" 
                  checked={insuranceSelected}
                  onChange={() => setInsuranceSelected(!insuranceSelected)}
                  className="rounded border-[#aaa] text-neutral-900 focus:ring-black h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="insurance" className="text-[10.5px] text-neutral-600 cursor-pointer">
                  保价声明 (Insured Parcel) - 自动开启全额货保保障协议
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#f0f0f0]">
              <button 
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 border border-neutral-250 hover:bg-neutral-50 rounded text-center font-bold tracking-tight text-neutral-700 cursor-pointer"
              >
                取消
              </button>
              <button 
                onClick={processCustomFulfillment}
                className="flex-1 py-1.5 bg-neutral-900 hover:bg-black text-white text-center font-bold tracking-tight rounded cursor-pointer"
              >
                分发派送 (Dispatch Carrier)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C. DETAILED REFUND AND AUTO-RESTOCK CONTROL MODAL */}
      {activeModal === 'refund' && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white border border-[#ccc] rounded-lg max-w-md w-full p-5 space-y-4 shadow-2xl animate-scaleIn text-xs">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5 col-span-2">
              <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-neutral-800 flex items-center space-x-1">
                <RotateCcw className="w-3.5 h-3.5 text-danger" />
                <span>原路财务退款 (Reverse Settlement)</span>
              </span>
              <button onClick={() => setActiveModal(null)} className="p-1 hover:bg-[#e0e0e0] rounded text-neutral-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Refund Method Option</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => { setRefundType('full'); setRefundAmount(activeOrder.total); }}
                    className={`py-2 px-3 border rounded text-center font-bold transition-all cursor-pointer ${
                      refundType === 'full' 
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-xs' 
                        : 'border-[#ccc] bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    全额退款 (的全额 €{activeOrder.total.toFixed(2)})
                  </button>
                  <button 
                    onClick={() => setRefundType('partial')}
                    className={`py-2 px-3 border rounded text-center font-bold transition-all cursor-pointer ${
                      refundType === 'partial' 
                        ? 'border-neutral-900 bg-neutral-900 text-white shadow-xs' 
                        : 'border-[#ccc] bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    部分款额 (Partial Sum)
                  </button>
                </div>
              </div>

              {refundType === 'partial' && (
                <div className="space-y-1.5 animate-fadeIn">
                  <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Enter Custom Refund EUR (€)</label>
                  <input 
                    type="number" 
                    max={activeOrder.total}
                    value={refundAmount}
                    onChange={(e) => setRefundAmount(Math.min(activeOrder.total, Number(e.target.value)))}
                    className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-mono font-bold text-red-600"
                  />
                  <span className="text-[9px] text-neutral-400 block font-mono">限额: 不能多于总交割额度 €{activeOrder.total}</span>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-bold text-[10px] uppercase text-neutral-550 block font-mono">Reason for Refund Request</label>
                <select 
                  value={refundReason} 
                  onChange={(e) => setRefundReason(e.target.value)}
                  className="w-full bg-white border border-neutral-250 px-2.5 py-1.5 rounded focus:outline-none focus:ring-1 focus:ring-black font-sans"
                >
                  <option value="买家要求撤销 (Customer requested cancellation before despatch)">买家要求撤销发货</option>
                  <option value="尺码或货物不符其意愿 (Size / Design mismatch)">尺码或材质不合适</option>
                  <option value="送达过程残破或丢件 (Item Damaged / Lost carriage)">货物理赔/残破破损</option>
                  <option value="欺诈性订单对账 (Fraudulent charge detection)">防欺诈稽核清退出</option>
                </select>
              </div>

              <div className="flex items-center space-x-2.5 bg-[#fafff6] border border-[#d2edbf] p-3 rounded-lg">
                <input 
                  type="checkbox" 
                  id="autostock" 
                  checked={autoRestock}
                  onChange={() => setAutoRestock(!autoRestock)}
                  className="rounded border-[#92c575] text-emerald-800 focus:ring-emerald-700 h-3.5 w-3.5 cursor-pointer"
                />
                <label htmlFor="autostock" className="text-[10.5px] font-sans font-semibold text-emerald-900 cursor-pointer">
                  自动加回物理库存上架 (Sync Stock back to Catalog)
                </label>
              </div>
            </div>

            <div className="flex gap-2 pt-3 border-t border-[#f0f0f0]">
              <button 
                onClick={() => setActiveModal(null)}
                className="flex-1 py-2 border border-neutral-250 hover:bg-neutral-50 rounded text-center font-bold tracking-tight text-neutral-700 cursor-pointer"
              >
                放弃
              </button>
              <button 
                onClick={processCustomRefund}
                className="flex-1 py-1.5 bg-red-600 hover:bg-red-700 text-white text-center font-bold tracking-tight rounded cursor-pointer"
              >
                确认退款入账 (Process Refund)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
