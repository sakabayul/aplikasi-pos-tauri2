import * as React from "react";
import Link from "next/link";
import { Clock, ChevronRight, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { formatRupiah } from "@/lib/utils";
import type { DashboardKPIs } from "@/domain/dashboard/types";

interface RecentTransactionsTableProps {
  transactions: DashboardKPIs["recentTransactions"];
}

export const RecentTransactionsTable = React.memo(function RecentTransactionsTable({
  transactions,
}: RecentTransactionsTableProps) {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <span>Transaksi Terakhir</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-0.5">
            5 transaksi penjualan terbaru beserta status pengembalian retur
          </p>
        </div>
        <Link href="/transactions">
          <Button variant="ghost" size="sm" className="text-xs gap-1">
            <span>Lihat Semua</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="p-0">
        {transactions.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={ReceiptText}
              title="Belum ada transaksi"
              description="Transaksi yang berhasil dicetak akan muncul di sini."
            />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead>No. Invoice</TableHead>
                <TableHead>Pelanggan / Kasir</TableHead>
                <TableHead className="text-center">Metode</TableHead>
                <TableHead className="text-right">Total Transaksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">
                    {tx.invoiceNumber}
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-medium">{tx.customerName ?? "Pelanggan Umum"}</div>
                    <div className="text-[10px] text-muted-foreground">Kasir: {tx.userName}</div>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                      {tx.paymentMethod}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    <div className="font-bold text-sm">{formatRupiah(tx.totalAmount)}</div>
                    {tx.returnedAmount > 0 && (
                      <div className="text-[10px] text-destructive font-semibold">
                        Retur: -{formatRupiah(tx.returnedAmount)} (Net: {formatRupiah(tx.netAmount)})
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
});