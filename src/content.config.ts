import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import earbudsRaw from './data/earbuds/products.json';

const validProductIds = new Set(earbudsRaw.map((p) => p.id));

const dateStringSchema = z
  .union([z.string(), z.date()])
  .transform((val, ctx) => {
    const raw = val instanceof Date ? val.toISOString().slice(0, 10) : val.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      ctx.addIssue({
        code: 'custom',
        message: `Date "${raw}" must use YYYY-MM-DD format (for example "2026-12-23").`,
      });
      return z.NEVER;
    }
    const [y, m, d] = raw.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
      ctx.addIssue({
        code: 'custom',
        message: `Date "${raw}" is not a real calendar date.`,
      });
      return z.NEVER;
    }
    return raw;
  });

const productIdSchema = z.string().min(1, 'Product ID cannot be empty.').superRefine((id, ctx) => {
  if (!validProductIds.has(id)) {
    ctx.addIssue({
      code: 'custom',
      message: `Unknown product ID "${id}". Check src/data/earbuds/products.json for valid "id" values.`,
    });
  }
});

const validateDateOrder = (data: { date: string; updated: string }, ctx: z.RefinementCtx) => {
  if (data.updated < data.date) {
    ctx.addIssue({
      code: 'custom',
      path: ['updated'],
      message: `"updated" (${data.updated}) cannot be earlier than "date" (${data.date}).`,
    });
  }
};

const faqListSchema = z.array(
  z.object({
    question: z.string().min(5, 'Each FAQ question must be at least 5 characters.'),
    answer: z.string().min(10, 'Each FAQ answer must be at least 10 characters.'),
  })
);

const guideSchema = z
  .object({
    title: z.string().min(5, 'title must be at least 5 characters.'),
    description: z.string().min(20, 'description must be at least 20 characters for SEO.'),
    date: dateStringSchema,
    updated: dateStringSchema,
    draft: z.boolean().default(false),
    metaTitle: z.string().optional(),
    category: z.string().default('Guide'),
    readingTime: z.string().default('4 min read'),
    excerpt: z.string().optional(),
    keyTakeaways: z.array(z.string().min(1)).default([]),
    relatedProducts: z.array(productIdSchema).default([]),
    compareIds: z.array(productIdSchema).default([]),
    faqs: faqListSchema.optional(),
  })
  .superRefine(validateDateOrder);

const blogSchema = z
  .object({
    title: z.string().min(5, 'title must be at least 5 characters.'),
    description: z.string().min(20, 'description must be at least 20 characters for SEO.'),
    date: dateStringSchema,
    updated: dateStringSchema,
    draft: z.boolean().default(false),
    metaTitle: z.string().optional(),
    category: z.string().default('Notes'),
    readingTime: z.string().default('3 min read'),
    excerpt: z.string().optional(),
    keyTakeaways: z.array(z.string().min(1)).default([]),
    compareIds: z.array(productIdSchema).default([]),
    faqs: faqListSchema.optional(),
  })
  .superRefine(validateDateOrder);

const comparisonSchema = z
  .object({
    title: z.string().min(5, 'title must be at least 5 characters.'),
    description: z.string().min(20, 'description must be at least 20 characters for SEO.'),
    date: dateStringSchema,
    updated: dateStringSchema,
    draft: z.boolean().default(true),
    products: z
      .array(productIdSchema)
      .min(2, 'A comparison must include at least 2 product IDs.')
      .max(4, 'A comparison can include at most 4 product IDs.')
      .refine((arr) => new Set(arr).size === arr.length, {
        message: 'Duplicate product IDs found in "products". Every ID must be unique.',
      }),
    bluf: z.string().min(40, 'bluf must be 2 to 4 clear sentences (at least 40 characters).'),
    metaTitle: z.string().optional(),
    useCases: z
      .array(z.enum(['calls', 'music', 'gym', 'gaming', 'travel', 'battery']))
      .optional(),
    whoShouldBuy: z
      .array(
        z.object({
          productId: productIdSchema,
          reason: z.string().min(10, 'Each whoShouldBuy reason should be at least 10 characters.'),
        })
      )
      .optional(),
    faq: z
      .array(
        z.object({
          question: z.string().min(5),
          answer: z.string().min(10),
        })
      )
      .optional(),
  })
  .superRefine((data, ctx) => {
    validateDateOrder(data, ctx);
    if (data.whoShouldBuy) {
      const selected = new Set(data.products);
      data.whoShouldBuy.forEach((item, idx) => {
        if (!selected.has(item.productId)) {
          ctx.addIssue({
            code: 'custom',
            path: ['whoShouldBuy', idx, 'productId'],
            message: `whoShouldBuy productId "${item.productId}" is not listed in "products".`,
          });
        }
      });
    }
  });

export const collections = {
  guides: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
    schema: guideSchema,
  }),
  blog: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
    schema: blogSchema,
  }),
  comparisons: defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/comparisons' }),
    schema: comparisonSchema,
  }),
};
