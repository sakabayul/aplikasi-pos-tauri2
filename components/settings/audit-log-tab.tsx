import * as React from "react";
import { Activity, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { EmptyState } from "@/components/feedback/empty-state";
import type { ActivityLog } from "@/repositories/audit/audit.repository";

interface AuditLogTabProps {
  auditLogs: ActivityLog[];
}

export function AuditLogTab({ auditLogs }: AuditLogTabProps) {
  return (
    <Card className="border-border/60 shadow-xs">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="text-base font-bold">Jejak Audit Aktivitas Sistem</CardTitle>
          <CardDescription className="text-xs">
            Rekaman kronologis aksi login, transaksi kasir, perubahan produk, pengeluaran, dan pemulihan data.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {auditLogs.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={Activity}
              title="Belum ada catatan aktivitas"
              description="Seluruh aksi operasional sistem akan otomatis terekam pada tabel ini."
            />
          </div>
        ) : (
          <Table>
            <caption className="sr-only">Tabel kronologis aktivitas sistem</caption>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="w-45">Waktu Kejadian</TableHead>
                <TableHead>Pengguna / Operator</TableHead>
                <TableHead>Aksi Sistem</TableHead>
                <TableHead>Entitas Terkait</TableHead>
                <TableHead className="text-right">Rincian Metadata</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLogs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {new Date(log.createdAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "medium",
                    })}
                  </TableCell>
                  <TableCell className="font-semibold text-xs">{log.userName}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-mono text-[10px] uppercase font-bold">
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground font-mono">
                    {log.entityType} {log.entityId ? `#${log.entityId}` : ""}
                  </TableCell>
                  <TableCell className="text-right">
                    {log.metadata ? (
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1 font-mono">
                            <Eye className="w-3.5 h-3.5" />
                            Detail Payload
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80 p-3 text-xs font-mono bg-slate-950 text-slate-50 rounded-lg">
                          <pre className="overflow-x-auto whitespace-pre-wrap">
                            {JSON.stringify(
                              typeof log.metadata === "string" ? JSON.parse(log.metadata) : log.metadata,
                              null,
                              2
                            )}
                          </pre>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      "-"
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
}