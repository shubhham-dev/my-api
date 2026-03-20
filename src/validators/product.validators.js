// ─────────────────────────────────────────
//  Zod Schemas — Product Routes
// ─────────────────────────────────────────
const { z } = require('zod');

const createProductSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(1, 'Name cannot be empty')
    .max(200, 'Name must be at most 200 characters'),
  description: z.string().trim().max(1000, 'Description too long').optional().default(''),
  price: z.coerce
    .number({ required_error: 'Price is required', invalid_type_error: 'Price must be a number' })
    .nonnegative('Price must be 0 or greater'),
  category: z.string().trim().max(100).optional().default('general'),
  stock: z.coerce
    .number({ invalid_type_error: 'Stock must be a number' })
    .int('Stock must be a whole number')
    .nonnegative('Stock must be 0 or greater')
    .optional()
    .default(0),
  imageUrl: z.string().optional().default(''),
});

const updateProductSchema = z
  .object({
    name: z.string().trim().min(1, 'Name cannot be empty').max(200).optional(),
    description: z.string().trim().max(1000, 'Description too long').optional(),
    price: z.coerce
      .number({ invalid_type_error: 'Price must be a number' })
      .nonnegative('Price must be 0 or greater')
      .optional(),
    category: z.string().trim().max(100).optional(),
    stock: z.coerce
      .number({ invalid_type_error: 'Stock must be a number' })
      .int('Stock must be a whole number')
      .nonnegative('Stock must be 0 or greater')
      .optional(),
    imageUrl: z.string().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Please provide at least one field to update',
  });

module.exports = { createProductSchema, updateProductSchema };
