"use client";

import * as React from "react";
import { ArrowDownLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Expense } from "@/domain/expenses/types";

interface ExpensesTableProps {
  isLoading: boolean;
  expenses: (Expense & { categoryName?: string; userName?: string })[];
  onAddExpenseClick: () => void;
  onDeleteExpense: (expense: Expense) => void;
  formatRupiah: (val: number) => string;
}

export function ExpensesTable({
  isLoading,
  expenses,
  onAddExpenseClick,
  onDeleteExpense,
  formatRupiah,
}: ExpensesTableProps) {
  if (isLoading) {
    return <LoadingState message="Memuat data pengeluaran..." />;
  }

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={ArrowDownLeft}
        title="Belum ada pengeluaran dicatat"
        description="Catat pengeluaran operasional toko seperti biaya plastik, listrik, atau ATK kasir."
        actionLabel="Catat Pengeluaran Baru"
        onAction={onAddExpenseClick}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableHead>Waktu</TableHead>
          <TableHead>Kategori</TableHead>
          <TableHead>Keterangan</TableHead>
          <TableHead>Dicatat Oleh</TableHead>
          <TableHead className="text-right">Nominal (Rp)</TableHead>
          <TableHead className="text-right">Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((exp) => (
          <TableRow key={exp.id}>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {new Date(exp.createdAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </TableCell>
            <TableCell>
              <Badge variant="outline" className="text-[10px] uppercase font-semibold">
                {exp.categoryName}
              </Badge>
            </TableCell>
            <TableCell className="font-medium text-sm">
              {exp.description}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {exp.userName ?? "Kasir"}
            </TableCell>
            <TableCell className="text-right font-mono font-bold text-sm text-destructive">
              -{formatRupiah(exp.amount)}
            </TableCell>
            <TableCell className="text-right">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDeleteExpense(exp)}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}