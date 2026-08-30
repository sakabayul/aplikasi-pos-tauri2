import { Edit2, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import type { ProductWithCategory } from "@/domain/products/types";


interface ProductTableProps {
  isLoading: boolean;
  products: ProductWithCategory[];
  formatRupiah: (amount: number) => string;
  onEdit: (product: ProductWithCategory) => void;
  onDelete: (id: number) => void;
  onOpenCreate: () => void;
}

export function ProductTable({
  isLoading,
  products,
  formatRupiah,
  onEdit,
  onDelete,
  onOpenCreate,
}: ProductTableProps) {
  return (
    <div className="rounded-xl border border-border/60 bg-card shadow-xs overflow-hidden">
      {isLoading ? (
        <LoadingState message="Memuat daftar produk..." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Package}
          title="Tidak ada produk ditemukan"
          description="Belum ada produk yang sesuai dengan kriteria pencarian atau filter Anda."
          actionLabel="Tambah Produk Baru"
          onAction={onOpenCreate}
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="w-27.5">SKU</TableHead>
              <TableHead>Nama Produk</TableHead>
              <TableHead>Kategori</TableHead>
              <TableHead className="text-right">Harga Beli</TableHead>
              <TableHead className="text-right">Harga Jual</TableHead>
              <TableHead className="text-center">Stok</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => {
              const isLow = p.stock <= p.minStock;
              return (
                <TableRow key={p.id}>
                  <TableCell className="font-mono text-xs font-semibold text-muted-foreground">
                    {p.sku}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-foreground">{p.name}</div>
                    {p.barcode && (
                      <div className="text-[11px] text-muted-foreground font-mono">
                        Barcode: {p.barcode}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {p.category?.name ? (
                      <Badge variant="secondary" className="font-normal">
                        {p.category.name}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right font-mono text-xs">
                    {formatRupiah(p.costPrice)}
                  </TableCell>
                  <TableCell className="text-right font-mono text-sm font-semibold">
                    {formatRupiah(p.sellingPrice)}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <span className="font-semibold text-sm">
                        {p.stock} {p.unit}
                      </span>
                      {isLow && (
                        <Badge variant="warning" className="text-[10px] px-1.5 py-0">
                          Min: {p.minStock}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    {p.isActive ? (
                      <Badge variant="success" className="text-[10px]">
                        Aktif
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-[10px]">
                        Nonaktif
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground"
                        onClick={() => onEdit(p)}
                        aria-label={`Edit ${p.name}`}
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive/70 hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDelete(p.id)}
                        aria-label={`Hapus ${p.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}