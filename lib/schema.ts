import { z } from 'zod';
export const borrowSchema = z.object({
  itemId: z.string().min(1),
  name: z.string().trim().min(2, 'Nama minimal 2 huruf'),
  kelas: z.string().trim().min(1, 'Isi kelas'),
  phone: z.string().regex(/^(\+62|62|0)8\d{7,12}$/, 'Nomor HP tidak valid, contoh 081234567890'),
  qty: z.number({ invalid_type_error: 'Isi jumlah' }).int().min(1, 'Minimal 1'),
  purpose: z.string().min(1),
  note: z.string().max(300).optional(),
  signature: z.string().optional(),
});
export type BorrowInput = z.infer<typeof borrowSchema>;
export const importSchema = z.array(z.object({ name: z.string().trim().min(1), category: z.string().trim().default('Umum'), total: z.number().int().min(0) })).min(1).max(2000);
