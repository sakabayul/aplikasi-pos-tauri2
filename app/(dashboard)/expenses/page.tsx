"use client";

import * as React from "react";
import {
  Wallet,
  Plus,
  ArrowDownLeft,
  AlertTriangle,
  Trash2,
  Lock,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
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
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { expenseService } from "@/services/expenses/expense.service";
import { cashService } from "@/services/cash/cash.service";
import { useAuthStore } from "@/stores/auth.store";
import { ExpenseCategory, type Expense } from "@/domain/expenses/types";
import { CashSessionStatus, type CashSession } from "@/domain/cash/types";

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ExpensesPage() {
  const session = useAuthStore((state) => state.session);

  const [activeTab, setActiveTab] = React.useState("expenses");
  const [expenses, setExpenses] = React.useState<
    (Expense & { categoryName?: string; userName?: string })[]
  >([]);
  const [sessions, setSessions] = React.useState<
    (CashSession & { userName?: string; expectedCash?: number | null })[]
  >([]);
  const [activeSession, setActiveSession] = React.useState<
    (CashSession & { userName?: string; expectedCash?: number | null }) | null
  >(null);
  const [liveTotals, setLiveTotals] = React.useState({
    totalSales: 0,
    totalExpenses: 0,
    expectedCash: 0,
  });
  const [isLoading, setIsLoading] = React.useState(true);

  // Expense Form State
  const [isExpenseFormOpen, setIsExpenseFormOpen] = React.useState(false);
  const [expenseData, setExpenseData] = React.useState({
    category: ExpenseCategory.OPERATIONAL,
    categoryName: "Operasional Toko",
    description: "",
    amount: 0,
    notes: "",
  });
  const [deletingExpense, setDeletingExpense] = React.useState<Expense | null>(null);

  // Open Shift Form State
  const [isOpenShiftOpen, setIsOpenShiftOpen] = React.useState(false);
  const [openingBalance, setOpeningBalance] = React.useState(100000);
  const [openShiftNotes, setOpenShiftNotes] = React.useState("");

  // Close Shift Form State
  const [isCloseShiftOpen, setIsCloseShiftOpen] = React.useState(false);
  const [closingBalance, setClosingBalance] = React.useState(0);
  const [closeShiftNotes, setCloseShiftNotes] = React.useState("");

  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const loadData = React.useCallback(async () => {
    try {
      const [expRes, sessRes, actSess] = await Promise.all([
        expenseService.getExpenses({ pageSize: 100 }),
        cashService.getAllSessions(),
        session?.userId ? cashService.getActiveSession(session.userId) : null,
      ]);
      setExpenses(expRes.data);
      setSessions(sessRes.data);
      setActiveSession(actSess);

      if (actSess) {
        const live = await cashService.getSessionLiveTotals(actSess.id);
        setLiveTotals(live);
        setClosingBalance(live.expectedCash);
      }
    } catch (err) {
      toast.error("Gagal memuat data kas & biaya");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [session]);

  React.useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [expRes, sessRes, actSess] = await Promise.all([
          expenseService.getExpenses({ pageSize: 100 }),
          cashService.getAllSessions(),
          session?.userId ? cashService.getActiveSession(session.userId) : null,
        ]);
        if (!active) return;
        setExpenses(expRes.data);
        setSessions(sessRes.data);
        setActiveSession(actSess);

        if (actSess) {
          const live = await cashService.getSessionLiveTotals(actSess.id);
          if (!active) return;
          setLiveTotals(live);
          setClosingBalance(live.expectedCash);
        }
      } catch (err) {
        if (!active) return;
        toast.error("Gagal memuat data kas & biaya");
        console.error(err);
      } finally {
        if (active) setIsLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [session?.userId]);

  // Handle Add Expense
  const handleSubmitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (expenseData.amount <= 0) {
      toast.error("Nominal pengeluaran harus lebih dari 0.");
      return;
    }
    if (!expenseData.description.trim()) {
      toast.error("Keterangan pengeluaran wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await expenseService.createExpense({
        category: expenseData.category,
        categoryName: expenseData.categoryName,
        description: expenseData.description,
        amount: expenseData.amount,
        notes: expenseData.notes || null,
        userId: session?.userId ?? 1,
        cashSessionId: activeSession?.id ?? null,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success("Pengeluaran berhasil dicatat!");
      setIsExpenseFormOpen(false);
      setExpenseData({
        category: ExpenseCategory.OPERATIONAL,
        categoryName: "Operasional Toko",
        description: "",
        amount: 0,
        notes: "",
      });
      loadData();
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Expense
  const handleDeleteExpense = async () => {
    if (!deletingExpense) return;
    try {
      const res = await expenseService.deleteExpense(deletingExpense.id);
      if (!res.success) {
        toast.error(res.error ?? "Gagal menghapus pengeluaran.");
        return;
      }
      toast.success("Pengeluaran berhasil dihapus.");
      setDeletingExpense(null);
      loadData();
    } catch (err) {
      toast.error("Terjadi kesalahan.");
      console.error(err);
    }
  };

  // Handle Open Shift
  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (openingBalance < 0) {
      toast.error("Modal awal tidak boleh negatif.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await cashService.openSession({
        cashierId: session?.userId ?? 1,
        openingBalance,
        notes: openShiftNotes || undefined,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      toast.success("Shift kasir berhasil dibuka!");
      setIsOpenShiftOpen(false);
      loadData();
    } catch (err) {
      toast.error("Terjadi kesalahan saat membuka shift.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Close Shift
  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;

    setIsSubmitting(true);
    try {
      const res = await cashService.closeSession(activeSession.id, {
        closingBalance,
        notes: closeShiftNotes || undefined,
      });

      if (!res.success) {
        toast.error(res.error);
        return;
      }

      const diff = closingBalance - liveTotals.expectedCash;
      if (diff === 0) {
        toast.success("Shift kasir ditutup. Kas fisik SEIMBANG (Pas).");
      } else if (diff > 0) {
        toast.info(`Shift ditutup. Terdapat SURPLUS kas sebesar ${formatRupiah(diff)}.`);
      } else {
        toast.warning(`Shift ditutup. Terdapat SELISIH KURANG sebesar ${formatRupiah(Math.abs(diff))}.`);
      }

      setIsCloseShiftOpen(false);
      loadData();
    } catch (err) {
      toast.error("Terjadi kesalahan saat menutup shift.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengeluaran & Shift Kasir"
        description="Kelola shift kasir harian, rekonsiliasi kas riil, dan pencatatan pengeluaran operasional toko."
        breadcrumbs={[{ label: "Kas & Biaya" }]}
        actions={
          <div className="flex items-center gap-2">
            {!activeSession ? (
              <Button
                onClick={() => setIsOpenShiftOpen(true)}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700 font-bold"
              >
                <Unlock className="h-4 w-4" />
                <span>Buka Shift Kasir</span>
              </Button>
            ) : (
              <Button
                variant="destructive"
                onClick={() => setIsCloseShiftOpen(true)}
                className="gap-2 font-bold"
              >
                <Lock className="h-4 w-4" />
                <span>Tutup Shift Kasir</span>
              </Button>
            )}

            <Button
              onClick={() => setIsExpenseFormOpen(true)}
              variant="outline"
              className="gap-2 font-bold"
            >
              <Plus className="h-4 w-4" />
              <span>Catat Pengeluaran</span>
            </Button>
          </div>
        }
      />

      {/* Active Shift Banner / Overview */}
      {activeSession ? (
        <Card className="border-emerald-500/40 bg-emerald-500/5 dark:bg-emerald-950/20">
          <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                <Unlock className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm">Shift Kasir Sedang Aktif</h4>
                  <Badge variant="success" className="text-[10px]">
                    LIVE
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Dibuka oleh <span className="font-semibold">{session?.name ?? "Kasir"}</span> pada{" "}
                  {new Date(activeSession.openedAt).toLocaleTimeString("id-ID", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
              <div className="text-left sm:text-right">
                <span className="text-muted-foreground block text-[10px] uppercase">Modal Awal</span>
                <span className="font-bold">{formatRupiah(activeSession.openingBalance)}</span>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-muted-foreground block text-[10px] uppercase">Penjualan Tunai</span>
                <span className="font-bold text-emerald-600">{formatRupiah(liveTotals.totalSales)}</span>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-muted-foreground block text-[10px] uppercase">Pengeluaran</span>
                <span className="font-bold text-destructive">-{formatRupiah(liveTotals.totalExpenses)}</span>
              </div>
              <div className="text-left sm:text-right p-2 rounded-lg bg-background border border-emerald-500/30">
                <span className="text-muted-foreground block text-[10px] uppercase font-sans">
                  Estimasi Kas di Laci
                </span>
                <span className="font-extrabold text-sm text-primary">
                  {formatRupiah(liveTotals.expectedCash)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-amber-500/40 bg-amber-500/5">
          <CardContent className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <div>
                <h4 className="font-bold text-sm text-amber-900 dark:text-amber-200">
                  Belum ada Shift Kasir yang Dibuka
                </h4>
                <p className="text-xs text-muted-foreground">
                  Buka shift kasir terlebih dahulu untuk mencatat modal awal sebelum memulai transaksi POS.
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setIsOpenShiftOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700 font-bold"
            >
              Buka Shift Sekarang
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Tabs Layout */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid grid-cols-2 w-[340px]">
          <TabsTrigger value="expenses" className="gap-2">
            <ArrowDownLeft className="h-4 w-4" />
            <span>Pengeluaran Toko</span>
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-2">
            <Wallet className="h-4 w-4" />
            <span>Riwayat Shift Kas</span>
          </TabsTrigger>
        </TabsList>

        {/* ─── TAB 1: EXPENSES ─────────────────────────────────────────── */}
        <TabsContent value="expenses" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            {isLoading ? (
              <LoadingState message="Memuat data pengeluaran..." />
            ) : expenses.length === 0 ? (
              <EmptyState
                icon={ArrowDownLeft}
                title="Belum ada pengeluaran dicatat"
                description="Catat pengeluaran operasional toko seperti biaya plastik, listrik, atau ATK kasir."
                actionLabel="Catat Pengeluaran Baru"
                onAction={() => setIsExpenseFormOpen(true)}
              />
            ) : (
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
                          {exp.categoryName ?? exp.category}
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
                          onClick={() => setDeletingExpense(exp)}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </TabsContent>

        {/* ─── TAB 2: CASH SESSIONS ────────────────────────────────────── */}
        <TabsContent value="sessions" className="space-y-4">
          <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
            {isLoading ? (
              <LoadingState message="Memuat riwayat shift kasir..." />
            ) : sessions.length === 0 ? (
              <EmptyState
                icon={Wallet}
                title="Belum ada riwayat shift"
                description="Buka shift kasir untuk memulai pencatatan uang kas fisik."
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead>Kasir</TableHead>
                    <TableHead>Waktu Buka / Tutup</TableHead>
                    <TableHead className="text-right">Modal Awal</TableHead>
                    <TableHead className="text-right">Penjualan Tunai</TableHead>
                    <TableHead className="text-right">Pengeluaran</TableHead>
                    <TableHead className="text-right">Kas Sistem</TableHead>
                    <TableHead className="text-right">Kas Fisik</TableHead>
                    <TableHead className="text-center">Selisih</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((s) => {
                    const isOpen = s.status === CashSessionStatus.OPEN;
                    const diff = s.cashDifference ?? 0;

                    return (
                      <TableRow key={s.id}>
                        <TableCell className="font-semibold text-sm">
                          {s.userName ?? `ID: ${s.cashierId}`}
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
                        <TableCell className="text-right font-mono text-xs text-emerald-600 font-semibold">
                          +{formatRupiah(s.totalSales)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs text-destructive">
                          -{formatRupiah(s.totalExpenses)}
                        </TableCell>
                        <TableCell className="text-right font-mono text-xs font-bold text-primary">
                          {s.expectedCash !== undefined && s.expectedCash !== null
                            ? formatRupiah(s.expectedCash)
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
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* ─── Create Expense Dialog ────────────────────────────────────── */}
      <Dialog open={isExpenseFormOpen} onOpenChange={setIsExpenseFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Catat Pengeluaran Toko</DialogTitle>
            <DialogDescription>
              Catat biaya operasional toko harian yang dikeluarkan dari kas laci.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitExpense} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="category">Kategori Pengeluaran</Label>
              <Select
                value={expenseData.category}
                onValueChange={(val) => {
                  const cat = val as ExpenseCategory;
                  let name = "Operasional Toko";
                  if (cat === ExpenseCategory.SALARY) name = "Gaji Karyawan";
                  if (cat === ExpenseCategory.UTILITY) name = "Listrik / Air / Internet";
                  if (cat === ExpenseCategory.PURCHASE) name = "Pembelian Bahan/Barang";
                  if (cat === ExpenseCategory.OTHER) name = "Lain-lain";

                  setExpenseData({
                    ...expenseData,
                    category: cat,
                    categoryName: name,
                  });
                }}
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ExpenseCategory.OPERATIONAL}>Operasional Toko (Plastik, ATK, Kebersihan)</SelectItem>
                  <SelectItem value={ExpenseCategory.UTILITY}>Listrik / Air / Internet / Pulsa</SelectItem>
                  <SelectItem value={ExpenseCategory.PURCHASE}>Pembelian Barang / Perlengkapan</SelectItem>
                  <SelectItem value={ExpenseCategory.SALARY}>Gaji / Uang Makan Karyawan</SelectItem>
                  <SelectItem value={ExpenseCategory.OTHER}>Lain-lain</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">Keterangan Pengeluaran *</Label>
              <Input
                id="desc"
                value={expenseData.description}
                onChange={(e) => setExpenseData({ ...expenseData, description: e.target.value })}
                placeholder="Contoh: Beli kantong kresek & lakban"
                required
                autoFocus
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="amount">Nominal Biaya (Rp) *</Label>
              <Input
                id="amount"
                type="number"
                min={1}
                value={expenseData.amount === 0 ? "" : expenseData.amount}
                onChange={(e) => setExpenseData({ ...expenseData, amount: Number(e.target.value) })}
                className="font-mono text-base font-bold"
                placeholder="0"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="notes">Catatan Tambahan (Opsional)</Label>
              <Textarea
                id="notes"
                value={expenseData.notes}
                onChange={(e) => setExpenseData({ ...expenseData, notes: e.target.value })}
                placeholder="No. struk / bukti kas bon..."
                rows={2}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsExpenseFormOpen(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting} className="font-bold">
                Simpan Pengeluaran
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── Open Shift Dialog ────────────────────────────────────────── */}
      <Dialog open={isOpenShiftOpen} onOpenChange={setIsOpenShiftOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buka Shift Kasir Baru</DialogTitle>
            <DialogDescription>
              Masukkan modal uang awal (kas kecil) di dalam laci kasir.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleOpenShift} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="openingBal">Modal Awal / Uang Kembalian (Rp) *</Label>
              <Input
                id="openingBal"
                type="number"
                min={0}
                value={openingBalance === 0 ? "" : openingBalance}
                onChange={(e) => setOpeningBalance(Number(e.target.value))}
                className="text-xl font-mono font-bold h-12 text-center"
                autoFocus
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="openNotes">Catatan Shift (Opsional)</Label>
              <Input
                id="openNotes"
                value={openShiftNotes}
                onChange={(e) => setOpenShiftNotes(e.target.value)}
                placeholder="Contoh: Shift Pagi (Kasir Budi)"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpenShiftOpen(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700 font-bold"
              >
                Buka Shift Sekarang
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ─── Close Shift Dialog ───────────────────────────────────────── */}
      <Dialog open={isCloseShiftOpen} onOpenChange={setIsCloseShiftOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tutup Shift Kasir</DialogTitle>
            <DialogDescription>
              Hitung dan masukkan uang fisik aktual yang ada di dalam laci kasir.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCloseShift} className="space-y-4 py-2">
            {/* Live Calculation Summary */}
            <div className="p-3.5 rounded-xl bg-muted/40 border border-border/60 space-y-1.5 text-xs font-mono">
              <div className="flex justify-between text-muted-foreground">
                <span>Modal Awal:</span>
                <span>{formatRupiah(activeSession?.openingBalance ?? 0)}</span>
              </div>
              <div className="flex justify-between text-emerald-600">
                <span>Total Penjualan Tunai:</span>
                <span>+{formatRupiah(liveTotals.totalSales)}</span>
              </div>
              <div className="flex justify-between text-destructive">
                <span>Total Pengeluaran:</span>
                <span>-{formatRupiah(liveTotals.totalExpenses)}</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-border/40 font-bold text-sm text-primary">
                <span>Estimasi Kas Sistem:</span>
                <span>{formatRupiah(liveTotals.expectedCash)}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="closingBal" className="font-semibold text-sm">
                Uang Kas Fisik Dihitung (Rp) *
              </Label>
              <Input
                id="closingBal"
                type="number"
                min={0}
                value={closingBalance === 0 ? "" : closingBalance}
                onChange={(e) => setClosingBalance(Number(e.target.value))}
                className="text-xl font-mono font-bold h-12 text-center"
                autoFocus
                required
              />
            </div>

            {/* Live Difference Display */}
            {closingBalance > 0 && (
              <div className="p-3 rounded-lg border text-xs flex items-center justify-between">
                <span className="font-semibold">Selisih Kas:</span>
                <span
                  className={`font-mono font-bold text-sm ${
                    closingBalance === liveTotals.expectedCash
                      ? "text-emerald-600"
                      : closingBalance > liveTotals.expectedCash
                      ? "text-blue-600"
                      : "text-destructive"
                  }`}
                >
                  {closingBalance === liveTotals.expectedCash
                    ? "PAS (Seimbang)"
                    : closingBalance > liveTotals.expectedCash
                    ? `SURPLUS +${formatRupiah(closingBalance - liveTotals.expectedCash)}`
                    : `SELISIH KURANG ${formatRupiah(closingBalance - liveTotals.expectedCash)}`}
                </span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="closeNotes">Catatan / Alasan Selisih</Label>
              <Textarea
                id="closeNotes"
                value={closeShiftNotes}
                onChange={(e) => setCloseShiftNotes(e.target.value)}
                placeholder="Catatan kendala atau alasan jika ada selisih uang..."
                rows={2}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCloseShiftOpen(false)}
                disabled={isSubmitting}
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={isSubmitting}
                className="font-bold"
              >
                Konfirmasi Tutup Shift
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Expense Confirm Dialog */}
      <ConfirmDialog
        open={deletingExpense !== null}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Hapus Catatan Pengeluaran"
        description={`Apakah Anda yakin ingin menghapus catatan pengeluaran '${deletingExpense?.description}' sebesar ${formatRupiah(deletingExpense?.amount ?? 0)}?`}
        confirmLabel="Hapus Pengeluaran"
        variant="destructive"
        onConfirm={handleDeleteExpense}
      />
    </div>
  );
}
