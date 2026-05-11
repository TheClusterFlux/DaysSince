/**
 * API request validation contracts (Zod) for Express.
 * Client-side mirrors live in frontend/src/contracts/index.js — update both together.
 */
const { z } = require('zod');

const teamNameParamSchema = z
  .string()
  .regex(
    /^[a-zA-Z0-9-]+$/,
    'Invalid team name. Only alphanumeric characters and hyphens are allowed.'
  );

const createEventBodySchema = z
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

const updateTeamBodySchema = z
  .object({
    displayName: z.coerce.string(),
    description: z.union([z.string(), z.undefined(), z.null()]).optional(),
    categories: z.array(z.coerce.string()).optional(),
  })
  .superRefine((data, ctx) => {
    const dn =
      typeof data.displayName === 'string'
        ? data.displayName.trim()
        : String(data.displayName).trim();
    if (!dn) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Team display name is required and must be a non-empty string.',
        path: ['displayName'],
      });
    }
    if (data.description != null && typeof data.description !== 'string') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Team description must be a string.',
        path: ['description'],
      });
    }
    if (data.categories != null) {
      if (!Array.isArray(data.categories)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Categories must be an array of strings.',
          path: ['categories'],
        });
      } else if (!data.categories.every((c) => typeof c === 'string')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Categories must be an array of strings.',
          path: ['categories'],
        });
      }
    }
  })
  .transform((data) => {
    const displayName =
      typeof data.displayName === 'string'
        ? data.displayName.trim()
        : String(data.displayName).trim();
    const description =
      data.description == null
        ? undefined
        : typeof data.description === 'string'
          ? data.description.trim()
          : data.description;
    const categories = Array.isArray(data.categories)
      ? data.categories.map((c) => String(c).trim()).filter(Boolean)
      : undefined;
    return { displayName, description, categories };
  });

const eventIdParamSchema = z.string().refine((id) => /^[a-f\d]{24}$/i.test(id), {
  message: 'Invalid event ID',
});

module.exports = {
  teamNameParamSchema,
  createEventBodySchema,
  updateTeamBodySchema,
  eventIdParamSchema,
};
