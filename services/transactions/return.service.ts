import { ReturnRepository, type CreateReturnInput } from "@/repositories/transactions/return.repository";
import { isTauriEnvironment } from "@/db/connection";
import type { Result } from "@/types/common";

export class ReturnService {
  private repo: ReturnRepository;

  constructor() {
    this.repo = new ReturnRepository();
  }

  async processReturn(input: CreateReturnInput): Promise<Result<{ returnId: number; totalRefund: number }>> {
    try {
      if (!input.reason || input.reason.trim().length === 0) {
        return { success: false, error: "Alasan retur barang wajib diisi." };
      }

      const activeItems = input.items.filter((i) => i.quantity > 0);
      if (activeItems.length === 0) {
        return { success: false, error: "Pilih setidaknya 1 item dengan kuantitas lebih dari 0 untuk diretur." };
      }

      if (isTauriEnvironment()) {
        const res = await this.repo.createReturnAtomic({
          ...input,
          items: activeItems,
        });
        return { success: true, data: { returnId: Number(res.returnId), totalRefund: res.totalRefund } };
      }

      // Mock
      const totalRefund = activeItems.reduce((sum, item) => sum + item.refundAmount, 0);
      return { success: true, data: { returnId: 99, totalRefund } };
    } catch (err) {
      return {
        success: false,
        error: `Gagal memproses retur: ${err instanceof Error ? err.message : String(err)}`,
      };
    }
  }

  async getReturnedQuantities(transactionId: number): Promise<Record<number, number>> {
    if (!isTauriEnvironment()) return {};
    return this.repo.getReturnedQuantityMap(transactionId);
  }
}

export const returnService = new ReturnService();
