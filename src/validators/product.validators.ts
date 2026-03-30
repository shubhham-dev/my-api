// ─────────────────────────────────────────
//  Zod Schemas — Product Routes  (Zod v4)
// ─────────────────────────────────────────
import { z } from 'zod';

export const createProductSchema = z.object({
  name:        z.string().trim().min(1, 'Name is required').max(200, 'Name must be at most 200 characters'),
  description: z.string().trim().max(1000, 'Description too long').optional().default(''),
  price:       z.coerce.number().nonnegative('Price must be 0 or greater'),
  category:    z.string().trim().max(100).optional().default('general'),
  stock:       z.coerce.number().int('Stock must be a whole number').nonnegative('Stock must be 0 or greater').optional().default(0),
  imageUrl:    z.string().optional().default(''),
});

export const updateProductSchema = z
  .object({
    name:        z.string().trim().min(1, 'Name cannot be empty').max(200).optional(),
    description: z.string().trim().max(1000, 'Description too long').optional(),
    price:       z.coerce.number().nonnegative('Price must be 0 or greater').optional(),
    category:    z.string().trim().max(100).optional(),
    stock:       z.coerce.number().int('Stock must be a whole number').nonnegative('Stock must be 0 or greater').optional(),
    imageUrl:    z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided to update',
  });

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
