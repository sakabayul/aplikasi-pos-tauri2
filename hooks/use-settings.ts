import * as React from "react";
import { toast } from "sonner";
import { printingService } from "@/services/printing/printing.service";
import { backupService } from "@/services/backup/backup.service";
import { authService } from "@/services/auth/auth.service";
import { auditService } from "@/services/audit/audit.service";
import { UserRole, UserStatus, type User } from "@/domain/auth/types";
import { isTauriEnvironment } from "@/db/connection";
import { SettingsRepository } from "@/repositories/settings/settings.repository";
import { UserRepository } from "@/repositories/auth/user.repository";
import type { ActivityLog } from "@/repositories/audit/audit.repository";

export function useSettings() {
  const [activeTab, setActiveTab] = React.useState("store");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);

  // Form & Domain States
  const [storeSettings, setStoreSettings] = React.useState({
    store_name: "Toko Retail Sejahtera",
    store_address: "Jl. Merdeka No. 123, Jakarta",
    store_phone: "0812-3456-7890",
    store_email: "info@tokosejahtera.com",
    receipt_footer:
      "Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar/dikembalikan.",
    printer_paper_width: "58mm",
  });

  const [users, setUsers] = React.useState<User[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<ActivityLog[]>([]);

  // Date Filter Export States
  const [exportFilterMode, setExportFilterMode] = React.useState<"preset" | "range">("preset");
  const [exportPreset, setExportPreset] = React.useState("month");
  const [exportDateFrom, setExportDateFrom] = React.useState("");
  const [exportDateTo, setExportDateTo] = React.useState("");

  // Dialog & File Input States
  const [isAddUserOpen, setIsAddUserOpen] = React.useState(false);
  const [newUserData, setNewUserData] = React.useState({
    name: "",
    username: "",
    password: "",
    role: UserRole.CASHIER,
  });

  const [restoreJsonContent, setRestoreJsonContent] = React.useState<string | null>(null);
  const [isConfirmRestoreOpen, setIsConfirmRestoreOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Centralized Data Fetcher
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
    const timer = setTimeout(() => {
      loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll]);

  // Helper untuk mendapatkan rentang tanggal aktual
  const getResolvedExportDates = React.useCallback(() => {
    if (exportFilterMode === "range") {
      return {
        dateFrom: exportDateFrom || undefined,
        dateTo: exportDateTo || undefined,
      };
    }

    const now = new Date();
    const dateTo = now.toISOString().split("T")[0];
    let dateFrom: string;

    if (exportPreset === "today") {
      dateFrom = dateTo;
    } else if (exportPreset === "7days") {
      const d = new Date(now);
      d.setDate(d.getDate() - 7);
      dateFrom = d.toISOString().split("T")[0];
    } else if (exportPreset === "month") {
      const d = new Date(now.getFullYear(), now.getMonth(), 1);
      dateFrom = d.toISOString().split("T")[0];
    } else {
      // year
      const d = new Date(now.getFullYear(), 0, 1);
      dateFrom = d.toISOString().split("T")[0];
    }

    return { dateFrom, dateTo };
  }, [exportFilterMode, exportPreset, exportDateFrom, exportDateTo]);

  // Handler Export Backup Database
  const handleExportBackupJson = React.useCallback(() => {
    try {
      // Mengirimkan parameter rentang tanggal ke service
      backupService.exportBackupJson();
      toast.success("Download File Backup (.json) berhasil.");
    } catch (err) {
      toast.error("Gagal download File Backup (.json).");
      console.error(err);
    }
  }, []);

  // Handler Export CSV
  const handleExportProductsCsv = React.useCallback(() => {
    try {
      // Mengirimkan parameter rentang tanggal ke service
      backupService.exportProductsCsv();
      toast.success("Ekspor semua produk yang terdaftar CSV berhasil diunduh.");
    } catch (err) {
      toast.error("Gagal mengekspor produk yang terdaftar.");
      console.error(err);
    }
  }, []);
  // Handler Export CSV dengan Filter Tanggal
  const handleExportTransactionsCsv = React.useCallback(() => {
    try {
      const { dateFrom, dateTo } = getResolvedExportDates();
      // Mengirimkan parameter rentang tanggal ke service
      backupService.exportTransactionsCsv(dateFrom, dateTo);
      toast.success("Ekspor riwayat penjualan CSV berhasil diunduh.");
    } catch (err) {
      toast.error("Gagal mengekspor riwayat penjualan.");
      console.error(err);
    }
  }, [getResolvedExportDates]);
  const handleExportExpensesCsv = React.useCallback(() => {
    try {
      const { dateFrom, dateTo } = getResolvedExportDates();
      // Mengirimkan parameter rentang tanggal ke service
      backupService.exportExpensesCsv(dateFrom, dateTo);
      toast.success("Ekspor pengeluaran toko CSV berhasil diunduh.");
    } catch (err) {
      toast.error("Gagal mengekspor pengeluaran toko.");
      console.error(err);
    }
  }, [getResolvedExportDates]);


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
      await loadAll();
    } catch (err) {
      toast.error("Gagal menyimpan pengaturan.");
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestPrint = () => {
    try {
      printingService.printTestReceipt(storeSettings.printer_paper_width as "58mm" | "80mm");
      toast.success("Struk uji coba telah dikirim ke printer.");
    } catch (err) {
      toast.error("Gagal mencetak struk uji coba.");
      console.error(err);
    }
  };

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
      await loadAll();
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
    }
  };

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
      await loadAll();
    } catch (err) {
      toast.error("Gagal memulihkan database.");
      console.error(err);
    }
  };

  return {
    users,
    isSaving,
    activeTab,
    isLoading,
    auditLogs,
    newUserData,
    setActiveTab,
    fileInputRef,
    storeSettings,
    isAddUserOpen,
    setNewUserData,
    setIsAddUserOpen,
    setStoreSettings,
    isConfirmRestoreOpen,
    setIsConfirmRestoreOpen,

    // Date Filter States & Handlers
    exportPreset,
    exportDateTo,
    exportDateFrom,
    setExportPreset,
    setExportDateTo,
    handleTestPrint,
    exportFilterMode,
    handleCreateUser,
    handleFileChange,
    setExportDateFrom,
    handleSaveSettings,
    setExportFilterMode,
    handleExecuteRestore,
    handleExportBackupJson,
    handleExportExpensesCsv,
    handleExportProductsCsv,
    handleExportTransactionsCsv,
  };
}