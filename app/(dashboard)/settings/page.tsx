"use client";

import * as React from "react";
import {
  Store,
  Printer,
  Users,
  Database,
  FileDown,
  FileUp,
  Save,
  Plus,
  Loader2,
  ShieldCheck,
  Activity,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/feedback/loading-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { printingService } from "@/services/printing/printing.service";
import { backupService } from "@/services/backup/backup.service";
import { authService } from "@/services/auth/auth.service";
import { auditService } from "@/services/audit/audit.service";
import { UserRole, UserStatus, type User } from "@/domain/auth/types";
import { isTauriEnvironment } from "@/db/connection";
import { SettingsRepository } from "@/repositories/settings/settings.repository";
import { UserRepository } from "@/repositories/auth/user.repository";
import type { ActivityLog } from "@/repositories/audit/audit.repository";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Eye } from "lucide-react";


export default function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState("store");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);

  // Store Settings State
  const [storeSettings, setStoreSettings] = React.useState({
    store_name: "Toko Retail Sejahtera",
    store_address: "Jl. Merdeka No. 123, Jakarta",
    store_phone: "0812-3456-7890",
    store_email: "info@tokosejahtera.com",
    receipt_footer: "Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar/dikembalikan.",
    printer_paper_width: "58mm",
  });

  // User Management State
  const [users, setUsers] = React.useState<User[]>([]);
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [newUserData, setNewUserData] = React.useState({
    name: "",
    username: "",
    password: "",
    role: UserRole.CASHIER,
  });

  // Audit Logs State
  const [auditLogs, setAuditLogs] = React.useState<ActivityLog[]>([]);

  // Restore State
  const [restoreJsonContent, setRestoreJsonContent] = React.useState<string | null>(null);
  const [isConfirmRestoreOpen, setIsConfirmRestoreOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const loadAll = React.useCallback(async () => {
    try {
      if (isTauriEnvironment()) {
        const setRepo = new SettingsRepository();
        const userRepo = new UserRepository();
        const [savedSettings, userList, logResult] = await Promise.all([
          setRepo.getAll(),
          userRepo.findAll(),
          auditService.getLogs(100),
        ]);

        setStoreSettings({
          store_name: savedSettings.store_name ?? "Toko Retail Sejahtera",
          store_address: savedSettings.store_address ?? "Jl. Merdeka No. 123, Jakarta",
          store_phone: savedSettings.store_phone ?? "0812-3456-7890",
          store_email: savedSettings.store_email ?? "info@tokosejahtera.com",
          receipt_footer: savedSettings.receipt_footer ?? "Terima kasih atas kunjungan Anda!",
          printer_paper_width: savedSettings.printer_paper_width ?? "58mm",
        });

        setUsers(userList);
        setAuditLogs(logResult.data);
      } else {
        const logResult = await auditService.getLogs(100);
        setAuditLogs(logResult.data);
        setUsers([
          {
            id: 1,
            username: "admin",
            name: "Administrator Toko",
            role: UserRole.ADMIN,
            status: UserStatus.ACTIVE,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 2,
            username: "kasir",
            name: "Kasir Toko",
            role: UserRole.CASHIER,
            status: UserStatus.ACTIVE,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ]);
      }
    } catch (err) {
      toast.error("Gagal memuat pengaturan.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        if (isTauriEnvironment()) {
          const setRepo = new SettingsRepository();
          const userRepo = new UserRepository();
          const [savedSettings, userList, logResult] = await Promise.all([
            setRepo.getAll(),
            userRepo.findAll(),
            auditService.getLogs(100),
          ]);
          if (!active) return;
          setStoreSettings({
            store_name: savedSettings.store_name ?? "Toko Retail Sejahtera",
            store_address: savedSettings.store_address ?? "Jl. Merdeka No. 123, Jakarta",
            store_phone: savedSettings.store_phone ?? "0812-3456-7890",
            store_email: savedSettings.store_email ?? "info@tokosejahtera.com",
            receipt_footer: savedSettings.receipt_footer ?? "Terima kasih atas kunjungan Anda!",
            printer_paper_width: savedSettings.printer_paper_width ?? "58mm",
          });
          setUsers(userList);
          setAuditLogs(logResult.data);
        } else {
          const logResult = await auditService.getLogs(100);
          if (!active) return;
          setAuditLogs(logResult.data);
          setUsers([
            {
              id: 1,
              username: "admin",
              name: "Administrator Toko",
              role: UserRole.ADMIN,
              status: UserStatus.ACTIVE,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 2,
              username: "kasir",
              name: "Kasir Toko",
              role: UserRole.CASHIER,
              status: UserStatus.ACTIVE,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
        }
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat pengaturan.");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, []);

  // Save Store Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (isTauriEnvironment()) {
        const setRepo = new SettingsRepository();
        for (const [key, val] of Object.entries(storeSettings)) {
          await setRepo.set(key, val);
        }
      }
      await auditService.log(1, "SETTINGS_UPDATE", "settings", null, storeSettings);
      toast.success("Pengaturan toko & struk berhasil disimpan!");
      loadAll();
    } catch (err) {
      toast.error("Gagal menyimpan pengaturan.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  // Test Print
  const handleTestPrint = () => {
    try {
      printingService.printTestReceipt(storeSettings.printer_paper_width as "58mm" | "80mm");
      toast.success("Struk uji coba telah dikirim ke printer.");
    } catch (err) {
      toast.error("Gagal mencetak struk uji coba.");
      console.error(err);
    }
  };

  // Create User
  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserData.username || !newUserData.password || !newUserData.name) {
      toast.error("Semua field wajib diisi.");
      return;
    }

    try {
      const res = await authService.createUser({
        name: newUserData.name,
        username: newUserData.username,
        password: newUserData.password,
        role: newUserData.role,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      await auditService.log(1, "USER_CREATE", "user", null, {
        username: newUserData.username,
        role: newUserData.role,
      });

      toast.success(`Pengguna '${newUserData.name}' berhasil didaftarkan!`);
      setIsAddUserOpen(false);
      setNewUserData({
        name: "",
        username: "",
        password: "",
        role: UserRole.CASHIER,
      });
      loadAll();
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
    }
  };

  // Handle File Upload for Restore
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setRestoreJsonContent(content);
      setIsConfirmRestoreOpen(true);
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleExecuteRestore = async () => {
    if (!restoreJsonContent) return;
    try {
      const res = await backupService.restoreBackupJson(restoreJsonContent);
      if (!res.success) {
        toast.error(res.error);
        return;
      }
      await auditService.log(1, "DATABASE_RESTORE", "database", null, { source: "json_file" });
      toast.success("Database berhasil dipulihkan secara sempurna!");
      setIsConfirmRestoreOpen(false);
      setRestoreJsonContent(null);
      loadAll();
    } catch (err) {
      toast.error("Gagal memulihkan database.");
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <LoadingState message="Memuat pengaturan..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Sistem & Database"
        description="Konfigurasi identitas toko, format struk printer kasir, manajemen hak akses, dan audit trail aktivitas."
        breadcrumbs={[{ label: "Pengaturan" }]}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-4 w-full sm:w-155">
          <TabsTrigger value="store" className="gap-2 text-xs">
            <Store className="h-4 w-4" />
            <span>Toko & Struk</span>
          </TabsTrigger>
          <TabsTrigger value="users" className="gap-2 text-xs">
            <Users className="h-4 w-4" />
            <span>Pengguna</span>
          </TabsTrigger>
          <TabsTrigger value="backup" className="gap-2 text-xs">
            <Database className="h-4 w-4" />
            <span>Backup & Restore</span>
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-2 text-xs">
            <ShieldCheck className="h-4 w-4" />
            <span>Audit Log</span>
          </TabsTrigger>
        </TabsList>

        {/* ─── TAB 1: STORE & RECEIPT SETTINGS ─────────────────────────── */}
        <TabsContent value="store" className="space-y-4">
          <Card className="border-border/60 max-w-2xl shadow-xs">
            <CardHeader>
              <CardTitle className="text-base font-bold">Identitas Toko & Format Struk</CardTitle>
              <CardDescription className="text-xs">
                Informasi ini akan tercetak pada header dan footer struk belanja pelanggan.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-4">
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
                      onValueChange={(val) => setStoreSettings({ ...storeSettings, printer_paper_width: val })}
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
                    onChange={(e) => setStoreSettings({ ...storeSettings, receipt_footer: e.target.value })}
                    rows={3}
                  />
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestPrint}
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
        </TabsContent>

        {/* ─── TAB 2: USER MANAGEMENT ──────────────────────────────────── */}
        <TabsContent value="users" className="space-y-4">
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div>
                <CardTitle className="text-base font-bold">Daftar Pengguna Sistem</CardTitle>
                <CardDescription className="text-xs">
                  Kelola akun login untuk peran Administrator dan Kasir toko.
                </CardDescription>
              </div>
              <Button onClick={() => setIsAddUserOpen(true)} className="gap-2 font-bold text-xs h-9">
                <Plus className="h-4 w-4" />
                <span>Tambah Pengguna</span>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30 hover:bg-muted/30">
                    <TableHead>Nama Pengguna</TableHead>
                    <TableHead>Username Login</TableHead>
                    <TableHead className="text-center">Peran (Role)</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Tanggal Terdaftar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell className="font-semibold text-sm">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <span>{u.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        @{u.username}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={u.role === UserRole.ADMIN ? "default" : "secondary"}
                          className="text-[10px] font-semibold uppercase"
                        >
                          {u.role === UserRole.ADMIN ? "Administrator" : "Kasir"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="success" className="text-[10px]">
                          Aktif
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString("id-ID")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── TAB 3: BACKUP & RESTORE / EXPORT ────────────────────────── */}
        <TabsContent value="backup" className="space-y-4">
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
                    onChange={handleFileChange}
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
        </TabsContent>

        {/* ─── TAB 4: AUDIT LOGS ────────────────────────────────────────── */}
        <TabsContent value="audit" className="space-y-4">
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
                        <TableCell className="font-semibold text-xs">
                          {log.userName}
                        </TableCell>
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
                                  {JSON.stringify(typeof log.metadata === "string" ? JSON.parse(log.metadata) : log.metadata, null, 2)}
                                </pre>
                              </PopoverContent>
                            </Popover>
                          ) : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add User Dialog */}
      <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Pengguna Baru</DialogTitle>
            <DialogDescription>
              Buat akun kasir atau administrator untuk mengakses aplikasi POS.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateUser} className="space-y-3.5 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="u_name">Nama Lengkap *</Label>
              <Input
                id="u_name"
                value={newUserData.name}
                onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
                placeholder="Contoh: Siti Rahma"
                required
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u_username">Username Login *</Label>
              <Input
                id="u_username"
                value={newUserData.username}
                onChange={(e) => setNewUserData({ ...newUserData, username: e.target.value })}
                placeholder="siti_kasir"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="u_pass">Password *</Label>
                <Input
                  id="u_pass"
                  type="password"
                  value={newUserData.password}
                  onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="u_role">Peran (Role)</Label>
                <Select
                  value={newUserData.role}
                  onValueChange={(val) => setNewUserData({ ...newUserData, role: val as UserRole })}
                >
                  <SelectTrigger id="u_role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={UserRole.CASHIER}>Kasir</SelectItem>
                    <SelectItem value={UserRole.ADMIN}>Administrator</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddUserOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" className="font-bold">
                Daftarkan Pengguna
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirm Restore Dialog */}
      <ConfirmDialog
        open={isConfirmRestoreOpen}
        onOpenChange={setIsConfirmRestoreOpen}
        title="Konfirmasi Pemulihan Database (Restore)"
        description="PERINGATAN: Memulihkan database dari file cadangan akan menimpa data yang ada saat ini dengan isi file cadangan. Pastikan Anda telah mengunduh backup terkini sebelum melanjutkan."
        confirmLabel="Ya, Pulihkan Database"
        variant="destructive"
        onConfirm={handleExecuteRestore}
      />
    </div>
  );
}
