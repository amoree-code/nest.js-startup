import type { PageRequest, Paginated } from '../../shared/http/pagination.js';

export const EXAMPLE_STATUSES = ['ACTIVE', 'ARCHIVED'] as const;
export type ExampleStatus = (typeof EXAMPLE_STATUSES)[number];

export interface Example {
  id: string;
  name: string;
  status: ExampleStatus;
  createdAt: Date;
}

export interface ExampleFilter extends PageRequest {
  name?: string | undefined;
  status?: ExampleStatus | undefined;
}

/**
 * What the feature needs from storage, and nothing about how. An abstract class rather than an
 * interface, because Nest injects by a value that still exists at runtime.
 */
export abstract class ExampleRepository {
  abstract list(filter: ExampleFilter): Promise<Paginated<Example>>;
  abstract create(name: string): Promise<Example>;
  /** `null` when there is no such example. */
  abstract rename(id: string, name: string): Promise<Example | null>;
  /** `false` when there is no such example. */
  abstract delete(id: string): Promise<boolean>;
}
