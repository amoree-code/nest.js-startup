import { z } from 'zod';

/** Paging, the same on every list. Features extend it with their own filters. */
export const baseQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(10),
});

export type PageRequest = z.infer<typeof baseQuery>;

/** The envelope every list endpoint answers. The frontend template reads these field names. */
export interface Paginated<TItem> {
  items: TItem[];
  page: number;
  perPage: number;
  totalPages: number;
  totalItems: number;
}

/** The same envelope for the API docs, around the feature's own item schema. */
export const paginated = <TItem extends z.ZodType>(item: TItem) =>
  z.object({
    items: z.array(item),
    page: z.int(),
    perPage: z.int(),
    totalPages: z.int(),
    totalItems: z.int(),
  });

/** A page past the end becomes the last page, so deleting the last row of a page never shows an empty one. */
export function pageOf({ page, perPage }: PageRequest, totalItems: number) {
  const totalPages = Math.max(1, Math.ceil(totalItems / perPage));
  const current = Math.min(page, totalPages);
  return {
    skip: (current - 1) * perPage,
    take: perPage,
    meta: { page: current, perPage, totalPages, totalItems },
  };
}
