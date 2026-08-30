import * as React from "react";
import { Database, FileDown, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { backupService } from "@/services/backup/backup.service";

interface BackupRestoreTabProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function BackupRestoreTab({ fileInputRef, onFileChange }: BackupRestoreTabProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* JSON Snapshot Backup & Restore */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-primary" />
            <CardTitle className="text-base font-bold">Cadangan Database (JSON)</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Snapshot menyeluruh seluruh data transaksi, produk, inventori, dan pengaturan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button
            onClick={() => backupService.exportBackupJson()}
            className="w-full justify-start gap-2 font-bold"
          >
            <FileDown className="h-4 w-4" />
            <span>Download File Backup (.json)</span>
          </Button>

          <div className="pt-2 border-t border-border/40">
            <input
              type="file"
              ref={fileInputRef}
              onChange={onFileChange}
              accept=".json"
              className="hidden"
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="w-full justify-start gap-2 text-amber-600 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/20"
            >
              <FileUp className="h-4 w-4" />
              <span>Pulihkan Database (Restore JSON)</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* CSV Data Exports */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileDown className="h-5 w-5 text-emerald-600" />
            <CardTitle className="text-base font-bold">Ekspor Tabel ke Excel (CSV)</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Ekspor data tabel ke format spreadsheet CSV untuk pembukuan eksternal.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => backupService.exportProductsCsv()}
            className="w-full justify-start gap-2 text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Ekspor Master Produk (CSV)</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => backupService.exportTransactionsCsv()}
            className="w-full justify-start gap-2 text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Ekspor Riwayat Penjualan (CSV)</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => backupService.exportExpensesCsv()}
            className="w-full justify-start gap-2 text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Ekspor Pengeluaran Toko (CSV)</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}