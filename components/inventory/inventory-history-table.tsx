import * as React from "react";
import { History } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { MovementType, type StockMovement } from "@/domain/inventory/types";

interface InventoryHistoryTableProps {
  movements: StockMovement[];
  isLoading: boolean;
  onOpenAdjustmentModal: () => void;
  movementTypeLabels: Record<
    MovementType,
    { label: string; isAddition: boolean; color: string }
  >;
}

export const InventoryHistoryTable = React.memo(function InventoryHistoryTable({
  movements,
  isLoading,
  onOpenAdjustmentModal,
  movementTypeLabels,
}: InventoryHistoryTableProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
      <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between bg-muted/20">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          <h2 className="font-semibold text-sm">Riwayat & Log Mutasi Stok</h2>
        </div>
        <span className="text-xs text-muted-foreground">
          Menampilkan {movements.length} catatan mutasi
        </span>
      </div>

      {isLoading ? (
        <LoadingState message="Memuat riwayat mutasi stok..." />
      ) : movements.length === 0 ? (
        <EmptyState
          icon={History}
          title="Belum ada riwayat mutasi stok"
          description="Mutasi stok otomatis tercatat saat terjadi penjualan, pembelian, atau penyesuaian manual."
          actionLabel="Lakukan Penyesuaian Pertama"
          onAction={onOpenAdjustmentModal}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-40">Waktu</TableHead>
              <TableHead>Produk</TableHead>
              <TableHead>Tipe Mutasi</TableHead>
              <TableHead className="text-center">Perubahan</TableHead>
              <TableHead className="text-center">Sebelum → Sesudah</TableHead>
              <TableHead>Alasan / Keterangan</TableHead>
              <TableHead className="text-right">Operator</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {movements.map((m) => {
              const typeConfig = movementTypeLabels[m.type] ?? {
                label: m.type,
                isAddition: m.quantity > 0,
                color: "text-muted-foreground bg-muted border-border",
              };
              const isPositive = m.quantity > 0;

              return (
                <TableRow key={m.id}>
                  <TableCell className="text-xs text-muted-foreground font-mono">
                    {new Date(m.createdAt).toLocaleString("id-ID", {
                      dateStyle: "short",
                      timeStyle: "short",
                    })}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-foreground">
                      {m.productName ?? `Produk #${m.productId}`}
                    </div>
                    {m.productSku && (
                      <div className="text-[11px] text-muted-foreground font-mono">
                        {m.productSku}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${typeConfig.color}`}
                    >
                      {typeConfig.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-mono font-bold text-sm">
                    <span
                      className={
                        isPositive
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }
                    >
                      {isPositive ? `+${m.quantity}` : `${m.quantity}`}
                    </span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    <span className="text-muted-foreground">{m.stockBefore}</span>
                    <span className="mx-1 text-muted-foreground">→</span>
                    <span className="font-bold text-foreground">{m.stockAfter}</span>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-xs truncate">
                    {m.note ?? "-"}
                  </TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground font-medium">
                    {m.createdByName ?? "Sistem"}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
});