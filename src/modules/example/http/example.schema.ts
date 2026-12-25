import { z } from 'zod';
import { baseQuery, paginated } from '../../../shared/pagination/pagination.js';
import { EXAMPLE_STATUSES, type Example } from '../domain/example.js';

export const exampleId = z.uuid();

/** `?page=2&name=item&status=ACTIVE` */
export const listExamplesQuery = baseQuery.extend({
  name: z.string().trim().min(1).max(200).optional(),
  status: z.enum(EXAMPLE_STATUSES).optional(),
});
export type ListExamplesQuery = z.infer<typeof listExamplesQuery>;

export const exampleBody = z.object({ name: z.string().trim().min(1).max(200) });
export type ExampleBody = z.infer<typeof exampleBody>;

export const exampleResponse = z.object({
  id: z.uuid(),
  name: z.string(),
  status: z.enum(EXAMPLE_STATUSES),
  createdAt: z.iso.datetime(),
});
export const examplePage = paginated(exampleResponse);

/** Field by field, so a column added later is not sent out by accident. */
export function toResponse({
  id,
  name,
  status,
  createdAt,
}: Example): z.infer<typeof exampleResponse> {
  return { id, name, status, createdAt: createdAt.toISOString() };
}
