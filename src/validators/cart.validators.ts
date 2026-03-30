// ─────────────────────────────────────────
//  Zod Schemas — Cart Routes  (Zod v4)
// ─────────────────────────────────────────
import { z } from 'zod';

export const addItemSchema = z.object({
  productId: z.coerce.number().int('productId must be a whole number').positive('productId must be a positive number'),
  quantity:  z.coerce.number().int('quantity must be a whole number').min(1, 'quantity must be at least 1').optional().default(1),
});

export const updateQuantitySchema = z.object({
  quantity: z.coerce.number().int('quantity must be a whole number').min(1, 'quantity must be at least 1'),
});

export type AddItemInput        = z.infer<typeof addItemSchema>;
export type UpdateQuantityInput = z.infer<typeof updateQuantitySchema>;
