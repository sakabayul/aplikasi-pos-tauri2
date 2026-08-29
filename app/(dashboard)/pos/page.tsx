"use client";

import { ReceiptPreviewDialog } from "@/components/pos/receipt-preview-dialog";
import { PosProductCatalog } from "@/components/pos/pos-product-catalog";
import { PosCartPanel } from "@/components/pos/pos-cart-panel";
import { PosPaymentModal } from "@/components/pos/pos-payment-modal";
import { PosSuccessDialog } from "@/components/pos/pos-success-dialog";
import { usePOS } from "@/hooks/use-pos";


export default function POSPage() {
  const pos = usePOS();

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
      <PosProductCatalog
        products={pos.products}
        categories={pos.categories}
        isLoading={pos.isLoading}
        search={pos.search}
        onSearchChange={pos.setSearch}
        barcodeInput={pos.barcodeInput}
        onBarcodeInputChange={pos.setBarcodeInput}
        onBarcodeSubmit={pos.handleBarcodeSubmit}
        selectedCategoryId={pos.selectedCategoryId}
        onSelectCategory={pos.setSelectedCategoryId}
        onAddToCart={pos.handleAddToCart}
        formatRupiah={pos.formatRupiah}
        searchInputRef={pos.searchInputRef}
        barcodeInputRef={pos.barcodeInputRef}
      />

      <PosCartPanel
        cartItems={pos.cartItems}
        customers={pos.customers}
        customerId={pos.customerId}
        onCustomerIdChange={pos.setCustomerId}
        transactionDiscount={pos.transactionDiscount}
        onDiscountChange={pos.setTransactionDiscount}
        totalItems={pos.totalItems}
        subtotalAmount={pos.subtotalAmount}
        totalAmount={pos.totalAmount}
        onClearCart={pos.clearCart}
        onRemoveItem={pos.removeItem}
        onUpdateQuantity={pos.updateQuantity}
        onOpenPayment={pos.openPaymentModal}
        formatRupiah={pos.formatRupiah}
      />

      <PosPaymentModal
        isOpen={pos.isPaymentOpen}
        onOpenChange={pos.setIsPaymentOpen}
        totalAmount={pos.totalAmount}
        cashReceived={pos.cashReceived}
        onCashReceivedChange={pos.setCashReceived}
        isProcessing={pos.isProcessing}
        onSubmit={pos.handleCheckout}
        getQuickCashOptions={pos.getQuickCashOptions}
        formatRupiah={pos.formatRupiah}
      />

      <PosSuccessDialog
        completedTx={pos.completedTx}
        onClose={() => pos.setCompletedTx(null)}
        onOpenReceiptPreview={pos.handleOpenReceiptPreview}
        formatRupiah={pos.formatRupiah}
      />

      <ReceiptPreviewDialog
        open={pos.isPreviewOpen}
        onOpenChange={pos.setIsPreviewOpen}
        receiptData={pos.previewReceipt}
      />
    </div>
  );
}