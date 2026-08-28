"use client";

import * as React from "react";
import { Wallet } from "lucide-react";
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
import { CashSessionStatus, type CashSession } from "@/domain/cash/types";

interface SessionsTableProps {
  isLoading: boolean;
  sessions: (CashSession & { userName?: string })[];
  formatRupiah: (val: number) => string;
}

export function SessionsTable({ isLoading, sessions, formatRupiah }: SessionsTableProps) {
  if (isLoading) {
    return <LoadingState message="Memuat riwayat shift kasir..." />;
  }

  if (sessions.length === 0) {
    return (
      <EmptyState
        icon={Wallet}
        title="Belum ada riwayat shift"
        description="Buka shift kasir untuk memulai pencatatan uang kas fisik."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="bg-muted/40 hover:bg-muted/40">
          <TableHead>Kasir</TableHead>
          <TableHead>Waktu Buka / Tutup</TableHead>
          <TableHead className="text-right">Modal Awal</TableHead>
          <TableHead className="text-right">Kas Sistem</TableHead>
          <TableHead className="text-right">Kas Fisik</TableHead>
          <TableHead className="text-center">Selisih</TableHead>
          <TableHead className="text-center">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessions.map((s) => {
          const isOpen = s.status === CashSessionStatus.OPEN;
          const diff = s.difference ?? 0;

          return (
            <TableRow key={s.id}>
              <TableCell className="font-semibold text-sm">
                {s.userName ?? `ID: ${s.userId}`}
              </TableCell>
              <TableCell className="text-xs space-y-0.5">
                <div className="font-mono">
                  Buka: {new Date(s.openedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
                </div>
                <div className="font-mono text-muted-foreground">
                  {s.closedAt
                    ? `Tutup: ${new Date(s.closedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}`
                    : "Sedang berjalan"}
                </div>
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-semibold">
                {formatRupiah(s.openingBalance)}
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-bold text-primary">
                {s.expectedBalance !== null && s.expectedBalance !== undefined
                  ? formatRupiah(s.expectedBalance)
                  : "-"}
              </TableCell>
              <TableCell className="text-right font-mono text-xs font-bold">
                {s.closingBalance !== null ? formatRupiah(s.closingBalance) : "-"}
              </TableCell>
              <TableCell className="text-center">
                {isOpen ? (
                  <span className="text-muted-foreground text-xs italic">-</span>
                ) : diff === 0 ? (
                  <Badge variant="success" className="text-[10px]">
                    Pas (0)
                  </Badge>
                ) : diff > 0 ? (
                  <Badge variant="secondary" className="text-[10px] text-emerald-600 font-mono">
                    +{formatRupiah(diff)}
                  </Badge>
                ) : (
                  <Badge variant="destructive" className="text-[10px] font-mono">
                    {formatRupiah(diff)}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-center">
                {isOpen ? (
                  <Badge variant="warning" className="text-[10px]">
                    Aktif
                  </Badge>
                ) : (
                  <Badge variant="outline" className="text-[10px]">
                    Ditutup
                  </Badge>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}