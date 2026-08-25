import { SettingsRepository } from "@/repositories/settings/settings.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { TransactionWithItems } from "@/domain/transactions/types";
import type {
  ReceiptData,
  ReceiptPaperFormat,
  ReceiptStoreInfo,
} from "./receipt.types";

const DEFAULT_STORE_INFO: ReceiptStoreInfo = {
  name: "Toko Retail Sejahtera",
  address: "Jl. Merdeka No. 123, Jakarta",
  phone: "0812-3456-7890",
  email: "info@tokosejahtera.com",
  footer: "Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar/dikembalikan.",
};

export class PrintingService {
  private settingsRepo: SettingsRepository;

  constructor() {
    this.settingsRepo = new SettingsRepository();
  }

  /**
   * Retrieves current store information from database settings.
   */
  async getStoreInfo(): Promise<ReceiptStoreInfo> {
    if (!isTauriEnvironment()) {
      return DEFAULT_STORE_INFO;
    }

    try {
      const settings = await this.settingsRepo.getAll();
      return {
        name: settings.store_name || DEFAULT_STORE_INFO.name,
        address: settings.store_address || DEFAULT_STORE_INFO.address,
        phone: settings.store_phone || DEFAULT_STORE_INFO.phone,
        email: settings.store_email || DEFAULT_STORE_INFO.email,
        footer: settings.receipt_footer || DEFAULT_STORE_INFO.footer,
      };
    } catch (err) {
      console.error("Failed to load store settings for receipt:", err);
      return DEFAULT_STORE_INFO;
    }
  }

  /**
   * Transforms TransactionWithItems into a standardized ReceiptData object.
   */
  async buildReceiptData(
    tx: TransactionWithItems,
    customStore?: ReceiptStoreInfo
  ): Promise<ReceiptData> {
    const store = customStore ?? (await this.getStoreInfo());

    return {
      store,
      invoiceNumber: tx.invoiceNumber,
      createdAt: tx.createdAt,
      cashierName: tx.userName ?? `Kasir #${tx.cashierId}`,
      customerName: tx.customerName ?? null,
      items: tx.items.map((item) => ({
        id: Number(item.id),
        productName: item.productName,
        productSku: item.productSku,
        quantity: item.quantity,
        priceAtSale: item.priceAtSale,
        discountAmount: item.discountAmount,
        subtotal: item.subtotal,
      })),
      subtotal: tx.subtotal,
      discountAmount: tx.discountAmount,
      taxAmount: 0,
      total: tx.total,
      paymentMethod: tx.paymentMethod.toUpperCase(),
      amountPaid: tx.amountPaid,
      changeAmount: tx.changeAmount,
      notes: tx.notes,
    };
  }

