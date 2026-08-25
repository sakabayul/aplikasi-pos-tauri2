import { z } from "zod";

export const productFormSchema = z.object({
  sku: z
    .string()
    .min(1, "SKU wajib diisi")
    .max(50, "SKU maksimal 50 karakter"),
  barcode: z
    .string()
    .max(50, "Barcode maksimal 50 karakter")
    .optional()
    .nullable()
    .transform((val) => (val && val.trim().length > 0 ? val.trim() : null)),
  name: z
    .string()
    .min(1, "Nama produk wajib diisi")
    .max(200, "Nama produk maksimal 200 karakter"),
  description: z
    .string()
    .max(500, "Deskripsi maksimal 500 karakter")
    .optional()
    .nullable()
    .transform((val) => (val && val.trim().length > 0 ? val.trim() : null)),
  categoryId: z
    .coerce
    .number()
    .optional()
    .nullable()
    .transform((val) => (val && val > 0 ? val : null)),
  costPrice: z
    .coerce
    .number({ message: "Harga beli harus berupa angka" })
    .int("Harga beli harus bilangan bulat")
    .min(0, "Harga beli tidak boleh negatif"),
  sellingPrice: z
    .coerce
    .number({ message: "Harga jual harus berupa angka" })
    .int("Harga jual harus bilangan bulat")
    .min(0, "Harga jual tidak boleh negatif"),
  stock: z
    .coerce
    .number({ message: "Stok harus berupa angka" })
    .int("Stok harus bilangan bulat")
    .min(0, "Stok awal tidak boleh negatif"),
  minStock: z
    .coerce
    .number({ message: "Batas minimum stok harus berupa angka" })
    .int("Batas minimum stok harus bilangan bulat")
    .min(0, "Batas minimum stok tidak boleh negatif"),
  unit: z
    .string()
    .min(1, "Satuan wajib diisi")
    .max(20, "Satuan maksimal 20 karakter"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
