import * as React from "react";
import { Printer, Save, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface StoreSettingsTabProps {
  storeSettings: {
    store_name: string;
    store_address: string;
    store_phone: string;
    store_email: string;
    receipt_footer: string;
    printer_paper_width: string;
  };
  setStoreSettings: React.Dispatch<
    React.SetStateAction<{
      store_name: string;
      store_address: string;
      store_phone: string;
      store_email: string;
      receipt_footer: string;
      printer_paper_width: string;
    }>
  >;
  isSaving: boolean;
  onSave: (e: React.FormEvent) => void;
  onTestPrint: () => void;
}

export function StoreSettingsTab({
  storeSettings,
  setStoreSettings,
  isSaving,
  onSave,
  onTestPrint,
}: StoreSettingsTabProps) {
  return (
    <Card className="border-border/60 max-w-2xl shadow-xs">
      <CardHeader>
        <CardTitle className="text-base font-bold">Identitas Toko & Format Struk</CardTitle>
        <CardDescription className="text-xs">
          Informasi ini akan tercetak pada header dan footer struk belanja pelanggan.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="s_name">Nama Toko *</Label>
            <Input
              id="s_name"
              value={storeSettings.store_name}
              onChange={(e) => setStoreSettings({ ...storeSettings, store_name: e.target.value })}
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s_addr">Alamat Toko</Label>
            <Input
              id="s_addr"
              value={storeSettings.store_address}
              onChange={(e) => setStoreSettings({ ...storeSettings, store_address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="s_phone">Nomor Telepon Toko</Label>
              <Input
                id="s_phone"
                value={storeSettings.store_phone}
                onChange={(e) => setStoreSettings({ ...storeSettings, store_phone: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="s_width">Ukuran Kertas Default</Label>
              <Select
                value={storeSettings.printer_paper_width}
                onValueChange={(val) =>
                  setStoreSettings({ ...storeSettings, printer_paper_width: val })
                }
              >
                <SelectTrigger id="s_width">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="58mm">Thermal 58mm (Kecil)</SelectItem>
                  <SelectItem value="80mm">Thermal 80mm (Standar)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="s_foot">Pesan Footer Struk</Label>
            <Textarea
              id="s_foot"
              value={storeSettings.receipt_footer}
              onChange={(e) =>
                setStoreSettings({ ...storeSettings, receipt_footer: e.target.value })
              }
              rows={3}
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={onTestPrint}
              className="gap-2 text-xs"
            >
              <Printer className="h-4 w-4" />
              <span>Uji Cetak Printer (Test Print)</span>
            </Button>

            <Button type="submit" disabled={isSaving} className="font-bold gap-2">
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>Simpan Pengaturan</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}