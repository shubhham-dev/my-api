// ─────────────────────────────────────────
//  Zod Schemas — Order Routes  (Zod v4)
// ─────────────────────────────────────────
import { z } from 'zod';

export const createOrderSchema = z.object({
  address: z.string().min(5, 'Shipping address must be at least 5 characters'),
});

export const updateStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'], {
    message: 'status must be one of: pending, processing, shipped, delivered, cancelled',
  }),
});

export type CreateOrderInput  = z.infer<typeof createOrderSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
