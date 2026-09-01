"use client";

import { Store, Users, Database, ShieldCheck } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/layout/page-header";
import { LoadingState } from "@/components/feedback/loading-state";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";

import { useSettings } from "@/hooks/use-settings";
import { StoreSettingsTab } from "@/components/settings/store-settings-tab";
import { UserManagementTab } from "@/components/settings/user-management-tab";
import { BackupRestoreTab } from "@/components/settings/backup-restore-tab";
import { AuditLogTab } from "@/components/settings/audit-log-tab";
import { AddUserDialog } from "@/components/settings/add-user-dialog";


export default function SettingsPage() {
  const s = useSettings();

  if (s.isLoading) {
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

      <Tabs value={s.activeTab} onValueChange={s.setActiveTab} className="space-y-4">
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

        <TabsContent value="store" className="space-y-4">
          <StoreSettingsTab
            storeSettings={s.storeSettings}
            setStoreSettings={s.setStoreSettings}
            isSaving={s.isSaving}
            onSave={s.handleSaveSettings}
            onTestPrint={s.handleTestPrint}
          />
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <UserManagementTab
            users={s.users}
            onOpenAddUser={() => s.setIsAddUserOpen(true)}
          />
        </TabsContent>

        <TabsContent value="backup" className="space-y-4">
          <BackupRestoreTab
            fileInputRef={s.fileInputRef}
            onFileChange={s.handleFileChange}
            exportFilterMode={s.exportFilterMode}
            setExportFilterMode={s.setExportFilterMode}
            exportPreset={s.exportPreset}
            setExportPreset={s.setExportPreset}
            exportDateFrom={s.exportDateFrom}
            setExportDateFrom={s.setExportDateFrom}
            exportDateTo={s.exportDateTo}
            setExportDateTo={s.setExportDateTo}
            onExportBackupJson={s.handleExportBackupJson}
            onExportProductsCsv={s.handleExportProductsCsv}
            onExportTransactionsCsv={s.handleExportTransactionsCsv}
            onExportExpensesCsv={s.handleExportExpensesCsv}
          />
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <AuditLogTab auditLogs={s.auditLogs} />
        </TabsContent>
      </Tabs>

      <AddUserDialog
        isOpen={s.isAddUserOpen}
        onOpenChange={s.setIsAddUserOpen}
        newUserData={s.newUserData}
        setNewUserData={s.setNewUserData}
        onSubmit={s.handleCreateUser}
      />

      <ConfirmDialog
        open={s.isConfirmRestoreOpen}
        onOpenChange={s.setIsConfirmRestoreOpen}
        title="Konfirmasi Pemulihan Database (Restore)"
        description="PERINGATAN: Memulihkan database dari file cadangan akan menimpa data yang ada saat ini dengan isi file cadangan. Pastikan Anda telah mengunduh backup terkini sebelum melanjutkan."
        confirmLabel="Ya, Pulihkan Database"
        variant="destructive"
        onConfirm={s.handleExecuteRestore}
      />
    </div>
  );
}