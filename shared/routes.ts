import { z } from 'zod';
import { insertBotSchema, bots } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  bots: {
    list: {
      method: 'GET' as const,
      path: '/api/bots',
      responses: {
        200: z.array(z.custom<typeof bots.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/bots',
      input: insertBotSchema,
      responses: {
        201: z.custom<typeof bots.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    getPairingCode: {
      method: 'GET' as const,
      path: '/api/bots/:id/pair',
      responses: {
        200: z.object({ code: z.string() }),
        404: errorSchemas.notFound,
        400: errorSchemas.validation, // If bot is already connected
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/bots/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
