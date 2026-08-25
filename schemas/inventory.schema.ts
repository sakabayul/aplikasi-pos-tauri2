import { z } from "zod";
import { MovementType } from "@/domain/inventory/types";

export const stockAdjustmentFormSchema = z.object({
  productId: z.coerce.number().min(1, "Pilih produk yang akan disesuaikan"),
  type: z.nativeEnum(MovementType, { message: "Pilih tipe penyesuaian stok" }),
  quantity: z
    .coerce
    .number({ message: "Jumlah harus berupa angka" })
    .int("Jumlah harus bilangan bulat")
    .min(1, "Jumlah minimal 1"),
  reason: z
    .string()
    .min(3, "Alasan penyesuaian minimal 3 karakter")
    .max(255, "Alasan maksimal 255 karakter"),
});

export type StockAdjustmentFormValues = z.infer<typeof stockAdjustmentFormSchema>;
