import * as React from "react";
import type { ReceiptData, ReceiptPaperFormat } from "@/services/printing/receipt.types";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

interface ReceiptViewProps {
  data: ReceiptData;
  format?: ReceiptPaperFormat;
  className?: string;
}

export function ReceiptView({
  data,
  format = "58mm",
  className = "",
}: ReceiptViewProps) {
  const is58 = format === "58mm";
  const maxWidth = is58 ? "max-w-[280px]" : "max-w-[360px]";

  return (
    <div
      className={`mx-auto bg-white text-black p-4 font-mono text-xs shadow-md border border-neutral-200 rounded-sm leading-tight select-none ${maxWidth} ${className}`}
      style={{ fontFamily: "'Courier New', Courier, monospace" }}
    >
      {/* Store Header */}
      <div className="text-center space-y-0.5">
        <h3 className="font-bold text-sm tracking-tight uppercase">
          {data.store.name}
        </h3>
        {data.store.address && (
          <p className="text-[10px] text-neutral-600 leading-snug">
            {data.store.address}
          </p>
        )}
        {data.store.phone && (
          <p className="text-[10px] text-neutral-600">
            Telp: {data.store.phone}
          </p>
        )}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-neutral-400 my-2.5" />

      {/* Transaction Metadata */}
      <div className="space-y-0.5 text-[11px]">
        <div className="flex justify-between">
          <span className="text-neutral-600">No. Invoice</span>
          <span className="font-bold">{data.invoiceNumber}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-600">Waktu</span>
          <span>
            {new Date(data.createdAt).toLocaleString("id-ID", {
              dateStyle: "short",
              timeStyle: "short",
            })}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-neutral-600">Kasir</span>
          <span>{data.cashierName}</span>
        </div>
        {data.customerName && (
          <div className="flex justify-between">
            <span className="text-neutral-600">Pelanggan</span>
            <span>{data.customerName}</span>
          </div>
        )}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-neutral-400 my-2.5" />

      {/* Item List */}
      <div className="space-y-1.5 text-[11px]">
        {data.items.map((item) => (
          <div key={item.id} className="space-y-0.5">
            <div className="font-semibold text-neutral-900 truncate">
              {item.productName}
            </div>
            <div className="flex justify-between text-neutral-700 text-[10px]">
              <span>
                {item.quantity} x {formatRupiah(item.priceAtSale)}
                {item.discountAmount > 0 && (
                  <span className="text-red-600 ml-1">
                    (disc -{formatRupiah(item.discountAmount)})
                  </span>
                )}
              </span>
              <span className="font-bold text-neutral-900">
                {formatRupiah(item.subtotal)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Dashed Separator */}
      <div className="border-b border-dashed border-neutral-400 my-2.5" />

      {/* Totals & Payment */}
      <div className="space-y-1 text-[11px]">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>{formatRupiah(data.subtotal)}</span>
        </div>
        {data.discountAmount > 0 && (
          <div className="flex justify-between text-red-600">
            <span>Diskon Total</span>
            <span>-{formatRupiah(data.discountAmount)}</span>
          </div>
        )}
        <div className="border-b border-neutral-300 my-1" />
        <div className="flex justify-between font-bold text-sm text-neutral-900">
          <span>TOTAL</span>
          <span>{formatRupiah(data.total)}</span>
        </div>
        <div className="flex justify-between text-neutral-700">
          <span>Bayar ({data.paymentMethod})</span>
          <span>{formatRupiah(data.amountPaid)}</span>
        </div>
        <div className="flex justify-between font-bold text-neutral-900">
          <span>Kembalian</span>
          <span>{formatRupiah(data.changeAmount)}</span>
        </div>
      </div>

      {/* Double Separator */}
      <div className="border-b-2 border-double border-neutral-400 my-3" />

      {/* Footer */}
      <div className="text-center text-[10px] text-neutral-600 space-y-0.5 whitespace-pre-line">
        {data.store.footer || "Terima kasih atas kunjungan Anda!"}
      </div>
    </div>
  );
}
