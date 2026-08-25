import { z } from "zod";

export const categoryFormSchema = z.object({
  name: z
    .string()
    .min(1, "Nama kategori wajib diisi")
    .max(100, "Nama kategori maksimal 100 karakter"),
  description: z.string().max(255, "Deskripsi maksimal 255 karakter").optional().nullable(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
