import * as React from "react";
import { Database, FileDown, FileUp, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { backupService } from "@/services/backup/backup.service";


interface BackupRestoreTabProps {
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  // Date Filter Props
  exportFilterMode: "preset" | "range";
  setExportFilterMode: (mode: "preset" | "range") => void;
  exportPreset: string;
  setExportPreset: (val: string) => void;
  exportDateFrom: string;
  setExportDateFrom: (val: string) => void;
  exportDateTo: string;
  setExportDateTo: (val: string) => void;
  onExportProductsCsv: () => void;
  onExportTransactionsCsv: () => void;
  onExportExpensesCsv: () => void;
}

export function BackupRestoreTab({
  fileInputRef,
  onFileChange,
  exportFilterMode,
  setExportFilterMode,
  exportPreset,
  setExportPreset,
  exportDateFrom,
  setExportDateFrom,
  exportDateTo,
  setExportDateTo,
  onExportProductsCsv,
  onExportTransactionsCsv,
  onExportExpensesCsv,
}: BackupRestoreTabProps) {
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
        <CardContent className="space-y-4">
          {/* Master Produk (Tanpa Filter Tanggal) */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onExportProductsCsv()}
            className="w-full justify-start gap-2 text-xs"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>Ekspor Master Produk (CSV)</span>
          </Button>

          {/* Date Filter Section untuk Penjualan & Pengeluaran */}
          <div className="p-3 rounded-lg border border-border/50 bg-muted/20 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                <span>Filter Periode Ekspor</span>
              </div>
              <div className="flex items-center gap-2">
                <Label htmlFor="mode-switch" className="text-[11px] text-muted-foreground cursor-pointer">
                  {exportFilterMode === "preset" ? "Pilihan Cepat" : "Range Tanggal"}
                </Label>
                <Switch
                  id="mode-switch"
                  checked={exportFilterMode === "range"}
                  onCheckedChange={(checked) => setExportFilterMode(checked ? "range" : "preset")}
                />
              </div>
            </div>

            {exportFilterMode === "preset" ? (
              <div className="space-y-1">
                <Select value={exportPreset} onValueChange={setExportPreset}>
                  <SelectTrigger className="w-full bg-background h-8 text-xs">
                    <SelectValue placeholder="Pilih Periode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="today">Hari Ini</SelectItem>
                    <SelectItem value="7days">Minggu Ini (7 Hari Terakhir)</SelectItem>
                    <SelectItem value="month">Bulan Ini</SelectItem>
                    <SelectItem value="year">Tahun Ini</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label htmlFor="date-from" className="text-[10px] text-muted-foreground">Dari Tanggal</Label>
                  <Input
                    id="date-from"
                    type="date"
                    value={exportDateFrom}
                    onChange={(e) => setExportDateFrom(e.target.value)}
                    className="h-8 text-xs bg-background"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="date-to" className="text-[10px] text-muted-foreground">Sampai Tanggal</Label>
                  <Input
                    id="date-to"
                    type="date"
                    value={exportDateTo}
                    onChange={(e) => setExportDateTo(e.target.value)}
                    className="h-8 text-xs bg-background"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Export Buttons */}
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={onExportTransactionsCsv}
              className="w-full justify-start gap-2 text-xs"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Ekspor Riwayat Penjualan (CSV)</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onExportExpensesCsv}
              className="w-full justify-start gap-2 text-xs"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span>Ekspor Pengeluaran Toko (CSV)</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}