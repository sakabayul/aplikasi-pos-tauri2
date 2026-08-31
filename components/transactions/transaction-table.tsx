"use client";

import * as React from "react";
import { ReceiptText, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import type { Transaction } from "@/domain/transactions/types";

export type TransactionListItem = Transaction & {
  userName?: string;
  customerName?: string | null;
  totalItems?: number;
};

interface TransactionTableProps {
  isLoading: boolean;
  transactions: TransactionListItem[];
  onOpenDetail: (txId: number) => void;
  formatRupiah: (amount: number) => string;
}

export function TransactionTable({
  isLoading,
  transactions,
  onOpenDetail,
  formatRupiah,
}: TransactionTableProps) {
  if (isLoading) {
    return <LoadingState message="Memuat riwayat transaksi..." />;
  }

  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={ReceiptText}
        title="Belum ada transaksi penjualan"
        description="Lakukan checkout penjualan pertama di menu POS Kasir untuk mencatat transaksi."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableHead className="w-45">No. Invoice</TableHead>
          <TableHead>Waktu Transaksi</TableHead>
          <TableHead>Kasir</TableHead>
          <TableHead className="text-center">Jumlah Item</TableHead>
          <TableHead className="text-right">Total Belanja</TableHead>
          <TableHead className="text-center">Metode</TableHead>
          <TableHead className="text-center">Status</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => {
          const hasReturn = (tx.totalReturnedAmount ?? 0) > 0;
          const netAmount = tx.total - (tx.totalReturnedAmount ?? 0);

          return (
            <TableRow key={tx.id}>
              <TableCell className="font-mono text-xs font-bold text-primary">
                {tx.invoiceNumber}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground font-mono">
                {new Date(tx.createdAt).toLocaleString("id-ID", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </TableCell>
              <TableCell className="text-xs font-medium">
                {tx.userName ?? "Kasir"}
              </TableCell>
              <TableCell className="text-center text-xs font-semibold">
                {tx.totalItems ?? "-"} item
              </TableCell>
              <TableCell className="text-right font-mono">
                <div className="font-bold text-sm">{formatRupiah(tx.total)}</div>
                {hasReturn && (
                  <div className="text-[11px] text-destructive font-semibold">
                    Retur: -{formatRupiah(tx.totalReturnedAmount!)}
                  </div>
                )}
              </TableCell>
              <TableCell className="text-center">
                <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                  {tx.paymentMethod}
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                {hasReturn ? (
                  netAmount <= 0 ? (
                    <Badge variant="destructive" className="text-[10px]">
                      Diretur Total
                    </Badge>
                  ) : (
                    <Badge
                      variant="warning"
                      className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20"
                    >
                      Diretur Sebagian
                    </Badge>
                  )
                ) : (
                  <Badge variant="success" className="text-[10px]">
                    Selesai
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenDetail(tx.id)}
                  className="h-8 px-2.5 text-xs gap-1 hover:bg-muted"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Rincian</span>
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}