  /**
   * Generates formatted HTML for thermal receipt printing.
   */
  generateReceiptHtml(
    data: ReceiptData,
    format: ReceiptPaperFormat = "58mm"
  ): string {
    const is58 = format === "58mm";
    const widthCss = is58 ? "48mm" : format === "80mm" ? "72mm" : "100%";
    const fontSize = is58 ? "11px" : "12px";

    const formatRp = (num: number) =>
      new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
      }).format(num);

    const itemsHtml = data.items
      .map((item) => {
        return `
        <div style="margin-bottom: 4px;">
          <div style="font-weight: bold;">${item.productName}</div>
          <div style="display: flex; justify-content: space-between; font-size: 0.9em;">
            <span>${item.quantity} x ${formatRp(item.priceAtSale)}${
              item.discountAmount > 0 ? ` (disc -${formatRp(item.discountAmount)})` : ""
            }</span>
            <span style="font-weight: bold;">${formatRp(item.subtotal)}</span>
          </div>
        </div>
      `;
      })
      .join("");

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Struk - ${data.invoiceNumber}</title>
        <style>
          @page {
            size: ${format === "A4" ? "A4" : "auto"};
            margin: 0;
          }
          body {
            font-family: 'Courier New', Courier, monospace, sans-serif;
            font-size: ${fontSize};
            line-height: 1.3;
            color: #000;
            background: #fff;
            margin: 0;
            padding: 10px;
            width: ${widthCss};
            max-width: ${widthCss};
          }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .bold { font-weight: bold; }
          .divider {
            border-top: 1px dashed #000;
            margin: 6px 0;
          }
          .double-divider {
            border-top: 1px double #000;
            margin: 6px 0;
          }
          .row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 2px;
          }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <!-- Header Toko -->
        <div class="text-center">
          <div class="bold" style="font-size: 1.2em; text-transform: uppercase;">${data.store.name}</div>
          ${data.store.address ? `<div>${data.store.address}</div>` : ""}
          ${data.store.phone ? `<div>Telp: ${data.store.phone}</div>` : ""}
        </div>

        <div class="divider"></div>

        <!-- Info Transaksi -->
        <div>
          <div class="row">
            <span>No. Invoice</span>
            <span class="bold">${data.invoiceNumber}</span>
          </div>
          <div class="row">
            <span>Waktu</span>
            <span>${new Date(data.createdAt).toLocaleString("id-ID", {
              dateStyle: "short",
              timeStyle: "short",
            })}</span>
          </div>
          <div class="row">
            <span>Kasir</span>
            <span>${data.cashierName}</span>
          </div>
          ${
            data.customerName
              ? `<div class="row"><span>Pelanggan</span><span>${data.customerName}</span></div>`
              : ""
          }
        </div>

        <div class="divider"></div>

        <!-- Items Belanja -->
        <div>
          ${itemsHtml}
        </div>

        <div class="divider"></div>

        <!-- Rincian Total -->
        <div>
          <div class="row">
            <span>Subtotal</span>
            <span>${formatRp(data.subtotal)}</span>
          </div>
          ${
            data.discountAmount > 0
              ? `<div class="row"><span>Diskon</span><span>-${formatRp(data.discountAmount)}</span></div>`
              : ""
          }
          <div class="divider"></div>
          <div class="row bold" style="font-size: 1.1em;">
            <span>TOTAL</span>
            <span>${formatRp(data.total)}</span>
          </div>
          <div class="row">
            <span>Bayar (${data.paymentMethod})</span>
            <span>${formatRp(data.amountPaid)}</span>
          </div>
          <div class="row bold">
            <span>Kembalian</span>
            <span>${formatRp(data.changeAmount)}</span>
          </div>
        </div>

        <div class="double-divider"></div>

        <!-- Footer -->
        <div class="text-center" style="font-size: 0.9em; margin-top: 8px; white-space: pre-line;">
          ${data.store.footer || "Terima kasih atas kunjungan Anda!"}
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Triggers native print dialog via hidden iframe.
   */
  printReceipt(data: ReceiptData, format: ReceiptPaperFormat = "58mm"): void {
    if (typeof window === "undefined") return;

    const html = this.generateReceiptHtml(data, format);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";

    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentWindow?.document;
    if (!iframeDoc) return;

    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();

    iframe.contentWindow?.focus();
    setTimeout(() => {
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  }

  /**
   * Generates and prints a test receipt.
   */
  async printTestReceipt(format: ReceiptPaperFormat = "58mm"): Promise<void> {
    const store = await this.getStoreInfo();
    const testData: ReceiptData = {
      store,
      invoiceNumber: "TEST-PRINT-0001",
      createdAt: new Date().toISOString(),
      cashierName: "Uji Coba Printer",
      customerName: "Pelanggan Test",
      items: [
        {
          id: 1,
          productName: "Uji Cetak Produk A",
          productSku: "TEST-A",
          quantity: 2,
          priceAtSale: 10000,
          discountAmount: 0,
          subtotal: 20000,
        },
        {
          id: 2,
          productName: "Uji Cetak Produk B (Diskon)",
          productSku: "TEST-B",
          quantity: 1,
          priceAtSale: 15000,
          discountAmount: 5000,
          subtotal: 10000,
        },
      ],
      subtotal: 35000,
      discountAmount: 5000,
      taxAmount: 0,
      total: 30000,
      paymentMethod: "CASH",
      amountPaid: 50000,
      changeAmount: 20000,
      notes: "Cetak Uji Coba Printer Thermal",
    };

    this.printReceipt(testData, format);
  }
}

export const printingService = new PrintingService();
