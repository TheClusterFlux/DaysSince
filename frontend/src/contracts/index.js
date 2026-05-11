/**
 * Client-side validation mirrors backend/src/schemas/apiContracts.js (Zod).
 * When changing API input rules, update both files in the same change.
 */
import { z } from 'zod';

export const teamNameParamSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9-]+$/,
    'Invalid team name. Only alphanumeric characters and hyphens are allowed.'
  );

export const createEventBodySchema = z
  .object({
    name: z.coerce.string(),
    category: z.union([z.string(), z.null(), z.undefined()]).optional(),
  })
  .transform((data) => {
    const name = typeof data.name === 'string' ? data.name.trim() : String(data.name).trim();
    let category = data.category;
    if (category === undefined || category === null || category === '') {
      category = null;
    } else if (typeof category === 'string') {
      const t = category.trim();
      category = t.length ? t : null;
    } else {
      category = null;
    }
    return { name, category };
  })
  .refine((data) => data.name.length > 0, {
    message: 'Event name is required and must be a non-empty string.',
    path: ['name'],
  });
